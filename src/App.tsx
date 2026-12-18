import { useEffect, useMemo, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import type {
  Article,
  ArticleCategory,
  ArticleInput,
  Comment,
  CommentInput,
  CommentStatus,
} from './types/blog';
import {
  deleteArticleWithComments,
  filterArticles,
  moderateComment,
  upsertArticle,
} from './utils/blogLogic';
import {
  loadAdminSession,
  loadArticles,
  loadComments,
  loadTheme,
  saveAdminSession,
  saveArticles,
  saveComments,
  saveTheme,
} from './utils/storage';
import { TopNav } from './components/TopNav';
import { BlogHome } from './components/BlogHome';
import { ArticleDetail } from './components/ArticleDetail';
import { AdminPanel } from './components/AdminPanel';

export default function App() {
  const [articles, setArticles] = useState<Article[]>(() => loadArticles());
  const [comments, setComments] = useState<Comment[]>(() => loadComments());
  const [isAdminAuth, setIsAdminAuth] = useState<boolean>(() =>
    loadAdminSession(),
  );
  const [theme, setTheme] = useState<'light' | 'dark'>(() => loadTheme());

  const [view, setView] = useState<'home' | 'article' | 'admin'>('home');
  const [selectedArticleId, setSelectedArticleId] = useState<string | null>(
    null,
  );
  const [selectedCategory, setSelectedCategory] = useState<
    ArticleCategory | 'Todas'
  >('Todas');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveTheme(theme);
  }, [theme]);

  useEffect(() => {
    saveArticles(articles);
  }, [articles]);

  useEffect(() => {
    saveComments(comments);
  }, [comments]);

  const publishedArticles = useMemo(
    () => filterArticles(articles, { status: 'published' }),
    [articles],
  );

  const visibleArticles = useMemo(
    () =>
      filterArticles(articles, {
        status: 'published',
        category: selectedCategory,
        query: searchQuery,
      }),
    [articles, selectedCategory, searchQuery],
  );

  const activeArticle = useMemo(() => {
    if (!selectedArticleId) return null;
    return articles.find((a) => a.id === selectedArticleId) ?? null;
  }, [articles, selectedArticleId]);

  const activeApprovedComments = useMemo(() => {
    if (!activeArticle) return [];
    return comments
      .filter(
        (c) => c.articleId === activeArticle.id && c.status === 'approved',
      )
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );
  }, [comments, activeArticle]);

  const handleNavigateHome = (sectionId?: string) => {
    setView('home');
    setSelectedArticleId(null);
    if (sectionId) {
      window.setTimeout(() => {
        document
          .getElementById(sectionId)
          ?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleOpenArticle = (articleId: string) => {
    setSelectedArticleId(articleId);
    setView('article');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmitComment = (input: CommentInput) => {
    const newComment: Comment = {
      id: `com-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      articleId: input.articleId,
      authorName: input.authorName.trim(),
      authorEmail: input.authorEmail.trim(),
      body: input.body.trim(),
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    setComments((prev) => [newComment, ...prev]);
  };

  const handleSaveArticle = (input: ArticleInput) => {
    setArticles((prev) => upsertArticle(prev, input).articles);
  };

  const handleToggleArticleStatus = (articleId: string) => {
    setArticles((prev) =>
      prev.map((a) =>
        a.id === articleId
          ? {
              ...a,
              status: a.status === 'published' ? 'draft' : 'published',
              updatedAt: new Date().toISOString(),
            }
          : a,
      ),
    );
  };

  const handleDeleteArticle = (articleId: string) => {
    const next = deleteArticleWithComments(articles, comments, articleId);
    setArticles(next.articles);
    setComments(next.comments);
    if (selectedArticleId === articleId) {
      setSelectedArticleId(null);
      setView('admin');
    }
  };

  const handleModerateComment = (
    commentId: string,
    status: CommentStatus,
    note?: string,
  ) => {
    setComments((prev) => moderateComment(prev, commentId, status, note));
  };

  const handleDeleteComment = (commentId: string) => {
    setComments((prev) => prev.filter((c) => c.id !== commentId));
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <TopNav
        currentView={view}
        onNavigateHome={handleNavigateHome}
        onNavigateAdmin={() => {
          setView('admin');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      <div className="flex-1">
        {view === 'home' ? (
          <BlogHome
            articles={visibleArticles}
            allPublishedCount={publishedArticles.length}
            comments={comments}
            selectedCategory={selectedCategory}
            searchQuery={searchQuery}
            onSelectCategory={setSelectedCategory}
            onSearchChange={setSearchQuery}
            onOpenArticle={handleOpenArticle}
          />
        ) : view === 'article' && activeArticle ? (
          <ArticleDetail
            article={activeArticle}
            approvedComments={activeApprovedComments}
            onBack={() => handleNavigateHome('articulos')}
            onSubmitComment={handleSubmitComment}
          />
        ) : (
          <AdminPanel
            isAuthenticated={isAdminAuth}
            articles={articles}
            comments={comments}
            onLogin={() => {
              setIsAdminAuth(true);
              saveAdminSession(true);
            }}
            onLogout={() => {
              setIsAdminAuth(false);
              saveAdminSession(false);
            }}
            onSaveArticle={handleSaveArticle}
            onToggleArticleStatus={handleToggleArticleStatus}
            onDeleteArticle={handleDeleteArticle}
            onPreviewArticle={handleOpenArticle}
            onModerateComment={handleModerateComment}
            onDeleteComment={handleDeleteComment}
          />
        )}
      </div>

      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <p>
            Bitácora Docker · Cuaderno personal de Víctor M. sobre contenedores Linux y producción.
          </p>

          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => handleNavigateHome('articulos')}
              className="hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
            >
              Artículos
            </button>
            <button
              type="button"
              onClick={() => setView('admin')}
              className="hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
            >
              Panel de administración
            </button>
            <button
              type="button"
              aria-label={
                theme === 'dark'
                  ? 'Cambiar a tema claro'
                  : 'Cambiar a tema oscuro'
              }
              onClick={() =>
                setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-3.5 h-3.5" />
                  <span>Tema claro</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5" />
                  <span>Tema oscuro</span>
                </>
              )}
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
