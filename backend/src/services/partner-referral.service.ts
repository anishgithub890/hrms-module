import prisma from '../config/database';
import { AppError } from '../utils/errorHandler';
import { PaginationParams } from '../types';
import { WebhookService } from './webhook.service';

export class PartnerReferralService {
  async createPartnerReferral(data: {
    partnerId: string;
    leadId?: string;
    dealId?: string;
    referralType?: string;
    status?: string;
    commission?: number;
    currency?: string;
    notes?: string;
    companyId: string;
  }) {
    const partner = await prisma.partner.findFirst({
      where: { id: data.partnerId, companyId: data.companyId },
    });
    if (!partner) throw new AppError('Partner not found', 404);

    const referral = await prisma.partnerReferral.create({
      data: {
        partnerId: data.partnerId,
        leadId: data.leadId,
        dealId: data.dealId,
        referralType: data.referralType || 'lead',
        status: data.status || 'pending',
        commission: data.commission,
        currency: data.currency || 'AED',
        notes: data.notes,
        companyId: data.companyId,
      },
      include: {
        partner: { select: { id: true, name: true } },
        lead: { select: { id: true, firstName: true, lastName: true, email: true } },
        deal: { select: { id: true, name: true, amount: true } },
      },
    });

    WebhookService.emit('partner_referral.created' as any, 'partner_referral', referral.id, data.companyId, referral);
    return referral;
  }

  async getPartnerReferrals(companyId: string, pagination: PaginationParams, filters: any = {}) {
    const { page, limit, sortBy, sortOrder } = pagination;
    const skip = ((page || 1) - 1) * (limit || 10);

    const where: any = { companyId, ...filters };
    if (filters.partnerId) where.partnerId = filters.partnerId;
    if (filters.status) where.status = filters.status;
    if (filters.referralType) where.referralType = filters.referralType;

    const orderBy: any = sortBy ? { [sortBy]: sortOrder || 'desc' } : { createdAt: 'desc' };

    const [referrals, total] = await Promise.all([
      prisma.partnerReferral.findMany({
        where,
        skip,
        take: limit || 10,
        orderBy,
        include: {
          partner: { select: { id: true, name: true } },
          lead: { select: { id: true, firstName: true, lastName: true, email: true } },
          deal: { select: { id: true, name: true, amount: true } },
        },
      }),
      prisma.partnerReferral.count({ where }),
    ]);

    return { referrals, total };
  }

  async updatePartnerReferral(id: string, companyId: string, data: any) {
    const referral = await prisma.partnerReferral.findFirst({
      where: { id, companyId },
    });
    if (!referral) throw new AppError('Partner referral not found', 404);

    const updated = await prisma.partnerReferral.update({
      where: { id },
      data: {
        ...data,
        paidAt: data.status === 'paid' && !data.paidAt ? new Date() : data.paidAt,
      },
      include: {
        partner: { select: { id: true, name: true } },
        lead: { select: { id: true, firstName: true, lastName: true, email: true } },
        deal: { select: { id: true, name: true, amount: true } },
      },
    });
    WebhookService.emit('partner_referral.updated' as any, 'partner_referral', id, companyId, updated);
    return updated;
  }

  async deletePartnerReferral(id: string, companyId: string) {
    const referral = await prisma.partnerReferral.findFirst({
      where: { id, companyId },
    });
    if (!referral) throw new AppError('Partner referral not found', 404);

    await prisma.partnerReferral.delete({ where: { id } });
    WebhookService.emit('partner_referral.deleted' as any, 'partner_referral', id, companyId, { id });
    return { message: 'Partner referral deleted successfully' };
  }
}

