export type ArticleCategory =
  | 'Dockerfiles'
  | 'Compose'
  | 'Redes y Volúmenes'
  | 'Seguridad'
  | 'Producción';

export type ArticleStatus = 'published' | 'draft';

export type CommentStatus = 'pending' | 'approved' | 'rejected';

export interface Article {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  category: ArticleCategory;
  tags: string[];
  status: ArticleStatus;
  featured: boolean;
  coverImage: string;
  readTimeMinutes: number;
  authorName: string;
  createdAt: string;
  updatedAt: string;
}

export interface ArticleInput {
  id?: string;
  title: string;
  excerpt: string;
  content: string;
  category: ArticleCategory;
  tags: string[];
  status: ArticleStatus;
  featured: boolean;
  coverImage: string;
  authorName?: string;
}

export interface Comment {
  id: string;
  articleId: string;
  authorName: string;
  authorEmail: string;
  body: string;
  status: CommentStatus;
  moderatorNote?: string;
  createdAt: string;
}

export interface CommentInput {
  articleId: string;
  authorName: string;
  authorEmail: string;
  body: string;
}

export interface ValidationErrors {
  [field: string]: string;
}

export interface AdminStats {
  totalArticles: number;
  publishedArticles: number;
  draftArticles: number;
  totalComments: number;
  pendingComments: number;
  approvedComments: number;
  rejectedComments: number;
}
