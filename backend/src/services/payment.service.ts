import prisma from '../config/database';
import { AppError } from '../utils/errorHandler';
import { PaginationParams } from '../types';

export class PaymentService {
  async createInvoice(data: any, companyId: string, userId: string) {
    // Get company to get default currency
    const company = await prisma.company.findUnique({
      where: { id: companyId },
      select: { currency: true },
    });

    // Use company's default currency if currency not provided
    const currency = data.currency || company?.currency || 'AED';
    const totalAmount = data.amount + (data.tax || 0);

    // Generate invoice number
    const invoiceNumber = await this.generateInvoiceNumber(companyId);

    return await prisma.invoice.create({
      data: {
        ...data,
        currency, // Always set currency from company default
        invoiceNumber,
        totalAmount,
        companyId,
        createdById: userId,
      },
      include: {
        createdBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
        payments: true,
      },
    });
  }

  private async generateInvoiceNumber(companyId: string): Promise<string> {
    const year = new Date().getFullYear();
    const count = await prisma.invoice.count({
      where: {
        companyId,
        createdAt: {
          gte: new Date(`${year}-01-01`),
        },
      },
    });

    return `INV-${year}-${String(count + 1).padStart(6, '0')}`;
  }

  async getInvoices(companyId: string, pagination: PaginationParams, filters: any = {}) {
    const { page, limit, sortBy, sortOrder } = pagination;
    const skip = ((page || 1) - 1) * (limit || 10);

    const where: any = {
      companyId,
      ...filters,
    };

    const orderBy: any = {};
    if (sortBy) {
      orderBy[sortBy] = sortOrder || 'desc';
    } else {
      orderBy.createdAt = 'desc';
    }

    const [invoices, total] = await Promise.all([
      prisma.invoice.findMany({
        where,
        skip,
        take: limit || 10,
        orderBy,
        include: {
          createdBy: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
            },
          },
          payments: {
            select: {
              id: true,
              amount: true,
              status: true,
              paidAt: true,
            },
          },
        },
      }),
      prisma.invoice.count({ where }),
    ]);

    return { invoices, total };
  }

  async getInvoiceById(id: string, companyId: string) {
    const invoice = await prisma.invoice.findFirst({
      where: { id, companyId },
      include: {
        createdBy: true,
        payments: {
          include: {
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
              },
            },
          },
        },
      },
    });

    if (!invoice) {
      throw new AppError('Invoice not found', 404);
    }

    return invoice;
  }

  async updateInvoice(id: string, data: any, companyId: string) {
    await this.getInvoiceById(id, companyId);

    // Get company to get default currency if currency is being updated
    if (data.currency === undefined || data.currency === null || data.currency === '') {
      const company = await prisma.company.findUnique({
        where: { id: companyId },
        select: { currency: true },
      });
      // Only set currency if it wasn't explicitly provided
      if (company?.currency) {
        data.currency = company.currency;
      }
    }

    if (data.amount || data.tax) {
      const invoice = await this.getInvoiceById(id, companyId);
      data.totalAmount = (data.amount || invoice.amount) + (data.tax || invoice.tax);
    }

    return await prisma.invoice.update({
      where: { id },
      data,
      include: {
        createdBy: true,
        payments: true,
      },
    });
  }

  async deleteInvoice(id: string, companyId: string) {
    await this.getInvoiceById(id, companyId);
    await prisma.invoice.delete({ where: { id } });
  }

  async createPayment(data: any, companyId: string, userId: string) {
    const invoice = await this.getInvoiceById(data.invoiceId, companyId);

    if (invoice.status === 'paid') {
      throw new AppError('Invoice is already paid', 400);
    }

    // Get company to get default currency
    const company = await prisma.company.findUnique({
      where: { id: companyId },
      select: { currency: true },
    });

    // Use invoice currency or company's default currency if currency not provided
    const currency = data.currency || invoice.currency || company?.currency || 'AED';

    const payment = await prisma.payment.create({
      data: {
        ...data,
        currency, // Always set currency from invoice or company default
        companyId,
        userId,
      },
      include: {
        invoice: true,
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    // Check if invoice is fully paid
    const totalPaid = await prisma.payment.aggregate({
      where: {
        invoiceId: invoice.id,
        status: 'completed',
      },
      _sum: {
        amount: true,
      },
    });

    const paidAmount = totalPaid._sum.amount || 0;

    if (paidAmount >= invoice.totalAmount) {
      await prisma.invoice.update({
        where: { id: invoice.id },
        data: {
          status: 'paid',
          paidDate: new Date(),
        },
      });
    } else if (invoice.status === 'draft') {
      await prisma.invoice.update({
        where: { id: invoice.id },
        data: { status: 'sent' },
      });
    }

    return payment;
  }

  async getPayments(companyId: string, pagination: PaginationParams, filters: any = {}) {
    const { page, limit, sortBy, sortOrder } = pagination;
    const skip = ((page || 1) - 1) * (limit || 10);

    const where: any = {
      companyId,
      ...filters,
    };

    const orderBy: any = {};
    if (sortBy) {
      orderBy[sortBy] = sortOrder || 'desc';
    } else {
      orderBy.createdAt = 'desc';
    }

    const [payments, total] = await Promise.all([
      prisma.payment.findMany({
        where,
        skip,
        take: limit || 10,
        orderBy,
        include: {
          invoice: {
            select: {
              id: true,
              invoiceNumber: true,
              totalAmount: true,
            },
          },
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
            },
          },
        },
      }),
      prisma.payment.count({ where }),
    ]);

    return { payments, total };
  }

  async updatePaymentStatus(id: string, status: string, companyId: string) {
    const payment = await prisma.payment.findFirst({
      where: { id, companyId },
      include: {
        invoice: true,
      },
    });

    if (!payment) {
      throw new AppError('Payment not found', 404);
    }

    const updateData: any = { status };
    if (status === 'completed' && !payment.paidAt) {
      updateData.paidAt = new Date();
    }

    return await prisma.payment.update({
      where: { id },
      data: updateData,
    });
  }
}

