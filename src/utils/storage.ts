import type { Article, Comment } from '../types/blog';
import { INITIAL_ARTICLES, INITIAL_COMMENTS } from '../data/seedData';

const ARTICLES_KEY = 'bitacora_docker_articles_v1';
const COMMENTS_KEY = 'bitacora_docker_comments_v1';
const THEME_KEY = 'bitacora_docker_theme_v1';
const ADMIN_SESSION_KEY = 'bitacora_docker_admin_v1';

export function loadArticles(): Article[] {
  try {
    const raw = window.localStorage.getItem(ARTICLES_KEY);
    if (!raw) return INITIAL_ARTICLES;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_ARTICLES;
  } catch {
    return INITIAL_ARTICLES;
  }
}

export function saveArticles(articles: Article[]): void {
  try {
    window.localStorage.setItem(ARTICLES_KEY, JSON.stringify(articles));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadComments(): Comment[] {
  try {
    const raw = window.localStorage.getItem(COMMENTS_KEY);
    if (!raw) return INITIAL_COMMENTS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : INITIAL_COMMENTS;
  } catch {
    return INITIAL_COMMENTS;
  }
}

export function saveComments(comments: Comment[]): void {
  try {
    window.localStorage.setItem(COMMENTS_KEY, JSON.stringify(comments));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadTheme(): 'light' | 'dark' {
  try {
    const saved = window.localStorage.getItem(THEME_KEY);
    return saved === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

export function saveTheme(theme: 'light' | 'dark'): void {
  try {
    window.localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Ignore storage errors
  }
}

export function loadAdminSession(): boolean {
  try {
    return window.localStorage.getItem(ADMIN_SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

export function saveAdminSession(isAuthenticated: boolean): void {
  try {
    if (isAuthenticated) {
      window.localStorage.setItem(ADMIN_SESSION_KEY, '1');
    } else {
      window.localStorage.removeItem(ADMIN_SESSION_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}
