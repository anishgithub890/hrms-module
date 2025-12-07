import prisma from '../config/database';
import { AppError } from '../utils/errorHandler';
import { PaginationParams } from '../types';
import { WebhookService } from './webhook.service';

export class SocialCRMService {
  // ==================== SOCIAL PROFILES ====================
  async createSocialProfile(data: {
    entityType: string;
    entityId: string;
    platform: string;
    profileUrl: string;
    profileId?: string;
    username?: string;
    followers?: number;
    following?: number;
    posts?: number;
    isVerified?: boolean;
    companyId: string;
  }) {
    const profile = await prisma.socialProfile.create({
      data: {
        entityType: data.entityType,
        entityId: data.entityId,
        platform: data.platform,
        profileUrl: data.profileUrl,
        profileId: data.profileId,
        username: data.username,
        followers: data.followers || 0,
        following: data.following || 0,
        posts: data.posts || 0,
        isVerified: data.isVerified || false,
        companyId: data.companyId,
      },
    });

    WebhookService.emit('social_profile.created' as any, 'social_profile', profile.id, data.companyId, profile);
    return profile;
  }

  async getSocialProfiles(companyId: string, pagination: PaginationParams, filters: any = {}) {
    const { page, limit, sortBy, sortOrder } = pagination;
    const skip = ((page || 1) - 1) * (limit || 10);

    const where: any = { companyId, ...filters };
    if (filters.entityType) where.entityType = filters.entityType;
    if (filters.entityId) where.entityId = filters.entityId;
    if (filters.platform) where.platform = filters.platform;

    const orderBy: any = sortBy ? { [sortBy]: sortOrder || 'desc' } : { createdAt: 'desc' };

    const [profiles, total] = await Promise.all([
      prisma.socialProfile.findMany({
        where,
        skip,
        take: limit || 10,
        orderBy,
      }),
      prisma.socialProfile.count({ where }),
    ]);

    return { profiles, total };
  }

  async getSocialProfileById(id: string, companyId: string) {
    const profile = await prisma.socialProfile.findFirst({
      where: { id, companyId },
      include: {
        interactions: { take: 10, orderBy: { postedAt: 'desc' } },
      },
    });

    if (!profile) throw new AppError('Social profile not found', 404);
    return profile;
  }

  async updateSocialProfile(id: string, companyId: string, data: any) {
    await this.getSocialProfileById(id, companyId);
    const updated = await prisma.socialProfile.update({
      where: { id },
      data: {
        ...data,
        lastSyncedAt: new Date(),
      },
    });
    WebhookService.emit('social_profile.updated' as any, 'social_profile', id, companyId, updated);
    return updated;
  }

  async deleteSocialProfile(id: string, companyId: string) {
    await this.getSocialProfileById(id, companyId);
    await prisma.socialProfile.delete({ where: { id } });
    WebhookService.emit('social_profile.deleted' as any, 'social_profile', id, companyId, { id });
    return { message: 'Social profile deleted successfully' };
  }

  // ==================== SOCIAL INTERACTIONS ====================
  async createSocialInteraction(data: {
    socialProfileId: string;
    type: string;
    content?: string;
    url?: string;
    postedAt: Date;
    engagement?: any;
    sentiment?: string;
    companyId: string;
  }) {
    const interaction = await prisma.socialInteraction.create({
      data: {
        socialProfileId: data.socialProfileId,
        type: data.type,
        content: data.content,
        url: data.url,
        postedAt: data.postedAt,
        engagement: data.engagement,
        sentiment: data.sentiment,
        companyId: data.companyId,
      },
      include: {
        socialProfile: { select: { id: true, platform: true, profileUrl: true } },
      },
    });

    WebhookService.emit('social_interaction.created' as any, 'social_interaction', interaction.id, data.companyId, interaction);
    return interaction;
  }

  async getSocialInteractions(companyId: string, pagination: PaginationParams, filters: any = {}) {
    const { page, limit, sortBy, sortOrder } = pagination;
    const skip = ((page || 1) - 1) * (limit || 10);

    const where: any = { companyId, ...filters };
    if (filters.socialProfileId) where.socialProfileId = filters.socialProfileId;
    if (filters.type) where.type = filters.type;
    if (filters.sentiment) where.sentiment = filters.sentiment;
    if (filters.postedAtFrom) where.postedAt = { ...where.postedAt, gte: new Date(filters.postedAtFrom) };
    if (filters.postedAtTo) where.postedAt = { ...where.postedAt, lte: new Date(filters.postedAtTo) };

    const orderBy: any = sortBy ? { [sortBy]: sortOrder || 'desc' } : { postedAt: 'desc' };

    const [interactions, total] = await Promise.all([
      prisma.socialInteraction.findMany({
        where,
        skip,
        take: limit || 10,
        orderBy,
        include: {
          socialProfile: { select: { id: true, platform: true, profileUrl: true } },
        },
      }),
      prisma.socialInteraction.count({ where }),
    ]);

    return { interactions, total };
  }

  async getSocialInteractionById(id: string, companyId: string) {
    const interaction = await prisma.socialInteraction.findFirst({
      where: { id, companyId },
      include: {
        socialProfile: { select: { id: true, platform: true, profileUrl: true } },
      },
    });

    if (!interaction) throw new AppError('Social interaction not found', 404);
    return interaction;
  }

  async updateSocialInteraction(id: string, companyId: string, data: any) {
    await this.getSocialInteractionById(id, companyId);
    const updated = await prisma.socialInteraction.update({
      where: { id },
      data,
      include: {
        socialProfile: { select: { id: true, platform: true, profileUrl: true } },
      },
    });
    WebhookService.emit('social_interaction.updated' as any, 'social_interaction', id, companyId, updated);
    return updated;
  }

  async deleteSocialInteraction(id: string, companyId: string) {
    await this.getSocialInteractionById(id, companyId);
    await prisma.socialInteraction.delete({ where: { id } });
    WebhookService.emit('social_interaction.deleted' as any, 'social_interaction', id, companyId, { id });
    return { message: 'Social interaction deleted successfully' };
  }
}

