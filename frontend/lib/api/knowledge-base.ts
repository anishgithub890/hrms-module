import { apiClient } from '../api-client';
import { KnowledgeBaseArticle, ApiResponse, PaginationParams } from '../types';

export const knowledgeBaseApi = {
  createArticle: async (data: {
    title: string;
    content: string;
    category: string;
    tags?: string[];
    isPublished?: boolean;
  }): Promise<KnowledgeBaseArticle> => {
    const response = await apiClient.post<ApiResponse<KnowledgeBaseArticle>>('/knowledge-base', data);
    if (!response.data) throw new Error('Failed to create/update/get item');
    return response.data;
  },

  getArticles: async (params?: PaginationParams & {
    search?: string;
    category?: string;
    isPublished?: boolean;
  }): Promise<{ articles: KnowledgeBaseArticle[]; pagination: any }> => {
    const response = await apiClient.get<ApiResponse<KnowledgeBaseArticle[]>>('/knowledge-base', { params });
    return {
      articles: response.data || [],
      pagination: response.pagination,
    };
  },

  getArticleById: async (id: string, incrementViews: boolean = false): Promise<KnowledgeBaseArticle> => {
    const response = await apiClient.get<ApiResponse<KnowledgeBaseArticle>>(`/knowledge-base/${id}`, {
      params: { incrementViews },
    });
    if (!response.data) throw new Error('Failed to create/update/get item');
    return response.data;
  },

  updateArticle: async (id: string, data: {
    title?: string;
    content?: string;
    category?: string;
    tags?: string[];
    isPublished?: boolean;
  }): Promise<KnowledgeBaseArticle> => {
    const response = await apiClient.put<ApiResponse<KnowledgeBaseArticle>>(`/knowledge-base/${id}`, data);
    if (!response.data) throw new Error('Failed to create/update/get item');
    return response.data;
  },

  deleteArticle: async (id: string): Promise<void> => {
    await apiClient.delete<ApiResponse>(`/knowledge-base/${id}`);
  },
};

