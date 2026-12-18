import { Search, ArrowRight, MessageSquare } from 'lucide-react';
import type { Article, ArticleCategory, Comment } from '../types/blog';
import { ARTICLE_CATEGORIES, formatShortDate } from '../utils/blogLogic';
import { AUTHOR_PROFILE } from '../data/seedData';
import { ResilientImage } from './ResilientImage';

interface BlogHomeProps {
  articles: Article[];
  allPublishedCount: number;
  comments: Comment[];
  selectedCategory: ArticleCategory | 'Todas';
  searchQuery: string;
  onSelectCategory: (category: ArticleCategory | 'Todas') => void;
  onSearchChange: (query: string) => void;
  onOpenArticle: (articleId: string) => void;
}

export function BlogHome({
  articles,
  allPublishedCount,
  comments,
  selectedCategory,
  searchQuery,
  onSelectCategory,
  onSearchChange,
  onOpenArticle,
}: BlogHomeProps) {
  const featuredArticle =
    articles.find((a) => a.featured) ?? articles[0] ?? null;

  const approvedCommentsCount = comments.filter(
    (c) => c.status === 'approved',
  ).length;

  const approvedCountByArticle = new Map<string, number>();
  for (const comment of comments) {
    if (comment.status === 'approved') {
      approvedCountByArticle.set(
        comment.articleId,
        (approvedCountByArticle.get(comment.articleId) ?? 0) + 1,
      );
    }
  }

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-16">
      {/* Editorial Hero Split */}
      <section aria-labelledby="hero-title" className="space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-10">
            <div className="space-y-5">
              <p className="text-xs font-medium tracking-wide text-sky-700 dark:text-sky-400">
                Cuaderno técnico personal · Contenedores y Linux
              </p>
              <h1
                id="hero-title"
                className="text-3xl sm:text-4xl lg:text-[2.75rem] font-display font-bold tracking-tight leading-[1.12] text-slate-900 dark:text-slate-50 text-balance"
              >
                Docker en producción sin capas sobrantes ni sustos al desplegar.
              </h1>
              <p className="text-base leading-relaxed text-slate-600 dark:text-slate-300 max-w-xl">
                Guías prácticas, Dockerfiles auditados y notas de arquitectura sobre redes, almacenamiento y seguridad de contenedores escritos desde el banco de pruebas.
              </p>
            </div>

            <div className="pt-8 flex flex-wrap items-center gap-4">
              {featuredArticle ? (
                <button
                  type="button"
                  onClick={() => onOpenArticle(featuredArticle.id)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-sky-700 hover:bg-sky-800 dark:bg-sky-600 dark:hover:bg-sky-500 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
                >
                  <span>Leer artículo destacado</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : null}
              <a
                href="#articulos"
                className="px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 hover:text-sky-700 dark:hover:text-sky-400 transition-colors whitespace-nowrap shrink-0"
              >
                Explorar publicaciones
              </a>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full min-h-[280px] sm:min-h-[340px] rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 relative">
              <ResilientImage
                src={AUTHOR_PROFILE.heroImage}
                alt="Estación de trabajo Linux con diagramas de arquitectura de contenedores"
                className="w-full h-full lg:h-full object-cover"
                fallbackTitle="Estación de pruebas Docker"
              />
              {featuredArticle ? (
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/95 via-slate-950/80 to-slate-950/10 pt-16 p-6 text-white">
                  <div className="flex items-center gap-2 text-xs text-slate-200 mb-1.5">
                    <span>Destacado</span>
                    <span aria-hidden="true">·</span>
                    <span>{featuredArticle.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {featuredArticle.readTimeMinutes} min
                    </span>
                  </div>
                  <p className="text-base sm:text-lg font-display font-semibold leading-snug line-clamp-2">
                    {featuredArticle.title}
                  </p>
                </div>
              ) : null}
            </div>
          </div>
        </div>

        {/* Full-width 4-column summary strip below hero split */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 border-y border-slate-200 dark:border-slate-800 py-5">
          <div className="px-2">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Artículos publicados
            </p>
            <p className="mt-1 text-2xl font-display font-bold text-slate-900 dark:text-slate-50 font-mono tabular-nums">
              {allPublishedCount}
            </p>
          </div>
          <div className="px-2">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Comentarios aprobados
            </p>
            <p className="mt-1 text-2xl font-display font-bold text-slate-900 dark:text-slate-50 font-mono tabular-nums">
              {approvedCommentsCount}
            </p>
          </div>
          <div className="px-2">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Áreas cubiertas
            </p>
            <p className="mt-1 text-2xl font-display font-bold text-slate-900 dark:text-slate-50 font-mono tabular-nums">
              {ARTICLE_CATEGORIES.length}
            </p>
          </div>
          <div className="px-2">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Autor y editor
            </p>
            <p className="mt-1 text-lg font-display font-semibold text-slate-900 dark:text-slate-50 truncate">
              {AUTHOR_PROFILE.name}
            </p>
          </div>
        </div>
      </section>

      {/* Filter & Articles Section */}
      <section
        id="articulos"
        aria-labelledby="articles-heading"
        className="space-y-8 scroll-mt-24"
      >
        <div
          id="temas"
          className="flex flex-col md:flex-row md:items-end justify-between gap-6 scroll-mt-24"
        >
          <div className="space-y-2">
            <h2
              id="articles-heading"
              className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-slate-900 dark:text-slate-50"
            >
              Artículos y guías técnicas
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Filtra por temática o busca comandos, directivas y patrones concretos.
            </p>
          </div>

          <div className="relative w-full md:w-72 shrink-0">
            <label htmlFor="blog-search" className="sr-only">
              Buscar artículos
            </label>
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="blog-search"
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Buscar por título o etiqueta..."
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-sky-600 dark:focus:border-sky-500"
            />
          </div>
        </div>

        {/* Interactive Category Tabs */}
        <div
          role="tablist"
          aria-label="Filtrar artículos por categoría"
          className="flex items-center gap-1.5 p-1.5 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl w-fit max-w-full overflow-x-auto"
        >
          {(['Todas', ...ARTICLE_CATEGORIES] as const).map((cat) => {
            const isActive = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onSelectCategory(cat)}
                className={`px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Articles Grid */}
        {articles.length === 0 ? (
          <div className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-2xl p-10 text-center space-y-4">
            <p className="text-base font-medium text-slate-900 dark:text-slate-100">
              No hay artículos que coincidan con tu búsqueda.
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Prueba con otra categoría o limpia el término de búsqueda para ver todas las publicaciones.
            </p>
            <button
              type="button"
              onClick={() => {
                onSelectCategory('Todas');
                onSearchChange('');
              }}
              className="px-4 py-2 text-sm font-medium text-white bg-sky-700 hover:bg-sky-800 rounded-lg transition-colors"
            >
              Ver todos los artículos
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {articles.map((article) => {
              const commentCount = approvedCountByArticle.get(article.id) ?? 0;
              return (
                <article
                  key={article.id}
                  className="group flex flex-col bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
                >
                  <div className="aspect-[16/9] overflow-hidden bg-slate-100 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-800">
                    <ResilientImage
                      src={article.coverImage}
                      alt={article.title}
                      className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
                      fallbackTitle={article.title}
                    />
                  </div>
                  <div className="p-6 flex-1 flex flex-col justify-between space-y-5">
                    <div className="space-y-3">
                      {/* Zero-pill unboxed metadata */}
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-medium text-sky-700 dark:text-sky-400">
                          {article.category}
                        </span>
                        <span aria-hidden="true">·</span>
                        <time
                          dateTime={article.createdAt}
                          className="font-mono tabular-nums"
                        >
                          {formatShortDate(article.createdAt)}
                        </time>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          {article.readTimeMinutes} min de lectura
                        </span>
                      </div>

                      <h3 className="text-xl font-display font-bold tracking-tight text-slate-900 dark:text-slate-50 leading-snug text-balance">
                        <button
                          type="button"
                          onClick={() => onOpenArticle(article.id)}
                          className="text-left hover:text-sky-700 dark:hover:text-sky-400 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 rounded"
                        >
                          {article.title}
                        </button>
                      </h3>

                      <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300 line-clamp-3">
                        {article.excerpt}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-4">
                      <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                        <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>
                          {commentCount}{' '}
                          {commentCount === 1 ? 'comentario' : 'comentarios'}
                        </span>
                      </span>

                      <button
                        type="button"
                        onClick={() => onOpenArticle(article.id)}
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-sky-700 dark:text-sky-400 hover:text-sky-900 dark:hover:text-sky-300 transition-colors whitespace-nowrap shrink-0"
                      >
                        <span>Leer artículo</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Sobre el autor */}
      <section
        id="sobre-mi"
        aria-labelledby="about-heading"
        className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-2xl p-6 sm:p-10 scroll-mt-24"
      >
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
          <div className="w-20 h-20 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 shrink-0">
            <ResilientImage
              src={AUTHOR_PROFILE.avatar}
              alt={`Retrato de ${AUTHOR_PROFILE.name}`}
              className="w-full h-full object-cover"
              fallbackTitle={AUTHOR_PROFILE.name}
            />
          </div>
          <div className="space-y-2">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {AUTHOR_PROFILE.role} · {AUTHOR_PROFILE.location}
            </p>
            <h2
              id="about-heading"
              className="text-xl font-display font-bold text-slate-900 dark:text-slate-50"
            >
              Sobre {AUTHOR_PROFILE.name} y este cuaderno
            </h2>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300 max-w-2xl">
              {AUTHOR_PROFILE.bio} Todos los comentarios pasan por revisión manual antes de publicarse para mantener un debate técnico útil y libre de ruido.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
