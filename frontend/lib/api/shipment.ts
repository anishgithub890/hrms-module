import { apiClient } from '../api-client';
import { ApiResponse, PaginationParams } from '../types';
import type { Shipment, ShipmentItem } from '../types';

export type { Shipment, ShipmentItem };

export const shipmentApi = {
  getShipments: async (params?: PaginationParams & {
    search?: string;
    status?: string;
    orderId?: string;
    carrier?: string;
  }) => {
    return apiClient.get<ApiResponse<Shipment[]>>('/shipments', params);
  },
  getShipment: async (id: string) => {
    return apiClient.get<ApiResponse<Shipment>>(`/shipments/${id}`);
  },
  createShipment: async (data: Partial<Shipment>) => {
    return apiClient.post<ApiResponse<Shipment>>('/shipments', data);
  },
  updateShipment: async (id: string, data: Partial<Shipment>) => {
    return apiClient.put<ApiResponse<Shipment>>(`/shipments/${id}`, data);
  },
  deleteShipment: async (id: string) => {
    return apiClient.delete<ApiResponse>(`/shipments/${id}`);
  },
  addShipmentItem: async (shipmentId: string, data: Partial<ShipmentItem>) => {
    return apiClient.post<ApiResponse<ShipmentItem>>(`/shipments/${shipmentId}/items`, data);
  },
  removeShipmentItem: async (id: string) => {
    return apiClient.delete<ApiResponse>(`/shipments/items/${id}`);
  },
};

