import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types';
import { sendSuccess, sendError, sendPaginated, getPaginationParams } from '../utils/response';
import { PartnerReferralService } from '../services/partner-referral.service';

const service = new PartnerReferralService();

export class PartnerReferralController {
  async createPartnerReferral(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const referral = await service.createPartnerReferral({
        ...req.body,
        companyId: req.user.companyId,
      });
      sendSuccess(res, referral, 'Partner referral created successfully');
    } catch (error) {
      next(error);
    }
  }

  async getPartnerReferrals(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const pagination = getPaginationParams(req.query);
      const filters = {
        partnerId: req.query.partnerId as string,
        status: req.query.status as string,
        referralType: req.query.referralType as string,
      };
      const result = await service.getPartnerReferrals(req.user.companyId, pagination, filters);
      sendPaginated(res, result.referrals, {
        page: pagination.page || 1,
        limit: pagination.limit || 10,
        total: result.total,
      });
    } catch (error) {
      next(error);
    }
  }

  async updatePartnerReferral(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const referral = await service.updatePartnerReferral(req.params.id, req.user.companyId, req.body);
      sendSuccess(res, referral, 'Partner referral updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deletePartnerReferral(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const result = await service.deletePartnerReferral(req.params.id, req.user.companyId);
      sendSuccess(res, result, 'Partner referral deleted successfully');
    } catch (error) {
      next(error);
    }
  }
}

