export interface User {
  id: number;
  username: string;
  email: string;
  avatar?: string;
  bio?: string;
  created_at: Date;
  updated_at: Date;
}

export interface PainPoint {
  id: number;
  title: string;
  description: string;
  industry_id: number;
  user_id: number;
  status: 'pending' | 'approved' | 'resolved';
  view_count: number;
  created_at: Date;
  updated_at: Date;
  industry?: Industry;
  user?: User;
  like_count?: number;
  comment_count?: number;
  is_liked?: boolean;
  is_favorited?: boolean;
}

export interface Industry {
  id: number;
  name: string;
  description?: string;
  sort_order: number;
}

export interface Comment {
  id: number;
  painpoint_id: number;
  user_id: number;
  parent_id?: number;
  content: string;
  is_ai_generated: boolean;
  created_at: Date;
  user?: User;
  replies?: Comment[];
}

export interface AISolution {
  id: number;
  painpoint_id: number;
  content: string;
  model_name?: string;
  created_at: Date;
}

export interface JwtPayload {
  userId: number;
  username: string;
}
