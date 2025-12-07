import prisma from '../config/database';
import { AppError } from '../utils/errorHandler';
import { PaginationParams } from '../types';
import { WebhookService } from './webhook.service';

export class ContractManagementService {
  async addContractLineItem(data: {
    contractId: string;
    productId?: string;
    name: string;
    description?: string;
    quantity: number;
    unitPrice: number;
    discount?: number;
    startDate?: Date;
    endDate?: Date;
    companyId: string;
  }) {
    const contract = await prisma.contract.findFirst({
      where: { id: data.contractId, companyId: data.companyId },
    });
    if (!contract) throw new AppError('Contract not found', 404);

    if (data.productId) {
      const product = await prisma.product.findFirst({
        where: { id: data.productId, companyId: data.companyId },
      });
      if (!product) throw new AppError('Product not found', 404);
    }

    const discount = data.discount || 0;
    const totalPrice = (data.unitPrice * data.quantity) * (1 - discount / 100);

    const lineItem = await prisma.contractLineItem.create({
      data: {
        contractId: data.contractId,
        productId: data.productId,
        name: data.name,
        description: data.description,
        quantity: data.quantity,
        unitPrice: data.unitPrice,
        discount,
        totalPrice,
        startDate: data.startDate,
        endDate: data.endDate,
        companyId: data.companyId,
      },
      include: {
        contract: { select: { id: true, contractNumber: true, name: true } },
        product: { select: { id: true, name: true, price: true } },
      },
    });

    WebhookService.emit('contract_line_item.created' as any, 'contract_line_item', lineItem.id, data.companyId, lineItem);
    return lineItem;
  }

  async removeContractLineItem(id: string, companyId: string) {
    const lineItem = await prisma.contractLineItem.findFirst({
      where: { id, companyId },
    });
    if (!lineItem) throw new AppError('Contract line item not found', 404);

    await prisma.contractLineItem.delete({ where: { id } });
    WebhookService.emit('contract_line_item.deleted' as any, 'contract_line_item', id, companyId, { id });
    return { message: 'Contract line item removed successfully' };
  }

  async createContractRenewal(data: {
    contractId: string;
    renewalDate: Date;
    newEndDate: Date;
    value: number;
    currency?: string;
    status?: string;
    notes?: string;
    companyId: string;
    createdById: string;
  }) {
    const contract = await prisma.contract.findFirst({
      where: { id: data.contractId, companyId: data.companyId },
    });
    if (!contract) throw new AppError('Contract not found', 404);

    const renewal = await prisma.contractRenewal.create({
      data: {
        contractId: data.contractId,
        originalContractId: data.contractId,
        renewalDate: data.renewalDate,
        newEndDate: data.newEndDate,
        value: data.value,
        currency: data.currency || 'AED',
        status: data.status || 'pending',
        notes: data.notes,
        companyId: data.companyId,
        createdById: data.createdById,
      },
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        contract: { select: { id: true, contractNumber: true, name: true } },
      },
    });

    WebhookService.emit('contract_renewal.created' as any, 'contract_renewal', renewal.id, data.companyId, renewal);
    return renewal;
  }

  async getContractRenewals(contractId: string, companyId: string, pagination: PaginationParams) {
    const { page, limit, sortBy, sortOrder } = pagination;
    const skip = ((page || 1) - 1) * (limit || 10);

    const contract = await prisma.contract.findFirst({
      where: { id: contractId, companyId },
    });
    if (!contract) throw new AppError('Contract not found', 404);

    const orderBy: any = sortBy ? { [sortBy]: sortOrder || 'desc' } : { createdAt: 'desc' };

    const [renewals, total] = await Promise.all([
      prisma.contractRenewal.findMany({
        where: { contractId, companyId },
        skip,
        take: limit || 10,
        orderBy,
        include: {
          createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
          contract: { select: { id: true, contractNumber: true, name: true } },
        },
      }),
      prisma.contractRenewal.count({ where: { contractId, companyId } }),
    ]);

    return { renewals, total };
  }

  async createContractAmendment(data: {
    contractId: string;
    amendmentType: string;
    description?: string;
    effectiveDate: Date;
    status?: string;
    changes?: any;
    companyId: string;
    createdById: string;
  }) {
    const contract = await prisma.contract.findFirst({
      where: { id: data.contractId, companyId: data.companyId },
    });
    if (!contract) throw new AppError('Contract not found', 404);

    const amendment = await prisma.contractAmendment.create({
      data: {
        contractId: data.contractId,
        amendmentType: data.amendmentType,
        description: data.description,
        effectiveDate: data.effectiveDate,
        status: data.status || 'pending',
        changes: data.changes,
        companyId: data.companyId,
        createdById: data.createdById,
      },
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        contract: { select: { id: true, contractNumber: true, name: true } },
      },
    });

    WebhookService.emit('contract_amendment.created' as any, 'contract_amendment', amendment.id, data.companyId, amendment);
    return amendment;
  }

  async getContractAmendments(contractId: string, companyId: string, pagination: PaginationParams) {
    const { page, limit, sortBy, sortOrder } = pagination;
    const skip = ((page || 1) - 1) * (limit || 10);

    const contract = await prisma.contract.findFirst({
      where: { id: contractId, companyId },
    });
    if (!contract) throw new AppError('Contract not found', 404);

    const orderBy: any = sortBy ? { [sortBy]: sortOrder || 'desc' } : { createdAt: 'desc' };

    const [amendments, total] = await Promise.all([
      prisma.contractAmendment.findMany({
        where: { contractId, companyId },
        skip,
        take: limit || 10,
        orderBy,
        include: {
          createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
          contract: { select: { id: true, contractNumber: true, name: true } },
        },
      }),
      prisma.contractAmendment.count({ where: { contractId, companyId } }),
    ]);

    return { amendments, total };
  }
}

