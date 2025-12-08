import { apiClient } from '../api-client';
import { ApiResponse, PaginationParams } from '../types';

export interface SalesOrder {
  id: string;
  orderNumber: string;
  status: string;
  orderDate: string;
  requiredDate?: string;
  shippedDate?: string;
  deliveredDate?: string;
  totalAmount: number;
  currency: string;
  discount?: number;
  tax?: number;
  shippingCost?: number;
  finalAmount: number;
  shippingAddress?: string;
  billingAddress?: string;
  paymentTerms?: string;
  notes?: string;
  quoteId?: string;
  dealId?: string;
  opportunityId?: string;
  accountId?: string;
  contactId?: string;
  companyId: string;
  createdById: string;
  createdAt: string;
  updatedAt: string;
  createdBy?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  account?: {
    id: string;
    name: string;
  };
  contact?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  _count?: {
    lineItems?: number;
    shipments?: number;
    invoices?: number;
  };
}

export interface SalesOrderLineItem {
  id: string;
  orderId: string;
  productId: string;
  name: string;
  description?: string;
  quantity: number;
  unitPrice: number;
  discount?: number;
  totalPrice: number;
  shippedQuantity?: number;
  companyId: string;
  createdAt: string;
  updatedAt: string;
}

export const salesOrderApi = {
  getSalesOrders: async (params?: PaginationParams & {
    search?: string;
    status?: string;
    accountId?: string;
    orderDateFrom?: string;
    orderDateTo?: string;
  }) => {
    return apiClient.get<ApiResponse<SalesOrder[]>>('/advanced-crm/sales-orders', params);
  },
  getSalesOrder: async (id: string) => {
    return apiClient.get<ApiResponse<SalesOrder>>(`/advanced-crm/sales-orders/${id}`);
  },
  createSalesOrder: async (data: Partial<SalesOrder>) => {
    return apiClient.post<ApiResponse<SalesOrder>>('/advanced-crm/sales-orders', data);
  },
  updateSalesOrder: async (id: string, data: Partial<SalesOrder>) => {
    return apiClient.put<ApiResponse<SalesOrder>>(`/advanced-crm/sales-orders/${id}`, data);
  },
  deleteSalesOrder: async (id: string) => {
    return apiClient.delete<ApiResponse>(`/advanced-crm/sales-orders/${id}`);
  },
  addLineItem: async (orderId: string, data: Partial<SalesOrderLineItem>) => {
    return apiClient.post<ApiResponse<SalesOrderLineItem>>(`/advanced-crm/sales-orders/${orderId}/line-items`, data);
  },
  removeLineItem: async (id: string) => {
    return apiClient.delete<ApiResponse>(`/advanced-crm/sales-orders/line-items/${id}`);
  },
};

