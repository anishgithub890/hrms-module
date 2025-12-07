import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types';
import { sendSuccess, sendError, sendPaginated, getPaginationParams } from '../utils/response';
import { CampaignService } from '../services/campaign.service';

const campaignService = new CampaignService();

export class CampaignController {
  async createCampaign(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const campaign = await campaignService.createCampaign({
        ...req.body,
        companyId: req.user.companyId,
        createdById: req.user.id,
      });

      sendSuccess(res, campaign, 'Campaign created successfully');
    } catch (error) {
      next(error);
    }
  }

  async getCampaigns(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const pagination = getPaginationParams(req.query);
      const filters = {
        search: req.query.search as string,
        status: req.query.status as string,
        type: req.query.type as string,
        startDate: req.query.startDate as string,
        endDate: req.query.endDate as string,
      };

      const result = await campaignService.getCampaigns(req.user.companyId, pagination, filters);
      sendPaginated(res, result.campaigns, { ...pagination, total: result.total });
    } catch (error) {
      next(error);
    }
  }

  async getCampaignById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const campaign = await campaignService.getCampaignById(req.params.id, req.user.companyId);
      sendSuccess(res, campaign);
    } catch (error) {
      next(error);
    }
  }

  async updateCampaign(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const campaign = await campaignService.updateCampaign(
        req.params.id,
        req.user.companyId,
        req.body
      );

      sendSuccess(res, campaign, 'Campaign updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deleteCampaign(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const result = await campaignService.deleteCampaign(req.params.id, req.user.companyId);
      sendSuccess(res, result, 'Campaign deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  async addCampaignMember(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const member = await campaignService.addCampaignMember({
        ...req.body,
        companyId: req.user.companyId,
      });

      sendSuccess(res, member, 'Campaign member added successfully');
    } catch (error) {
      next(error);
    }
  }

  async removeCampaignMember(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const { campaignId, entityType, entityId } = req.body;
      const result = await campaignService.removeCampaignMember(
        campaignId,
        entityType,
        entityId,
        req.user.companyId
      );

      sendSuccess(res, result, 'Campaign member removed successfully');
    } catch (error) {
      next(error);
    }
  }

  async getCampaignMembers(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return sendError(res, 'Unauthorized', 401);
      }

      const pagination = getPaginationParams(req.query);
      const result = await campaignService.getCampaignMembers(
        req.params.campaignId,
        req.user.companyId,
        pagination
      );

      sendPaginated(res, result.members, { ...pagination, total: result.total });
    } catch (error) {
      next(error);
    }
  }
}

