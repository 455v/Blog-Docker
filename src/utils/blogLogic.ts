import type {
  AdminStats,
  Article,
  ArticleCategory,
  ArticleInput,
  ArticleStatus,
  Comment,
  CommentInput,
  CommentStatus,
  ValidationErrors,
} from '../types/blog';

export const ARTICLE_CATEGORIES: ArticleCategory[] = [
  'Dockerfiles',
  'Compose',
  'Redes y Volúmenes',
  'Seguridad',
  'Producción',
];

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export function estimateReadTime(content: string): number {
  const words = content
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 180));
}

export function formatShortDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return new Intl.DateTimeFormat('es-ES', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function validateArticleInput(input: ArticleInput): ValidationErrors {
  const errors: ValidationErrors = {};
  const title = input.title.trim();
  const excerpt = input.excerpt.trim();
  const content = input.content.trim();

  if (title.length < 6) {
    errors.title = 'El título debe tener al menos 6 caracteres.';
  } else if (title.length > 140) {
    errors.title = 'El título no puede superar los 140 caracteres.';
  }

  if (excerpt.length < 20) {
    errors.excerpt = 'El resumen debe tener al menos 20 caracteres.';
  } else if (excerpt.length > 320) {
    errors.excerpt = 'El resumen no puede superar los 320 caracteres.';
  }

  if (content.length < 40) {
    errors.content = 'El cuerpo del artículo debe tener al menos 40 caracteres.';
  }

  if (!ARTICLE_CATEGORIES.includes(input.category)) {
    errors.category = 'Selecciona una categoría válida.';
  }

  return errors;
}

export function validateCommentInput(input: CommentInput): ValidationErrors {
  const errors: ValidationErrors = {};
  const authorName = input.authorName.trim();
  const authorEmail = input.authorEmail.trim();
  const body = input.body.trim();

  if (authorName.length < 2) {
    errors.authorName = 'Indica tu nombre (mínimo 2 caracteres).';
  } else if (authorName.length > 60) {
    errors.authorName = 'El nombre no puede superar los 60 caracteres.';
  }

  if (!authorEmail) {
    errors.authorEmail = 'El correo electrónico es obligatorio para evitar spam.';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(authorEmail)) {
    errors.authorEmail = 'Introduce un correo electrónico válido.';
  }

  if (body.length < 8) {
    errors.body = 'El comentario debe tener al menos 8 caracteres.';
  } else if (body.length > 1200) {
    errors.body = 'El comentario no puede superar los 1200 caracteres.';
  }

  return errors;
}

export interface ArticleFilterOptions {
  category?: ArticleCategory | 'Todas';
  query?: string;
  status?: ArticleStatus | 'all';
}

export function filterArticles(
  articles: Article[],
  options: ArticleFilterOptions = {},
): Article[] {
  const { category = 'Todas', query = '', status = 'published' } = options;
  const normalizedQuery = query.trim().toLowerCase();

  return [...articles]
    .filter((article) => {
      if (status !== 'all' && article.status !== status) {
        return false;
      }
      if (category !== 'Todas' && article.category !== category) {
        return false;
      }
      if (!normalizedQuery) {
        return true;
      }
      const haystack = [
        article.title,
        article.excerpt,
        article.category,
        ...article.tags,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(normalizedQuery);
    })
    .sort((a, b) => {
      if (a.featured !== b.featured) {
        return a.featured ? -1 : 1;
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
}

export interface CommentFilterOptions {
  status?: CommentStatus | 'all';
  articleId?: string;
  query?: string;
}

export function filterComments(
  comments: Comment[],
  options: CommentFilterOptions = {},
  articlesById?: Map<string, Article>,
): Comment[] {
  const { status = 'all', articleId, query = '' } = options;
  const normalizedQuery = query.trim().toLowerCase();

  return [...comments]
    .filter((comment) => {
      if (status !== 'all' && comment.status !== status) {
        return false;
      }
      if (articleId && comment.articleId !== articleId) {
        return false;
      }
      if (!normalizedQuery) {
        return true;
      }
      const articleTitle = articlesById?.get(comment.articleId)?.title ?? '';
      const haystack = [
        comment.authorName,
        comment.authorEmail,
        comment.body,
        articleTitle,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(normalizedQuery);
    })
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
}

export function computeAdminStats(
  articles: Article[],
  comments: Comment[],
): AdminStats {
  let publishedArticles = 0;
  let draftArticles = 0;
  for (const article of articles) {
    if (article.status === 'published') publishedArticles += 1;
    else draftArticles += 1;
  }

  let pendingComments = 0;
  let approvedComments = 0;
  let rejectedComments = 0;
  for (const comment of comments) {
    if (comment.status === 'pending') pendingComments += 1;
    else if (comment.status === 'approved') approvedComments += 1;
    else rejectedComments += 1;
  }

  return {
    totalArticles: articles.length,
    publishedArticles,
    draftArticles,
    totalComments: comments.length,
    pendingComments,
    approvedComments,
    rejectedComments,
  };
}

export function moderateComment(
  comments: Comment[],
  commentId: string,
  nextStatus: CommentStatus,
  moderatorNote?: string,
): Comment[] {
  return comments.map((comment) => {
    if (comment.id !== commentId) return comment;
    return {
      ...comment,
      status: nextStatus,
      moderatorNote:
        moderatorNote !== undefined ? moderatorNote.trim() : comment.moderatorNote,
    };
  });
}

export function upsertArticle(
  articles: Article[],
  input: ArticleInput,
  nowIso: string = new Date().toISOString(),
): { articles: Article[]; saved: Article } {
  const existing = input.id
    ? articles.find((item) => item.id === input.id)
    : undefined;

  const cleanTags = input.tags
    .map((t) => t.trim())
    .filter(Boolean)
    .slice(0, 6);

  const saved: Article = {
    id: existing?.id ?? `art-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    slug: slugify(input.title) || `articulo-${Date.now()}`,
    title: input.title.trim(),
    excerpt: input.excerpt.trim(),
    content: input.content.trim(),
    category: input.category,
    tags: cleanTags,
    status: input.status,
    featured: input.featured,
    coverImage: input.coverImage,
    readTimeMinutes: estimateReadTime(input.content),
    authorName: input.authorName?.trim() || existing?.authorName || 'Víctor M.',
    createdAt: existing?.createdAt ?? nowIso,
    updatedAt: nowIso,
  };

  let nextList = existing
    ? articles.map((item) => (item.id === saved.id ? saved : item))
    : [saved, ...articles];

  if (saved.featured && saved.status === 'published') {
    nextList = nextList.map((item) =>
      item.id === saved.id ? item : { ...item, featured: false },
    );
  }

  return { articles: nextList, saved };
}

export function deleteArticleWithComments(
  articles: Article[],
  comments: Comment[],
  articleId: string,
): { articles: Article[]; comments: Comment[] } {
  return {
    articles: articles.filter((article) => article.id !== articleId),
    comments: comments.filter((comment) => comment.articleId !== articleId),
  };
}
