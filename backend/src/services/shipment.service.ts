import prisma from '../config/database';
import { AppError } from '../utils/errorHandler';
import { PaginationParams } from '../types';
import { WebhookService } from './webhook.service';

export class ShipmentService {
  async createShipment(data: {
    orderId: string;
    shipmentNumber: string;
    carrier?: string;
    trackingNumber?: string;
    status?: string;
    shippedDate?: Date;
    shippingAddress?: string;
    notes?: string;
    companyId: string;
    createdById: string;
  }) {
    const existing = await prisma.shipment.findUnique({
      where: { shipmentNumber: data.shipmentNumber },
    });
    if (existing) throw new AppError('Shipment with this number already exists', 400);

    const order = await prisma.salesOrder.findFirst({
      where: { id: data.orderId, companyId: data.companyId },
    });
    if (!order) throw new AppError('Sales order not found', 404);

    const shipment = await prisma.shipment.create({
      data: {
        orderId: data.orderId,
        shipmentNumber: data.shipmentNumber,
        carrier: data.carrier,
        trackingNumber: data.trackingNumber,
        status: data.status || 'pending',
        shippedDate: data.shippedDate,
        shippingAddress: data.shippingAddress,
        notes: data.notes,
        companyId: data.companyId,
        createdById: data.createdById,
      },
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        order: { select: { id: true, orderNumber: true } },
        _count: { select: { items: true } },
      },
    });

    WebhookService.emit('shipment.created' as any, 'shipment', shipment.id, data.companyId, shipment);
    return shipment;
  }

  async getShipments(companyId: string, pagination: PaginationParams, filters: any = {}) {
    const { page, limit, sortBy, sortOrder } = pagination;
    const skip = ((page || 1) - 1) * (limit || 10);

    const where: any = { companyId, ...filters };
    if (filters.search) {
      where.OR = [
        { shipmentNumber: { contains: filters.search, mode: 'insensitive' } },
        { trackingNumber: { contains: filters.search, mode: 'insensitive' } },
      ];
    }
    if (filters.status) where.status = filters.status;
    if (filters.orderId) where.orderId = filters.orderId;
    if (filters.carrier) where.carrier = filters.carrier;

    const orderBy: any = sortBy ? { [sortBy]: sortOrder || 'desc' } : { createdAt: 'desc' };

    const [shipments, total] = await Promise.all([
      prisma.shipment.findMany({
        where,
        skip,
        take: limit || 10,
        orderBy,
        include: {
          createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
          order: { select: { id: true, orderNumber: true } },
          _count: { select: { items: true } },
        },
      }),
      prisma.shipment.count({ where }),
    ]);

    return { shipments, total };
  }

  async getShipmentById(id: string, companyId: string) {
    const shipment = await prisma.shipment.findFirst({
      where: { id, companyId },
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        order: {
          select: {
            id: true,
            orderNumber: true,
            account: { select: { id: true, name: true } },
            contact: { select: { id: true, firstName: true, lastName: true, email: true } },
          },
        },
        items: {
          include: {
            orderLineItem: {
              select: {
                id: true,
                name: true,
                product: { select: { id: true, name: true } },
              },
            },
          },
        },
      },
    });

    if (!shipment) throw new AppError('Shipment not found', 404);
    return shipment;
  }

  async updateShipment(id: string, companyId: string, data: any) {
    await this.getShipmentById(id, companyId);
    const updated = await prisma.shipment.update({
      where: { id },
      data: {
        ...data,
        deliveredDate: data.status === 'delivered' && !data.deliveredDate ? new Date() : data.deliveredDate,
      },
      include: {
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        order: { select: { id: true, orderNumber: true } },
      },
    });
    WebhookService.emit('shipment.updated' as any, 'shipment', id, companyId, updated);
    return updated;
  }

  async deleteShipment(id: string, companyId: string) {
    const shipment = await this.getShipmentById(id, companyId);
    await prisma.shipment.delete({ where: { id } });
    WebhookService.emit('shipment.deleted' as any, 'shipment', id, companyId, { id, shipmentNumber: shipment.shipmentNumber });
    return { message: 'Shipment deleted successfully' };
  }

  async addShipmentItem(data: {
    shipmentId: string;
    orderLineItemId: string;
    quantity: number;
    companyId: string;
  }) {
    const shipment = await this.getShipmentById(data.shipmentId, data.companyId);
    const lineItem = await prisma.salesOrderLineItem.findFirst({
      where: { id: data.orderLineItemId, companyId: data.companyId },
    });
    if (!lineItem) throw new AppError('Order line item not found', 404);

    const item = await prisma.shipmentItem.create({
      data: {
        shipmentId: data.shipmentId,
        orderLineItemId: data.orderLineItemId,
        quantity: data.quantity,
        companyId: data.companyId,
      },
      include: {
        shipment: { select: { id: true, shipmentNumber: true } },
        orderLineItem: {
          select: {
            id: true,
            name: true,
            product: { select: { id: true, name: true } },
          },
        },
      },
    });

    // Update shipped quantity on order line item
    await prisma.salesOrderLineItem.update({
      where: { id: data.orderLineItemId },
      data: {
        shippedQuantity: {
          increment: data.quantity,
        },
      },
    });

    WebhookService.emit('shipment_item.created' as any, 'shipment_item', item.id, data.companyId, item);
    return item;
  }

  async removeShipmentItem(id: string, companyId: string) {
    const item = await prisma.shipmentItem.findFirst({
      where: { id, companyId },
      include: { orderLineItem: true },
    });
    if (!item) throw new AppError('Shipment item not found', 404);

    // Decrease shipped quantity on order line item
    await prisma.salesOrderLineItem.update({
      where: { id: item.orderLineItemId },
      data: {
        shippedQuantity: {
          decrement: item.quantity,
        },
      },
    });

    await prisma.shipmentItem.delete({ where: { id } });
    WebhookService.emit('shipment_item.deleted' as any, 'shipment_item', id, companyId, { id });
    return { message: 'Shipment item removed successfully' };
  }
}

