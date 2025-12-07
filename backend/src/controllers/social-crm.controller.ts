import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types';
import { sendSuccess, sendError, sendPaginated, getPaginationParams } from '../utils/response';
import { SocialCRMService } from '../services/social-crm.service';

const service = new SocialCRMService();

export class SocialCRMController {
  // Social Profiles
  async createSocialProfile(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const profile = await service.createSocialProfile({
        ...req.body,
        companyId: req.user.companyId,
      });
      sendSuccess(res, profile, 'Social profile created successfully');
    } catch (error) {
      next(error);
    }
  }

  async getSocialProfiles(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const pagination = getPaginationParams(req.query);
      const filters = {
        entityType: req.query.entityType as string,
        entityId: req.query.entityId as string,
        platform: req.query.platform as string,
      };
      const result = await service.getSocialProfiles(req.user.companyId, pagination, filters);
      sendPaginated(res, result.profiles, { ...pagination, total: result.total });
    } catch (error) {
      next(error);
    }
  }

  async getSocialProfileById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const profile = await service.getSocialProfileById(req.params.id, req.user.companyId);
      sendSuccess(res, profile);
    } catch (error) {
      next(error);
    }
  }

  async updateSocialProfile(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const profile = await service.updateSocialProfile(req.params.id, req.user.companyId, req.body);
      sendSuccess(res, profile, 'Social profile updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deleteSocialProfile(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      await service.deleteSocialProfile(req.params.id, req.user.companyId);
      sendSuccess(res, null, 'Social profile deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  // Social Interactions
  async createSocialInteraction(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const interaction = await service.createSocialInteraction({
        ...req.body,
        companyId: req.user.companyId,
      });
      sendSuccess(res, interaction, 'Social interaction created successfully');
    } catch (error) {
      next(error);
    }
  }

  async getSocialInteractions(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const pagination = getPaginationParams(req.query);
      const filters = {
        socialProfileId: req.query.socialProfileId as string,
        type: req.query.type as string,
        sentiment: req.query.sentiment as string,
        postedAtFrom: req.query.postedAtFrom as string,
        postedAtTo: req.query.postedAtTo as string,
      };
      const result = await service.getSocialInteractions(req.user.companyId, pagination, filters);
      sendPaginated(res, result.interactions, { ...pagination, total: result.total });
    } catch (error) {
      next(error);
    }
  }

  async getSocialInteractionById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const interaction = await service.getSocialInteractionById(req.params.id, req.user.companyId);
      sendSuccess(res, interaction);
    } catch (error) {
      next(error);
    }
  }

  async updateSocialInteraction(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      const interaction = await service.updateSocialInteraction(req.params.id, req.user.companyId, req.body);
      sendSuccess(res, interaction, 'Social interaction updated successfully');
    } catch (error) {
      next(error);
    }
  }

  async deleteSocialInteraction(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return sendError(res, 'Unauthorized', 401);
      await service.deleteSocialInteraction(req.params.id, req.user.companyId);
      sendSuccess(res, null, 'Social interaction deleted successfully');
    } catch (error) {
      next(error);
    }
  }
}

