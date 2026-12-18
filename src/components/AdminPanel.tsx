import { useMemo, useState, type FormEvent } from 'react';
import {
  Check,
  Clock,
  Eye,
  FileText,
  Lock,
  LogOut,
  Pencil,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import type {
  Article,
  ArticleInput,
  ArticleStatus,
  Comment,
  CommentStatus,
} from '../types/blog';
import {
  computeAdminStats,
  filterArticles,
  filterComments,
  formatShortDate,
} from '../utils/blogLogic';
import { ArticleEditor } from './ArticleEditor';

const ADMIN_PASSPHRASE = 'docker-admin';

interface AdminPanelProps {
  isAuthenticated: boolean;
  articles: Article[];
  comments: Comment[];
  onLogin: () => void;
  onLogout: () => void;
  onSaveArticle: (input: ArticleInput) => void;
  onToggleArticleStatus: (articleId: string) => void;
  onDeleteArticle: (articleId: string) => void;
  onPreviewArticle: (articleId: string) => void;
  onModerateComment: (
    commentId: string,
    status: CommentStatus,
    note?: string,
  ) => void;
  onDeleteComment: (commentId: string) => void;
}

export function AdminPanel({
  isAuthenticated,
  articles,
  comments,
  onLogin,
  onLogout,
  onSaveArticle,
  onToggleArticleStatus,
  onDeleteArticle,
  onPreviewArticle,
  onModerateComment,
  onDeleteComment,
}: AdminPanelProps) {
  const [passphrase, setPassphrase] = useState('');
  const [loginError, setLoginError] = useState('');

  const [activeTab, setActiveTab] = useState<'moderation' | 'articles'>(
    'moderation',
  );

  // Moderation state
  const [commentFilter, setCommentFilter] = useState<CommentStatus | 'all'>(
    'pending',
  );
  const [commentQuery, setCommentQuery] = useState('');
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [confirmDeleteCommentId, setConfirmDeleteCommentId] = useState<
    string | null
  >(null);

  // Article manager state
  const [articleStatusFilter, setArticleStatusFilter] = useState<
    ArticleStatus | 'all'
  >('all');
  const [articleQuery, setArticleQuery] = useState('');
  const [editingArticle, setEditingArticle] = useState<
    Article | 'new' | null
  >(null);
  const [confirmDeleteArticleId, setConfirmDeleteArticleId] = useState<
    string | null
  >(null);

  const stats = useMemo(
    () => computeAdminStats(articles, comments),
    [articles, comments],
  );

  const articlesById = useMemo(() => {
    const map = new Map<string, Article>();
    for (const art of articles) {
      map.set(art.id, art);
    }
    return map;
  }, [articles]);

  const filteredComments = useMemo(
    () =>
      filterComments(
        comments,
        { status: commentFilter, query: commentQuery },
        articlesById,
      ),
    [comments, commentFilter, commentQuery, articlesById],
  );

  const filteredArticles = useMemo(
    () =>
      filterArticles(articles, {
        status: articleStatusFilter,
        query: articleQuery,
      }),
    [articles, articleStatusFilter, articleQuery],
  );

  const commentCountsByArticle = useMemo(() => {
    const counts = new Map<string, { approved: number; pending: number }>();
    for (const c of comments) {
      const entry = counts.get(c.articleId) ?? { approved: 0, pending: 0 };
      if (c.status === 'approved') entry.approved += 1;
      if (c.status === 'pending') entry.pending += 1;
      counts.set(c.articleId, entry);
    }
    return counts;
  }, [comments]);

  const handleLoginSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (passphrase.trim() === ADMIN_PASSPHRASE) {
      setLoginError('');
      setPassphrase('');
      onLogin();
    } else {
      setLoginError(
        'Clave incorrecta. Usa la clave de prueba "docker-admin" o el acceso rápido.',
      );
    }
  };

  if (!isAuthenticated) {
    return (
      <main className="max-w-lg mx-auto px-4 sm:px-6 py-16">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-sky-700 dark:text-sky-400">
              <Lock className="w-5 h-5" aria-hidden="true" />
            </div>
            <h1 className="text-2xl font-display font-bold text-slate-900 dark:text-slate-50">
              Acceso al panel de administración
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Gestiona borradores, publica nuevos artículos sobre Docker y modera las opiniones de los lectores antes de que se hagan públicas.
            </p>
          </div>

          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="admin-passphrase"
                className="block text-sm font-medium text-slate-700 dark:text-slate-300"
              >
                Clave de administrador
              </label>
              <input
                id="admin-passphrase"
                type="password"
                value={passphrase}
                onChange={(e) => setPassphrase(e.target.value)}
                placeholder="Introduce docker-admin"
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-sky-600"
              />
              {loginError ? (
                <p className="text-xs text-red-600 dark:text-red-400">
                  {loginError}
                </p>
              ) : null}
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="submit"
                className="flex-1 px-4 py-2.5 text-sm font-medium text-white bg-sky-700 hover:bg-sky-800 dark:bg-sky-600 dark:hover:bg-sky-500 rounded-lg transition-colors whitespace-nowrap"
              >
                Entrar al panel
              </button>
              <button
                type="button"
                onClick={() => {
                  setLoginError('');
                  onLogin();
                }}
                className="px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors whitespace-nowrap"
              >
                Acceso rápido demo
              </button>
            </div>
          </form>

          <p className="text-xs text-slate-500 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800 pt-4">
            Entorno local: los cambios en artículos y moderación se guardan automáticamente en este navegador. Clave: <code className="font-mono">docker-admin</code>.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
      {/* Top Admin Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
        <div className="space-y-1">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Bitácora Docker / Panel de administración
          </p>
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-slate-900 dark:text-slate-50">
            Gestión editorial y moderación
          </h1>
        </div>

        <button
          type="button"
          onClick={onLogout}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 w-fit"
        >
          <LogOut className="w-4 h-4" />
          <span>Cerrar sesión</span>
        </button>
      </div>

      {/* Summary KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Pendientes de moderar
          </p>
          <p className="mt-1 text-2xl font-display font-bold font-mono tabular-nums text-amber-600 dark:text-amber-400">
            {stats.pendingComments}
          </p>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Comentarios aprobados
          </p>
          <p className="mt-1 text-2xl font-display font-bold font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
            {stats.approvedComments}
          </p>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Artículos publicados
          </p>
          <p className="mt-1 text-2xl font-display font-bold font-mono tabular-nums text-slate-900 dark:text-slate-50">
            {stats.publishedArticles}
          </p>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Borradores guardados
          </p>
          <p className="mt-1 text-2xl font-display font-bold font-mono tabular-nums text-slate-900 dark:text-slate-50">
            {stats.draftArticles}
          </p>
        </div>
      </div>

      {/* Primary Workspace Tabs */}
      <div
        role="tablist"
        aria-label="Secciones del panel de administración"
        className="flex items-center gap-1.5 p-1.5 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl w-fit"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'moderation'}
          onClick={() => {
            setActiveTab('moderation');
            setEditingArticle(null);
          }}
          className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
            activeTab === 'moderation'
              ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          <span>Moderación de comentarios ({stats.pendingComments})</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'articles'}
          onClick={() => setActiveTab('articles')}
          className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
            activeTab === 'articles'
              ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Gestor de artículos ({stats.totalArticles})</span>
        </button>
      </div>

      {/* TAB 1: MODERATION PANEL */}
      {activeTab === 'moderation' ? (
        <section aria-label="Cola de moderación de comentarios" className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div
              role="tablist"
              aria-label="Filtrar comentarios por estado"
              className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg w-fit"
            >
              {(
                [
                  { id: 'pending', label: `Pendientes (${stats.pendingComments})` },
                  { id: 'approved', label: `Aprobados (${stats.approvedComments})` },
                  { id: 'rejected', label: `Rechazados (${stats.rejectedComments})` },
                  { id: 'all', label: `Todos (${stats.totalComments})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={commentFilter === tab.id}
                  onClick={() => setCommentFilter(tab.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 font-mono tabular-nums ${
                    commentFilter === tab.id
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="relative w-full md:w-72">
              <label htmlFor="admin-comment-search" className="sr-only">
                Buscar comentarios
              </label>
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="admin-comment-search"
                type="search"
                value={commentQuery}
                onChange={(e) => setCommentQuery(e.target.value)}
                placeholder="Buscar por lector, correo o texto..."
                className="w-full pl-9 pr-3.5 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-sky-600"
              />
            </div>
          </div>

          {filteredComments.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-10 text-center space-y-2">
              <p className="text-base font-medium text-slate-900 dark:text-slate-100">
                No hay comentarios en esta vista.
              </p>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Cambia el filtro de estado o revisa otro artículo para moderar nuevas opiniones.
              </p>
            </div>
          ) : (
            <ul className="space-y-4">
              {filteredComments.map((comment) => {
                const targetArticle = articlesById.get(comment.articleId);
                const noteValue =
                  noteDrafts[comment.id] ?? comment.moderatorNote ?? '';
                const isConfirmingDelete = confirmDeleteCommentId === comment.id;

                return (
                  <li
                    key={comment.id}
                    className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2 text-sm">
                          <span className="font-semibold text-slate-900 dark:text-slate-100">
                            {comment.authorName}
                          </span>
                          <span className="text-slate-400" aria-hidden="true">
                            ·
                          </span>
                          <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                            {comment.authorEmail}
                          </span>
                          <span className="text-slate-400" aria-hidden="true">
                            ·
                          </span>
                          <time
                            dateTime={comment.createdAt}
                            className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400"
                          >
                            {formatShortDate(comment.createdAt)}
                          </time>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          En artículo:{' '}
                          <span className="font-medium text-slate-700 dark:text-slate-200">
                            {targetArticle?.title ?? 'Artículo eliminado'}
                          </span>
                        </p>
                      </div>

                      {/* Explicit text + icon status label (never hue-only) */}
                      <div className="inline-flex items-center gap-1.5 text-xs font-medium shrink-0">
                        {comment.status === 'approved' ? (
                          <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
                            <Check className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Aprobado</span>
                          </span>
                        ) : comment.status === 'rejected' ? (
                          <span className="inline-flex items-center gap-1 text-red-700 dark:text-red-400">
                            <X className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Rechazado</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-400">
                            <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Pendiente</span>
                          </span>
                        )}
                      </div>
                    </div>

                    <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200 pt-1">
                      {comment.body}
                    </p>

                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                      <div className="flex-1 max-w-md">
                        <label
                          htmlFor={`mod-note-${comment.id}`}
                          className="sr-only"
                        >
                          Nota de moderación para {comment.authorName}
                        </label>
                        <input
                          id={`mod-note-${comment.id}`}
                          type="text"
                          value={noteValue}
                          onChange={(e) =>
                            setNoteDrafts((prev) => ({
                              ...prev,
                              [comment.id]: e.target.value,
                            }))
                          }
                          placeholder="Nota opcional del moderador (visible si se aprueba)..."
                          className="w-full px-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-sky-600"
                        />
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {comment.status !== 'approved' ? (
                          <button
                            type="button"
                            aria-label={`Aprobar comentario de ${comment.authorName}`}
                            onClick={() =>
                              onModerateComment(comment.id, 'approved', noteValue)
                            }
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors whitespace-nowrap"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Aprobar</span>
                          </button>
                        ) : null}

                        {comment.status !== 'rejected' ? (
                          <button
                            type="button"
                            aria-label={`Rechazar comentario de ${comment.authorName}`}
                            onClick={() =>
                              onModerateComment(comment.id, 'rejected', noteValue)
                            }
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 hover:bg-red-100 dark:hover:bg-red-950/70 rounded-lg transition-colors whitespace-nowrap"
                          >
                            <X className="w-3.5 h-3.5" />
                            <span>Rechazar</span>
                          </button>
                        ) : null}

                        {comment.status !== 'pending' ? (
                          <button
                            type="button"
                            aria-label={`Dejar pendiente comentario de ${comment.authorName}`}
                            onClick={() =>
                              onModerateComment(comment.id, 'pending', noteValue)
                            }
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap"
                          >
                            <Clock className="w-3.5 h-3.5" />
                            <span>Pasar a pendiente</span>
                          </button>
                        ) : null}

                        {isConfirmingDelete ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              aria-label={`Confirmar eliminar comentario de ${comment.authorName}`}
                              onClick={() => {
                                onDeleteComment(comment.id);
                                setConfirmDeleteCommentId(null);
                              }}
                              className="px-3 py-1.5 text-xs font-medium text-white bg-red-700 hover:bg-red-800 rounded-lg whitespace-nowrap"
                            >
                              Confirmar
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteCommentId(null)}
                              className="px-2.5 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg whitespace-nowrap"
                            >
                              Cancelar
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            aria-label={`Eliminar comentario de ${comment.authorName}`}
                            onClick={() => setConfirmDeleteCommentId(comment.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-500 hover:text-red-700 dark:text-slate-400 dark:hover:text-red-400 rounded-lg transition-colors whitespace-nowrap"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Eliminar</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      ) : editingArticle !== null ? (
        <ArticleEditor
          initialArticle={editingArticle === 'new' ? null : editingArticle}
          onSave={(input) => {
            onSaveArticle(input);
            setEditingArticle(null);
          }}
          onCancel={() => setEditingArticle(null)}
        />
      ) : (
        /* TAB 2: ARTICLE MANAGER */
        <section aria-label="Gestor de artículos" className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <div
                role="tablist"
                aria-label="Filtrar artículos por estado"
                className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg"
              >
                {(
                  [
                    { id: 'all', label: `Todos (${stats.totalArticles})` },
                    { id: 'published', label: `Publicados (${stats.publishedArticles})` },
                    { id: 'draft', label: `Borradores (${stats.draftArticles})` },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={articleStatusFilter === tab.id}
                    onClick={() => setArticleStatusFilter(tab.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 font-mono tabular-nums ${
                      articleStatusFilter === tab.id
                        ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="relative w-full sm:w-64">
                <label htmlFor="admin-article-search" className="sr-only">
                  Buscar artículos en gestor
                </label>
                <Search
                  className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="admin-article-search"
                  type="search"
                  value={articleQuery}
                  onChange={(e) => setArticleQuery(e.target.value)}
                  placeholder="Filtrar artículos..."
                  className="w-full pl-9 pr-3.5 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-sky-600"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={() => setEditingArticle('new')}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-sky-700 hover:bg-sky-800 dark:bg-sky-600 dark:hover:bg-sky-500 rounded-lg transition-colors whitespace-nowrap shrink-0 w-fit"
            >
              <Plus className="w-4 h-4" />
              <span>Nuevo artículo</span>
            </button>
          </div>

          {filteredArticles.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-10 text-center space-y-4">
              <p className="text-base font-medium text-slate-900 dark:text-slate-100">
                No hay artículos que coincidan con este filtro.
              </p>
              <button
                type="button"
                onClick={() => setEditingArticle('new')}
                className="px-4 py-2 text-sm font-medium text-white bg-sky-700 hover:bg-sky-800 rounded-lg"
              >
                Crear primer artículo
              </button>
            </div>
          ) : (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-950/60">
                      <th className="py-3 px-4">Artículo</th>
                      <th className="py-3 px-4">Categoría</th>
                      <th className="py-3 px-4">Estado</th>
                      <th className="py-3 px-4 text-right">Comentarios</th>
                      <th className="py-3 px-4 text-right">Fecha</th>
                      <th className="py-3 px-4 text-right">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
                    {filteredArticles.map((article) => {
                      const cCounts = commentCountsByArticle.get(article.id) ?? {
                        approved: 0,
                        pending: 0,
                      };
                      const isConfirmingDelete =
                        confirmDeleteArticleId === article.id;

                      return (
                        <tr
                          key={article.id}
                          className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                        >
                          <td className="py-3.5 px-4 max-w-md">
                            <p className="font-medium text-slate-900 dark:text-slate-100 truncate">
                              {article.title}
                            </p>
                            {article.featured ? (
                              <span className="text-xs text-sky-700 dark:text-sky-400">
                                Destacado en portada
                              </span>
                            ) : null}
                          </td>
                          <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                            {article.category}
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            {article.status === 'published' ? (
                              <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Publicado</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-700 dark:text-amber-400">
                                <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Borrador</span>
                              </span>
                            )}
                          </td>
                          <td className="py-3.5 px-4 text-right font-mono tabular-nums text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap">
                            {cCounts.approved} aprob.
                            {cCounts.pending > 0 ? ` · ${cCounts.pending} pend.` : ''}
                          </td>
                          <td className="py-3.5 px-4 text-right font-mono tabular-nums text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                            {formatShortDate(article.updatedAt)}
                          </td>
                          <td className="py-3.5 px-4 text-right whitespace-nowrap">
                            <div className="inline-flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                aria-label={`Ver artículo ${article.title}`}
                                onClick={() => onPreviewArticle(article.id)}
                                className="p-1.5 text-slate-500 hover:text-sky-700 dark:text-slate-400 dark:hover:text-sky-400 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800"
                              >
                                <Eye className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                aria-label={`Editar artículo ${article.title}`}
                                onClick={() => setEditingArticle(article)}
                                className="p-1.5 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white rounded-md hover:bg-slate-100 dark:hover:bg-slate-800"
                              >
                                <Pencil className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => onToggleArticleStatus(article.id)}
                                className="px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800"
                              >
                                {article.status === 'published'
                                  ? 'Ocultar'
                                  : 'Publicar'}
                              </button>
                              {isConfirmingDelete ? (
                                <div className="inline-flex items-center gap-1">
                                  <button
                                    type="button"
                                    aria-label={`Confirmar eliminar artículo ${article.title}`}
                                    onClick={() => {
                                      onDeleteArticle(article.id);
                                      setConfirmDeleteArticleId(null);
                                    }}
                                    className="px-2.5 py-1 text-xs font-medium text-white bg-red-700 hover:bg-red-800 rounded-md"
                                  >
                                    Sí, borrar
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteArticleId(null)}
                                    className="px-2 py-1 text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md"
                                  >
                                    No
                                  </button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  aria-label={`Eliminar artículo ${article.title}`}
                                  onClick={() =>
                                    setConfirmDeleteArticleId(article.id)
                                  }
                                  className="p-1.5 text-slate-500 hover:text-red-700 dark:text-slate-400 dark:hover:text-red-400 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </section>
      )}
    </main>
  );
}
