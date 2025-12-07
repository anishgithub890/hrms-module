import prisma from '../config/database';
import { AppError } from '../utils/errorHandler';
import { PaginationParams } from '../types';
import { WebhookService } from './webhook.service';

export class SalesForecastService {
  async createSalesForecast(data: {
    name: string;
    period: string;
    startDate: Date;
    endDate: Date;
    forecastType?: string;
    target: number;
    currency?: string;
    companyId: string;
    createdById: string;
  }) {
    const forecast = await prisma.salesForecast.create({
      data: {
        name: data.name,
        period: data.period,
        startDate: data.startDate,
        endDate: data.endDate,
        forecastType: data.forecastType || 'revenue',
        target: data.target,
        currency: data.currency || 'AED',
        actual: 0,
        variance: -data.target,
        status: 'draft',
        companyId: data.companyId,
        createdById: data.createdById,
      },
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        _count: { select: { items: true, adjustments: true } },
      },
    });

    WebhookService.emit('sales_forecast.created' as any, 'sales_forecast', forecast.id, data.companyId, forecast);
    return forecast;
  }

  async getSalesForecasts(companyId: string, pagination: PaginationParams, filters: any = {}) {
    const { page, limit, sortBy, sortOrder } = pagination;
    const skip = ((page || 1) - 1) * (limit || 10);

    const where: any = { companyId, ...filters };
    if (filters.search) {
      where.OR = [
        { name: { contains: filters.search, mode: 'insensitive' } },
      ];
    }
    if (filters.period) where.period = filters.period;
    if (filters.status) where.status = filters.status;
    if (filters.forecastType) where.forecastType = filters.forecastType;

    const orderBy: any = sortBy ? { [sortBy]: sortOrder || 'desc' } : { createdAt: 'desc' };

    const [forecasts, total] = await Promise.all([
      prisma.salesForecast.findMany({
        where,
        skip,
        take: limit || 10,
        orderBy,
        include: {
          createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
          _count: { select: { items: true, adjustments: true } },
        },
      }),
      prisma.salesForecast.count({ where }),
    ]);

    return { forecasts, total };
  }

  async getSalesForecastById(id: string, companyId: string) {
    const forecast = await prisma.salesForecast.findFirst({
      where: { id, companyId },
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        items: {
          include: {
            user: { select: { id: true, firstName: true, lastName: true, email: true } },
            territory: { select: { id: true, name: true } },
          },
        },
        adjustments: {
          include: {
            adjustedByUser: { select: { id: true, firstName: true, lastName: true, email: true } },
            item: { select: { id: true } },
          },
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!forecast) throw new AppError('Sales forecast not found', 404);
    return forecast;
  }

  async updateSalesForecast(id: string, companyId: string, data: any) {
    await this.getSalesForecastById(id, companyId);
    const updated = await prisma.salesForecast.update({
      where: { id },
      data: {
        ...data,
        variance: data.actual !== undefined && data.target !== undefined
          ? Number(data.actual) - Number(data.target)
          : undefined,
      },
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
      },
    });
    WebhookService.emit('sales_forecast.updated' as any, 'sales_forecast', id, companyId, updated);
    return updated;
  }

  async deleteSalesForecast(id: string, companyId: string) {
    const forecast = await this.getSalesForecastById(id, companyId);
    await prisma.salesForecast.delete({ where: { id } });
    WebhookService.emit('sales_forecast.deleted' as any, 'sales_forecast', id, companyId, { id, name: forecast.name });
    return { message: 'Sales forecast deleted successfully' };
  }

  async addSalesForecastItem(data: {
    forecastId: string;
    userId?: string;
    territoryId?: string;
    category?: string;
    target: number;
    committed?: number;
    bestCase?: number;
    notes?: string;
    companyId: string;
  }) {
    const forecast = await this.getSalesForecastById(data.forecastId, data.companyId);

    const item = await prisma.salesForecastItem.create({
      data: {
        forecastId: data.forecastId,
        userId: data.userId,
        territoryId: data.territoryId,
        category: data.category,
        target: data.target,
        committed: data.committed,
        bestCase: data.bestCase,
        actual: 0,
        notes: data.notes,
        companyId: data.companyId,
      },
      include: {
        forecast: { select: { id: true, name: true } },
        user: { select: { id: true, firstName: true, lastName: true, email: true } },
        territory: { select: { id: true, name: true } },
      },
    });

    WebhookService.emit('sales_forecast_item.created' as any, 'sales_forecast_item', item.id, data.companyId, item);
    return item;
  }

  async updateSalesForecastItem(id: string, companyId: string, data: any) {
    const item = await prisma.salesForecastItem.findFirst({
      where: { id, companyId },
    });
    if (!item) throw new AppError('Sales forecast item not found', 404);

    const updated = await prisma.salesForecastItem.update({
      where: { id },
      data,
      include: {
        forecast: { select: { id: true, name: true } },
        user: { select: { id: true, firstName: true, lastName: true, email: true } },
        territory: { select: { id: true, name: true } },
      },
    });
    WebhookService.emit('sales_forecast_item.updated' as any, 'sales_forecast_item', id, companyId, updated);
    return updated;
  }

  async deleteSalesForecastItem(id: string, companyId: string) {
    const item = await prisma.salesForecastItem.findFirst({
      where: { id, companyId },
    });
    if (!item) throw new AppError('Sales forecast item not found', 404);

    await prisma.salesForecastItem.delete({ where: { id } });
    WebhookService.emit('sales_forecast_item.deleted' as any, 'sales_forecast_item', id, companyId, { id });
    return { message: 'Sales forecast item deleted successfully' };
  }

  async addSalesForecastAdjustment(data: {
    forecastId: string;
    itemId?: string;
    adjustmentType: string;
    amount: number;
    reason?: string;
    adjustedBy: string;
    companyId: string;
  }) {
    const forecast = await this.getSalesForecastById(data.forecastId, data.companyId);

    const adjustment = await prisma.salesForecastAdjustment.create({
      data: {
        forecastId: data.forecastId,
        itemId: data.itemId,
        adjustmentType: data.adjustmentType,
        amount: data.amount,
        reason: data.reason,
        adjustedBy: data.adjustedBy,
        companyId: data.companyId,
      },
      include: {
        forecast: { select: { id: true, name: true } },
        item: { select: { id: true } },
        adjustedByUser: { select: { id: true, firstName: true, lastName: true, email: true } },
      },
    });

    WebhookService.emit('sales_forecast_adjustment.created' as any, 'sales_forecast_adjustment', adjustment.id, data.companyId, adjustment);
    return adjustment;
  }
}

