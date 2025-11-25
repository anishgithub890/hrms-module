import { apiClient } from '../api-client';
import { ApiResponse, KanbanBoard, KanbanCard, KanbanColumn } from '../types';

export const kanbanApi = {
  // Boards
  getBoards: async (type?: string) => {
    return apiClient.get<ApiResponse<KanbanBoard[]>>('/kanban/boards', type ? { type } : undefined);
  },
  getBoard: async (id: string) => {
    return apiClient.get<ApiResponse<KanbanBoard>>(`/kanban/boards/${id}`);
  },
  createBoard: async (data: Partial<KanbanBoard>) => {
    return apiClient.post<ApiResponse<KanbanBoard>>('/kanban/boards', data);
  },
  updateBoard: async (id: string, data: Partial<KanbanBoard>) => {
    return apiClient.put<ApiResponse<KanbanBoard>>(`/kanban/boards/${id}`, data);
  },
  deleteBoard: async (id: string) => {
    return apiClient.delete<ApiResponse>(`/kanban/boards/${id}`);
  },

  // Cards
  createCard: async (data: Partial<KanbanCard>) => {
    return apiClient.post<ApiResponse<KanbanCard>>('/kanban/cards', data);
  },
  updateCard: async (id: string, data: Partial<KanbanCard>) => {
    return apiClient.put<ApiResponse<KanbanCard>>(`/kanban/cards/${id}`, data);
  },
  moveCard: async (id: string, columnId: string, order: number) => {
    return apiClient.put<ApiResponse<KanbanCard>>(`/kanban/cards/${id}/move`, { columnId, order });
  },
  deleteCard: async (id: string) => {
    return apiClient.delete<ApiResponse>(`/kanban/cards/${id}`);
  },
};

