export interface User {
  id: number;
  username: string;
  email: string;
  avatar?: string;
  created_at: string;
}

export interface Industry {
  id: number;
  name: string;
}

export interface PainPoint {
  id: number;
  title: string;
  description: string;
  industry_id: number;
  industry_name: string;
  user_id: number;
  username: string;
  status: 'pending' | 'approved' | 'resolved';
  view_count: number;
  like_count: number;
  comment_count: number;
  is_liked?: boolean;
  is_favorited?: boolean;
  created_at: string;
  updated_at: string;
}

export interface Comment {
  id: number;
  painpoint_id: number;
  user_id: number;
  username: string;
  avatar?: string;
  content: string;
  parent_id?: number;
  reply_to?: string;
  created_at: string;
  replies?: Comment[];
}

export interface AISolution {
  id: number;
  painpoint_id: number;
  title: string;
  content: string;
  model?: string;
  created_at: string;
}

export interface LoginParams {
  username: string;
  password: string;
}

export interface RegisterParams {
  username: string;
  email: string;
  password: string;
}

export interface CreatePainpointParams {
  title: string;
  description: string;
  industry_id: number;
}

export interface ApiResponse<T = any> {
  data: T;
  message?: string;
  code?: number;
}

export interface PaginatedResponse<T = any> {
  data: T[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
  };
}