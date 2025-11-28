import prisma from '../config/database';
import { AppError } from '../utils/errorHandler';
import { WebhookService } from './webhook.service';

export class ScheduledPayrollService {

  /**
   * Process all scheduled payrolls that are due
   */
  async processScheduledPayrolls() {
    const now = new Date();
    
    // Find all scheduled payrolls that are due and not yet processed
    const scheduledPayrolls = await prisma.payroll.findMany({
      where: {
        isScheduled: true,
        isAutoProcessed: false,
        scheduledAt: {
          lte: now, // Scheduled time has passed
        },
        status: 'draft', // Only process draft payrolls
      },
      include: {
        employee: true,
        company: true,
      },
    });

    const results = {
      processed: 0,
      failed: 0,
      errors: [] as string[],
    };

    for (const payroll of scheduledPayrolls) {
      try {
        // Process the payroll (change status from draft to processed)
        const processedPayroll = await prisma.payroll.update({
          where: { id: payroll.id },
          data: {
            status: 'processed',
            isAutoProcessed: true,
            autoProcessedAt: new Date(),
          },
          include: {
            employee: {
              select: {
                id: true,
                employeeId: true,
                firstName: true,
                lastName: true,
              },
            },
          },
        });

        // Emit webhook for auto-processed payroll
        WebhookService.emit('payroll.processed', 'payroll', processedPayroll.id, payroll.companyId, processedPayroll);

        results.processed++;
      } catch (error: any) {
        results.failed++;
        results.errors.push(`Payroll ${payroll.id}: ${error.message}`);
        console.error(`Failed to process scheduled payroll ${payroll.id}:`, error);
      }
    }

    return results;
  }

  /**
   * Process all scheduled payments that are due
   */
  async processScheduledPayments() {
    const now = new Date();
    
    // Find all scheduled payments that are due and not yet paid
    const scheduledPayments = await prisma.payroll.findMany({
      where: {
        isPaymentScheduled: true,
        isAutoPaid: false,
        paymentScheduledAt: {
          lte: now, // Scheduled time has passed
        },
        status: 'processed', // Only mark processed payrolls as paid
      },
      include: {
        employee: true,
        company: true,
      },
    });

    const results = {
      paid: 0,
      failed: 0,
      errors: [] as string[],
    };

    for (const payroll of scheduledPayments) {
      try {
        // Mark the payroll as paid
        const paidPayroll = await prisma.payroll.update({
          where: { id: payroll.id },
          data: {
            status: 'paid',
            paidAt: new Date(),
            isAutoPaid: true,
            autoPaidAt: new Date(),
          },
          include: {
            employee: {
              select: {
                id: true,
                employeeId: true,
                firstName: true,
                lastName: true,
              },
            },
          },
        });

        // Emit webhook for auto-paid payroll
        WebhookService.emit('payroll.paid', 'payroll', paidPayroll.id, payroll.companyId, paidPayroll);

        results.paid++;
      } catch (error: any) {
        results.failed++;
        results.errors.push(`Payroll ${payroll.id}: ${error.message}`);
        console.error(`Failed to process scheduled payment for payroll ${payroll.id}:`, error);
      }
    }

    return results;
  }

  /**
   * Get all scheduled payrolls for a company
   */
  async getScheduledPayrolls(companyId: string, params?: { page?: number; limit?: number }) {
    const page = params?.page || 1;
    const limit = params?.limit || 10;
    const skip = (page - 1) * limit;

    const [payrolls, total] = await Promise.all([
      prisma.payroll.findMany({
        where: {
          companyId,
          isScheduled: true,
        },
        include: {
          employee: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              employeeId: true,
            },
          },
        },
        orderBy: {
          scheduledAt: 'asc',
        },
        skip,
        take: limit,
      }),
      prisma.payroll.count({
        where: {
          companyId,
          isScheduled: true,
        },
      }),
    ]);

    return {
      data: payrolls,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Schedule a payroll for automatic processing
   */
  async schedulePayroll(payrollId: string, scheduledAt: Date, companyId: string) {
    // Verify payroll exists and belongs to company
    const payroll = await prisma.payroll.findFirst({
      where: {
        id: payrollId,
        companyId,
      },
    });

    if (!payroll) {
      throw new AppError('Payroll not found', 404);
    }

    if (payroll.status !== 'draft') {
      throw new AppError('Only draft payrolls can be scheduled', 400);
    }

    if (scheduledAt <= new Date()) {
      throw new AppError('Scheduled time must be in the future', 400);
    }

    const scheduledPayroll = await prisma.payroll.update({
      where: { id: payrollId },
      data: {
        isScheduled: true,
        scheduledAt,
      },
      include: {
        employee: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            employeeId: true,
          },
        },
      },
    });

    // Emit webhook for payroll scheduling
    WebhookService.emit('payroll.scheduled', 'payroll', scheduledPayroll.id, companyId, scheduledPayroll);

    return scheduledPayroll;
  }

  /**
   * Cancel a scheduled payroll
   */
  async cancelScheduledPayroll(payrollId: string, companyId: string) {
    const payroll = await prisma.payroll.findFirst({
      where: {
        id: payrollId,
        companyId,
        isScheduled: true,
        isAutoProcessed: false,
      },
    });

    if (!payroll) {
      throw new AppError('Scheduled payroll not found or already processed', 404);
    }

    return await prisma.payroll.update({
      where: { id: payrollId },
      data: {
        isScheduled: false,
        scheduledAt: null,
      },
    });
  }

  /**
   * Schedule a payroll for automatic payment
   */
  async schedulePayment(payrollId: string, paymentScheduledAt: Date, companyId: string) {
    // Verify payroll exists and belongs to company
    const payroll = await prisma.payroll.findFirst({
      where: {
        id: payrollId,
        companyId,
      },
    });

    if (!payroll) {
      throw new AppError('Payroll not found', 404);
    }

    if (payroll.status !== 'processed') {
      throw new AppError('Only processed payrolls can be scheduled for payment', 400);
    }

    if (paymentScheduledAt <= new Date()) {
      throw new AppError('Scheduled time must be in the future', 400);
    }

    const scheduledPayment = await prisma.payroll.update({
      where: { id: payrollId },
      data: {
        isPaymentScheduled: true,
        paymentScheduledAt,
      },
      include: {
        employee: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            employeeId: true,
          },
        },
      },
    });

    // Emit webhook for payment scheduling
    WebhookService.emit('payroll.payment_scheduled', 'payroll', scheduledPayment.id, companyId, scheduledPayment);

    return scheduledPayment;
  }

  /**
   * Cancel a scheduled payment
   */
  async cancelScheduledPayment(payrollId: string, companyId: string) {
    const payroll = await prisma.payroll.findFirst({
      where: {
        id: payrollId,
        companyId,
        isPaymentScheduled: true,
        isAutoPaid: false,
      },
    });

    if (!payroll) {
      throw new AppError('Scheduled payment not found or already paid', 404);
    }

    return await prisma.payroll.update({
      where: { id: payrollId },
      data: {
        isPaymentScheduled: false,
        paymentScheduledAt: null,
      },
    });
  }
}

