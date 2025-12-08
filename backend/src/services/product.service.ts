import prisma from '../config/database';
import { AppError } from '../utils/errorHandler';
import { PaginationParams } from '../types';
import { WebhookService } from './webhook.service';

export class ProductService {
  async createProduct(data: {
    name: string;
    description?: string;
    sku?: string;
    price: number;
    currency?: string;
    cost?: number;
    category?: string;
    isActive?: boolean;
    companyId: string;
    createdById: string;
  }) {
    const product = await prisma.product.create({
      data: {
        name: data.name,
        description: data.description,
        sku: data.sku,
        price: data.price,
        currency: data.currency || 'AED',
        cost: data.cost,
        category: data.category,
        isActive: data.isActive !== undefined ? data.isActive : true,
        companyId: data.companyId,
        createdById: data.createdById,
      },
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
      },
    });

    WebhookService.emit('product.created', 'product', product.id, data.companyId, product);
    return product;
  }

  async getProducts(companyId: string, pagination: PaginationParams, filters: any = {}) {
    const { page, limit, sortBy, sortOrder } = pagination;
    const skip = ((page || 1) - 1) * (limit || 10);

    const where: any = { companyId, ...filters };
    if (filters.search) {
      where.OR = [
        { name: { contains: filters.search, mode: 'insensitive' } },
        { sku: { contains: filters.search, mode: 'insensitive' } },
        { description: { contains: filters.search, mode: 'insensitive' } },
      ];
    }
    if (filters.category) where.category = filters.category;
    if (filters.isActive !== undefined) where.isActive = filters.isActive;

    const orderBy: any = sortBy ? { [sortBy]: sortOrder || 'desc' } : { createdAt: 'desc' };

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        skip,
        take: limit || 10,
        orderBy,
        include: {
          createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        },
      }),
      prisma.product.count({ where }),
    ]);

    return { products, total };
  }

  async getProductById(id: string, companyId: string) {
    const product = await prisma.product.findFirst({
      where: { id, companyId },
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
      },
    });

    if (!product) throw new AppError('Product not found', 404);
    return product;
  }

  async updateProduct(id: string, companyId: string, data: any) {
    await this.getProductById(id, companyId);
    const updated = await prisma.product.update({
      where: { id },
      data,
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
      },
    });
    WebhookService.emit('product.updated', 'product', id, companyId, updated);
    return updated;
  }

  async deleteProduct(id: string, companyId: string) {
    const product = await this.getProductById(id, companyId);
    await prisma.product.delete({ where: { id } });
    WebhookService.emit('product.deleted', 'product', id, companyId, { id });
    return { message: 'Product deleted successfully' };
  }
}

