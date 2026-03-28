export interface User {
  id: number;
  username: string;
  email: string;
  avatar?: string;
  bio?: string;
  created_at: string;
}

export interface Industry {
  id: number;
  name: string;
  description?: string;
  sort_order: number;
}

export interface PainPoint {
  id: number;
  title: string;
  description: string;
  industry_id: number;
  user_id: number;
  status: 'pending' | 'approved' | 'resolved';
  view_count: number;
  created_at: string;
  updated_at: string;
  industry_name?: string;
  username?: string;
  avatar?: string;
  like_count?: number;
  comment_count?: number;
  solutions?: AISolution[];
}

export interface Comment {
  id: number;
  painpoint_id: number;
  user_id: number;
  parent_id?: number;
  content: string;
  is_ai_generated: boolean;
  created_at: string;
  username?: string;
  avatar?: string;
  replies?: Comment[];
}

export interface AISolution {
  id: number;
  painpoint_id: number;
  content: string;
  model_name?: string;
  created_at: string;
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
  };
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
}

export interface CreatePainPointRequest {
  title: string;
  description: string;
  industry_id: number;
}

export interface CreateCommentRequest {
  content: string;
  parent_id?: number;
}
