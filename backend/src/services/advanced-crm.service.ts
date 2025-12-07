import prisma from '../config/database';
import { AppError } from '../utils/errorHandler';
import { PaginationParams } from '../types';
import { WebhookService } from './webhook.service';

export class AdvancedCRMService {
  // ==================== SALES ORDER MANAGEMENT ====================
  async createSalesOrder(data: {
    orderNumber: string;
    status?: string;
    orderDate?: Date;
    requiredDate?: Date;
    totalAmount: number;
    currency?: string;
    discount?: number;
    tax?: number;
    shippingCost?: number;
    finalAmount: number;
    shippingAddress?: string;
    billingAddress?: string;
    paymentTerms?: string;
    notes?: string;
    quoteId?: string;
    dealId?: string;
    opportunityId?: string;
    accountId?: string;
    contactId?: string;
    companyId: string;
    createdById: string;
  }) {
    // Check if order number already exists
    const existing = await prisma.salesOrder.findUnique({
      where: { orderNumber: data.orderNumber },
    });

    if (existing) {
      throw new AppError('Sales order with this order number already exists', 400);
    }

    const order = await prisma.salesOrder.create({
      data: {
        orderNumber: data.orderNumber,
        status: data.status || 'draft',
        orderDate: data.orderDate || new Date(),
        requiredDate: data.requiredDate,
        totalAmount: data.totalAmount,
        currency: data.currency || 'AED',
        discount: data.discount || 0,
        tax: data.tax || 0,
        shippingCost: data.shippingCost || 0,
        finalAmount: data.finalAmount,
        shippingAddress: data.shippingAddress,
        billingAddress: data.billingAddress,
        paymentTerms: data.paymentTerms,
        notes: data.notes,
        quoteId: data.quoteId,
        dealId: data.dealId,
        opportunityId: data.opportunityId,
        accountId: data.accountId,
        contactId: data.contactId,
        companyId: data.companyId,
        createdById: data.createdById,
      },
      include: {
        createdBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
        account: {
          select: {
            id: true,
            name: true,
          },
        },
        contact: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
        quote: {
          select: {
            id: true,
            quoteNumber: true,
          },
        },
        deal: {
          select: {
            id: true,
            name: true,
          },
        },
        opportunity: {
          select: {
            id: true,
            name: true,
          },
        },
        _count: {
          select: {
            lineItems: true,
            shipments: true,
            invoices: true,
          },
        },
      },
    });

    WebhookService.emit('sales_order.created', 'sales_order', order.id, data.companyId, order);
    return order;
  }

  async getSalesOrders(companyId: string, pagination: PaginationParams, filters: any = {}) {
    const { page, limit, sortBy, sortOrder } = pagination;
    const skip = ((page || 1) - 1) * (limit || 10);

    const where: any = { companyId, ...filters };

    if (filters.search) {
      where.OR = [
        { orderNumber: { contains: filters.search, mode: 'insensitive' } },
        { notes: { contains: filters.search, mode: 'insensitive' } },
      ];
    }

    if (filters.status) where.status = filters.status;
    if (filters.accountId) where.accountId = filters.accountId;
    if (filters.orderDateFrom) where.orderDate = { ...where.orderDate, gte: new Date(filters.orderDateFrom) };
    if (filters.orderDateTo) where.orderDate = { ...where.orderDate, lte: new Date(filters.orderDateTo) };

    const orderBy: any = sortBy ? { [sortBy]: sortOrder || 'desc' } : { createdAt: 'desc' };

    const [orders, total] = await Promise.all([
      prisma.salesOrder.findMany({
        where,
        skip,
        take: limit || 10,
        orderBy,
        include: {
          createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
          account: { select: { id: true, name: true } },
          contact: { select: { id: true, firstName: true, lastName: true, email: true } },
          _count: { select: { lineItems: true, shipments: true, invoices: true } },
        },
      }),
      prisma.salesOrder.count({ where }),
    ]);

    return { orders, total };
  }

  async getSalesOrderById(id: string, companyId: string) {
    const order = await prisma.salesOrder.findFirst({
      where: { id, companyId },
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        account: { select: { id: true, name: true } },
        contact: { select: { id: true, firstName: true, lastName: true, email: true } },
        quote: { select: { id: true, quoteNumber: true, name: true } },
        deal: { select: { id: true, name: true } },
        opportunity: { select: { id: true, name: true } },
        lineItems: {
          include: {
            product: { select: { id: true, name: true, price: true } },
            shipmentItems: true,
          },
        },
        shipments: {
          include: {
            items: {
              include: {
                orderLineItem: { select: { id: true, name: true } },
              },
            },
          },
        },
        invoices: { select: { id: true, invoiceNumber: true, totalAmount: true, status: true } },
      },
    });

    if (!order) throw new AppError('Sales order not found', 404);
    return order;
  }

  async updateSalesOrder(id: string, companyId: string, data: any) {
    await this.getSalesOrderById(id, companyId);
    const updated = await prisma.salesOrder.update({
      where: { id },
      data,
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        account: { select: { id: true, name: true } },
      },
    });
    WebhookService.emit('sales_order.updated', 'sales_order', id, companyId, updated);
    return updated;
  }

  async deleteSalesOrder(id: string, companyId: string) {
    const order = await this.getSalesOrderById(id, companyId);
    await prisma.salesOrder.delete({ where: { id } });
    WebhookService.emit('sales_order.deleted', 'sales_order', id, companyId, { id, orderNumber: order.orderNumber });
    return { message: 'Sales order deleted successfully' };
  }

  async addSalesOrderLineItem(data: {
    orderId: string;
    productId: string;
    name: string;
    description?: string;
    quantity: number;
    unitPrice: number;
    discount?: number;
    totalPrice: number;
    companyId: string;
  }) {
    await this.getSalesOrderById(data.orderId, data.companyId);
    const product = await prisma.product.findFirst({
      where: { id: data.productId, companyId: data.companyId },
    });
    if (!product) throw new AppError('Product not found', 404);

    const lineItem = await prisma.salesOrderLineItem.create({
      data: {
        ...data,
        shippedQuantity: 0,
      },
      include: {
        product: { select: { id: true, name: true, price: true } },
        order: { select: { id: true, orderNumber: true } },
      },
    });

    WebhookService.emit('sales_order_line_item.created', 'sales_order_line_item', lineItem.id, data.companyId, lineItem);
    return lineItem;
  }

  async removeSalesOrderLineItem(id: string, companyId: string) {
    const lineItem = await prisma.salesOrderLineItem.findFirst({
      where: { id, companyId },
    });
    if (!lineItem) throw new AppError('Line item not found', 404);

    await prisma.salesOrderLineItem.delete({ where: { id } });
    WebhookService.emit('sales_order_line_item.deleted', 'sales_order_line_item', id, companyId, { id });
    return { message: 'Line item removed successfully' };
  }

  // ==================== QUOTE MANAGEMENT ====================
  async createQuote(data: {
    quoteNumber: string;
    name: string;
    status?: string;
    validUntil: Date;
    totalAmount: number;
    currency?: string;
    discount?: number;
    tax?: number;
    finalAmount: number;
    terms?: string;
    notes?: string;
    accountId?: string;
    contactId?: string;
    dealId?: string;
    opportunityId?: string;
    companyId: string;
    createdById: string;
  }) {
    const existing = await prisma.quote.findUnique({
      where: { quoteNumber: data.quoteNumber },
    });
    if (existing) throw new AppError('Quote with this number already exists', 400);

    const quote = await prisma.quote.create({
      data: {
        quoteNumber: data.quoteNumber,
        name: data.name,
        status: data.status || 'draft',
        validUntil: data.validUntil,
        totalAmount: data.totalAmount,
        currency: data.currency || 'AED',
        discount: data.discount || 0,
        tax: data.tax || 0,
        finalAmount: data.finalAmount,
        terms: data.terms,
        notes: data.notes,
        accountId: data.accountId,
        contactId: data.contactId,
        dealId: data.dealId,
        opportunityId: data.opportunityId,
        companyId: data.companyId,
        createdById: data.createdById,
      },
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        account: { select: { id: true, name: true } },
        contact: { select: { id: true, firstName: true, lastName: true, email: true } },
        deal: { select: { id: true, name: true } },
        opportunity: { select: { id: true, name: true } },
        _count: { select: { lineItems: true, versions: true } },
      },
    });

    WebhookService.emit('quote.created', 'quote', quote.id, data.companyId, quote);
    return quote;
  }

  async getQuotes(companyId: string, pagination: PaginationParams, filters: any = {}) {
    const { page, limit, sortBy, sortOrder } = pagination;
    const skip = ((page || 1) - 1) * (limit || 10);

    const where: any = { companyId, ...filters };
    if (filters.search) {
      where.OR = [
        { quoteNumber: { contains: filters.search, mode: 'insensitive' } },
        { name: { contains: filters.search, mode: 'insensitive' } },
      ];
    }
    if (filters.status) where.status = filters.status;
    if (filters.accountId) where.accountId = filters.accountId;
    if (filters.validUntilFrom) where.validUntil = { ...where.validUntil, gte: new Date(filters.validUntilFrom) };
    if (filters.validUntilTo) where.validUntil = { ...where.validUntil, lte: new Date(filters.validUntilTo) };

    const orderBy: any = sortBy ? { [sortBy]: sortOrder || 'desc' } : { createdAt: 'desc' };

    const [quotes, total] = await Promise.all([
      prisma.quote.findMany({
        where,
        skip,
        take: limit || 10,
        orderBy,
        include: {
          createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
          account: { select: { id: true, name: true } },
          contact: { select: { id: true, firstName: true, lastName: true, email: true } },
          _count: { select: { lineItems: true, versions: true } },
        },
      }),
      prisma.quote.count({ where }),
    ]);

    return { quotes, total };
  }

  async getQuoteById(id: string, companyId: string) {
    const quote = await prisma.quote.findFirst({
      where: { id, companyId },
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        account: { select: { id: true, name: true } },
        contact: { select: { id: true, firstName: true, lastName: true, email: true } },
        deal: { select: { id: true, name: true } },
        opportunity: { select: { id: true, name: true } },
        lineItems: {
          include: {
            product: { select: { id: true, name: true, price: true } },
          },
        },
        versions: {
          orderBy: { version: 'desc' },
          take: 10,
        },
      },
    });

    if (!quote) throw new AppError('Quote not found', 404);
    return quote;
  }

  async updateQuote(id: string, companyId: string, data: any) {
    await this.getQuoteById(id, companyId);
    const updated = await prisma.quote.update({
      where: { id },
      data,
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        account: { select: { id: true, name: true } },
      },
    });
    WebhookService.emit('quote.updated', 'quote', id, companyId, updated);
    return updated;
  }

  async deleteQuote(id: string, companyId: string) {
    const quote = await this.getQuoteById(id, companyId);
    await prisma.quote.delete({ where: { id } });
    WebhookService.emit('quote.deleted', 'quote', id, companyId, { id, quoteNumber: quote.quoteNumber });
    return { message: 'Quote deleted successfully' };
  }

  async addQuoteLineItem(data: {
    quoteId: string;
    productId?: string;
    name: string;
    description?: string;
    quantity: number;
    unitPrice: number;
    discount?: number;
    totalPrice: number;
    companyId: string;
  }) {
    await this.getQuoteById(data.quoteId, data.companyId);
    if (data.productId) {
      const product = await prisma.product.findFirst({
        where: { id: data.productId, companyId: data.companyId },
      });
      if (!product) throw new AppError('Product not found', 404);
    }

    const lineItem = await prisma.quoteLineItem.create({
      data,
      include: {
        product: { select: { id: true, name: true, price: true } },
        quote: { select: { id: true, quoteNumber: true } },
      },
    });

    WebhookService.emit('quote_line_item.created', 'quote_line_item', lineItem.id, data.companyId, lineItem);
    return lineItem;
  }

  async removeQuoteLineItem(id: string, companyId: string) {
    const lineItem = await prisma.quoteLineItem.findFirst({
      where: { id, companyId },
    });
    if (!lineItem) throw new AppError('Line item not found', 404);

    await prisma.quoteLineItem.delete({ where: { id } });
    WebhookService.emit('quote_line_item.deleted', 'quote_line_item', id, companyId, { id });
    return { message: 'Line item removed successfully' };
  }

  // ==================== CONTRACT MANAGEMENT ====================
  async createContract(data: {
    contractNumber: string;
    name: string;
    type?: string;
    status?: string;
    startDate: Date;
    endDate: Date;
    renewalDate?: Date;
    value: number;
    currency?: string;
    terms?: string;
    autoRenew?: boolean;
    renewalTerm?: string;
    accountId?: string;
    contactId?: string;
    dealId?: string;
    companyId: string;
    createdById: string;
  }) {
    const existing = await prisma.contract.findUnique({
      where: { contractNumber: data.contractNumber },
    });
    if (existing) throw new AppError('Contract with this number already exists', 400);

    const contract = await prisma.contract.create({
      data: {
        contractNumber: data.contractNumber,
        name: data.name,
        type: data.type || 'customer',
        status: data.status || 'draft',
        startDate: data.startDate,
        endDate: data.endDate,
        renewalDate: data.renewalDate,
        value: data.value,
        currency: data.currency || 'AED',
        terms: data.terms,
        autoRenew: data.autoRenew || false,
        renewalTerm: data.renewalTerm,
        accountId: data.accountId,
        contactId: data.contactId,
        dealId: data.dealId,
        companyId: data.companyId,
        createdById: data.createdById,
      },
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        account: { select: { id: true, name: true } },
        contact: { select: { id: true, firstName: true, lastName: true, email: true } },
        deal: { select: { id: true, name: true } },
        _count: { select: { lineItems: true, renewals: true, amendments: true } },
      },
    });

    WebhookService.emit('contract.created', 'contract', contract.id, data.companyId, contract);
    return contract;
  }

  async getContracts(companyId: string, pagination: PaginationParams, filters: any = {}) {
    const { page, limit, sortBy, sortOrder } = pagination;
    const skip = ((page || 1) - 1) * (limit || 10);

    const where: any = { companyId, ...filters };
    if (filters.search) {
      where.OR = [
        { contractNumber: { contains: filters.search, mode: 'insensitive' } },
        { name: { contains: filters.search, mode: 'insensitive' } },
      ];
    }
    if (filters.status) where.status = filters.status;
    if (filters.accountId) where.accountId = filters.accountId;
    if (filters.endDateFrom) where.endDate = { ...where.endDate, gte: new Date(filters.endDateFrom) };
    if (filters.endDateTo) where.endDate = { ...where.endDate, lte: new Date(filters.endDateTo) };

    const orderBy: any = sortBy ? { [sortBy]: sortOrder || 'desc' } : { createdAt: 'desc' };

    const [contracts, total] = await Promise.all([
      prisma.contract.findMany({
        where,
        skip,
        take: limit || 10,
        orderBy,
        include: {
          createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
          account: { select: { id: true, name: true } },
          contact: { select: { id: true, firstName: true, lastName: true, email: true } },
          _count: { select: { lineItems: true, renewals: true, amendments: true } },
        },
      }),
      prisma.contract.count({ where }),
    ]);

    return { contracts, total };
  }

  async getContractById(id: string, companyId: string) {
    const contract = await prisma.contract.findFirst({
      where: { id, companyId },
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        account: { select: { id: true, name: true } },
        contact: { select: { id: true, firstName: true, lastName: true, email: true } },
        deal: { select: { id: true, name: true } },
        lineItems: {
          include: {
            product: { select: { id: true, name: true, price: true } },
          },
        },
        renewals: {
          orderBy: { renewalDate: 'desc' },
          take: 10,
        },
        amendments: {
          orderBy: { effectiveDate: 'desc' },
          take: 10,
        },
      },
    });

    if (!contract) throw new AppError('Contract not found', 404);
    return contract;
  }

  async updateContract(id: string, companyId: string, data: any) {
    await this.getContractById(id, companyId);
    const updated = await prisma.contract.update({
      where: { id },
      data,
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        account: { select: { id: true, name: true } },
      },
    });
    WebhookService.emit('contract.updated', 'contract', id, companyId, updated);
    return updated;
  }

  async deleteContract(id: string, companyId: string) {
    const contract = await this.getContractById(id, companyId);
    await prisma.contract.delete({ where: { id } });
    WebhookService.emit('contract.deleted', 'contract', id, companyId, { id, contractNumber: contract.contractNumber });
    return { message: 'Contract deleted successfully' };
  }

  // ==================== CASE MANAGEMENT ====================
  async createCase(data: {
    caseNumber: string;
    subject: string;
    description?: string;
    type?: string;
    priority?: string;
    status?: string;
    origin?: string;
    reason?: string;
    accountId?: string;
    contactId?: string;
    productId?: string;
    assignedToId?: string;
    companyId: string;
    createdById: string;
  }) {
    const existing = await prisma.case.findUnique({
      where: { caseNumber: data.caseNumber },
    });
    if (existing) throw new AppError('Case with this number already exists', 400);

    const caseRecord = await prisma.case.create({
      data: {
        caseNumber: data.caseNumber,
        subject: data.subject,
        description: data.description,
        type: data.type,
        priority: data.priority || 'medium',
        status: data.status || 'new',
        origin: data.origin,
        reason: data.reason,
        accountId: data.accountId,
        contactId: data.contactId,
        productId: data.productId,
        assignedToId: data.assignedToId,
        companyId: data.companyId,
        createdById: data.createdById,
      },
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        assignedTo: { select: { id: true, firstName: true, lastName: true, email: true } },
        account: { select: { id: true, name: true } },
        contact: { select: { id: true, firstName: true, lastName: true, email: true } },
        product: { select: { id: true, name: true } },
        _count: { select: { comments: true, activities: true, attachments: true } },
      },
    });

    WebhookService.emit('case.created', 'case', caseRecord.id, data.companyId, caseRecord);
    return caseRecord;
  }

  async getCases(companyId: string, pagination: PaginationParams, filters: any = {}) {
    const { page, limit, sortBy, sortOrder } = pagination;
    const skip = ((page || 1) - 1) * (limit || 10);

    const where: any = { companyId, ...filters };
    if (filters.search) {
      where.OR = [
        { caseNumber: { contains: filters.search, mode: 'insensitive' } },
        { subject: { contains: filters.search, mode: 'insensitive' } },
        { description: { contains: filters.search, mode: 'insensitive' } },
      ];
    }
    if (filters.status) where.status = filters.status;
    if (filters.priority) where.priority = filters.priority;
    if (filters.type) where.type = filters.type;
    if (filters.assignedToId) where.assignedToId = filters.assignedToId;
    if (filters.accountId) where.accountId = filters.accountId;
    if (filters.contactId) where.contactId = filters.contactId;

    const orderBy: any = sortBy ? { [sortBy]: sortOrder || 'desc' } : { createdAt: 'desc' };

    const [cases, total] = await Promise.all([
      prisma.case.findMany({
        where,
        skip,
        take: limit || 10,
        orderBy,
        include: {
          createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
          assignedTo: { select: { id: true, firstName: true, lastName: true, email: true } },
          account: { select: { id: true, name: true } },
          contact: { select: { id: true, firstName: true, lastName: true, email: true } },
          product: { select: { id: true, name: true } },
          _count: { select: { comments: true, activities: true, attachments: true } },
        },
      }),
      prisma.case.count({ where }),
    ]);

    return { cases, total };
  }

  async getCaseById(id: string, companyId: string) {
    const caseRecord = await prisma.case.findFirst({
      where: { id, companyId },
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        assignedTo: { select: { id: true, firstName: true, lastName: true, email: true } },
        account: { select: { id: true, name: true } },
        contact: { select: { id: true, firstName: true, lastName: true, email: true } },
        product: { select: { id: true, name: true } },
        comments: {
          orderBy: { createdAt: 'desc' },
          include: {
            user: { select: { id: true, firstName: true, lastName: true, email: true } },
          },
        },
        activities: {
          take: 10,
          orderBy: { createdAt: 'desc' },
        },
        attachments: {
          take: 10,
          include: {
            uploadedBy: { select: { id: true, firstName: true, lastName: true, email: true } },
          },
        },
      },
    });

    if (!caseRecord) throw new AppError('Case not found', 404);
    return caseRecord;
  }

  async updateCase(id: string, companyId: string, data: any) {
    await this.getCaseById(id, companyId);
    const updated = await prisma.case.update({
      where: { id },
      data: {
        ...data,
        resolvedAt: data.status === 'resolved' && !data.resolvedAt ? new Date() : data.resolvedAt,
        closedAt: data.status === 'closed' && !data.closedAt ? new Date() : data.closedAt,
      },
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        assignedTo: { select: { id: true, firstName: true, lastName: true, email: true } },
        account: { select: { id: true, name: true } },
      },
    });
    WebhookService.emit('case.updated', 'case', id, companyId, updated);
    return updated;
  }

  async deleteCase(id: string, companyId: string) {
    const caseRecord = await this.getCaseById(id, companyId);
    await prisma.case.delete({ where: { id } });
    WebhookService.emit('case.deleted', 'case', id, companyId, { id, caseNumber: caseRecord.caseNumber });
    return { message: 'Case deleted successfully' };
  }

  async addCaseComment(data: {
    caseId: string;
    comment: string;
    isPublic?: boolean;
    isSolution?: boolean;
    userId: string;
    companyId: string;
  }) {
    await this.getCaseById(data.caseId, data.companyId);

    const caseComment = await prisma.caseComment.create({
      data: {
        caseId: data.caseId,
        comment: data.comment,
        isPublic: data.isPublic !== false,
        isSolution: data.isSolution || false,
        userId: data.userId,
        companyId: data.companyId,
      },
      include: {
        user: { select: { id: true, firstName: true, lastName: true, email: true } },
        case: { select: { id: true, caseNumber: true, subject: true } },
      },
    });

    WebhookService.emit('case_comment.created', 'case_comment', caseComment.id, data.companyId, caseComment);
    return caseComment;
  }

  async removeCaseComment(id: string, companyId: string) {
    const comment = await prisma.caseComment.findFirst({
      where: { id, companyId },
    });
    if (!comment) throw new AppError('Case comment not found', 404);

    await prisma.caseComment.delete({ where: { id } });
    WebhookService.emit('case_comment.deleted', 'case_comment', id, companyId, { id });
    return { message: 'Case comment removed successfully' };
  }
}

