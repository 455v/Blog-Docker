import { useState, type FormEvent } from 'react';
import { ArrowLeft, CheckCircle2, Clock, MessageSquare, Send } from 'lucide-react';
import type { Article, Comment, CommentInput, ValidationErrors } from '../types/blog';
import { formatShortDate, validateCommentInput } from '../utils/blogLogic';
import { AUTHOR_PROFILE } from '../data/seedData';
import { MarkdownArticleBody } from './MarkdownArticleBody';
import { ResilientImage } from './ResilientImage';

interface ArticleDetailProps {
  article: Article;
  approvedComments: Comment[];
  onBack: () => void;
  onSubmitComment: (input: CommentInput) => void;
}

export function ArticleDetail({
  article,
  approvedComments,
  onBack,
  onSubmitComment,
}: ArticleDetailProps) {
  const [authorName, setAuthorName] = useState('');
  const [authorEmail, setAuthorEmail] = useState('');
  const [body, setBody] = useState('');
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [submittedPendingNotice, setSubmittedPendingNotice] = useState<string | null>(
    null,
  );

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const input: CommentInput = {
      articleId: article.id,
      authorName,
      authorEmail,
      body,
    };
    const nextErrors = validateCommentInput(input);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setSubmittedPendingNotice(null);
      return;
    }

    onSubmitComment(input);
    setErrors({});
    setSubmittedPendingNotice(authorName.trim());
    setAuthorName('');
    setAuthorEmail('');
    setBody('');
  };

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-12">
      <div>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-sky-700 dark:hover:text-sky-400 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Volver a los artículos</span>
        </button>
      </div>

      <article className="space-y-8">
        <header className="space-y-5">
          {/* Unboxed metadata line */}
          <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            <span className="font-medium text-sky-700 dark:text-sky-400">
              {article.category}
            </span>
            <span aria-hidden="true">·</span>
            <time dateTime={article.createdAt} className="font-mono tabular-nums">
              {formatShortDate(article.createdAt)}
            </time>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {article.readTimeMinutes} min de lectura
            </span>
            <span aria-hidden="true">·</span>
            <span>Por {article.authorName}</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-display font-bold tracking-tight leading-[1.15] text-slate-900 dark:text-slate-50 text-balance">
            {article.title}
          </h1>

          <p className="text-lg leading-relaxed text-slate-600 dark:text-slate-300">
            {article.excerpt}
          </p>

          <div className="flex items-center gap-3 pt-1">
            <div className="w-10 h-10 rounded-full overflow-hidden border border-slate-200 dark:border-slate-800 shrink-0">
              <ResilientImage
                src={AUTHOR_PROFILE.avatar}
                alt={article.authorName}
                className="w-full h-full object-cover"
                fallbackTitle={article.authorName}
              />
            </div>
            <div className="text-sm">
              <p className="font-medium text-slate-900 dark:text-slate-100">
                {article.authorName}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {AUTHOR_PROFILE.role}
              </p>
            </div>
          </div>
        </header>

        <div className="aspect-[16/9] rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900">
          <ResilientImage
            src={article.coverImage}
            alt={article.title}
            className="w-full h-full object-cover"
            fallbackTitle={article.title}
          />
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-10">
          <MarkdownArticleBody content={article.content} />

          {article.tags.length > 0 ? (
            <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-2">
              <span className="font-medium text-slate-700 dark:text-slate-300">
                Etiquetas:
              </span>
              {article.tags.map((tag, index) => (
                <span key={tag} className="inline-flex items-center gap-2 font-mono">
                  <span>{tag}</span>
                  {index < article.tags.length - 1 ? (
                    <span aria-hidden="true">·</span>
                  ) : null}
                </span>
              ))}
            </div>
          ) : null}
        </div>
      </article>

      {/* Public Comments & Moderation Submission Section */}
      <section
        aria-labelledby="comments-heading"
        className="space-y-8 pt-4 border-t border-slate-200 dark:border-slate-800"
      >
        <div className="flex items-center justify-between gap-4">
          <div className="space-y-1">
            <h2
              id="comments-heading"
              className="text-2xl font-display font-bold text-slate-900 dark:text-slate-50 flex items-center gap-2.5"
            >
              <MessageSquare className="w-5 h-5 text-sky-700 dark:text-sky-400" aria-hidden="true" />
              <span>
                Comentarios ({approvedComments.length})
              </span>
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Las opiniones nuevas quedan en cola hasta ser aprobadas desde el panel de moderación.
            </p>
          </div>
        </div>

        {/* Approved Comments List */}
        {approvedComments.length === 0 ? (
          <div className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl p-6 text-sm text-slate-600 dark:text-slate-400">
            Todavía no hay comentarios aprobados en este artículo. Sé el primero en compartir tu experiencia.
          </div>
        ) : (
          <ul className="space-y-4">
            {approvedComments.map((comment) => (
              <li
                key={comment.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {comment.authorName}
                  </span>
                  <time dateTime={comment.createdAt} className="font-mono tabular-nums">
                    {formatShortDate(comment.createdAt)}
                  </time>
                </div>
                <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {comment.body}
                </p>
                {comment.moderatorNote ? (
                  <p className="pt-2 border-t border-slate-100 dark:border-slate-800 text-xs text-sky-700 dark:text-sky-400">
                    Nota del autor: {comment.moderatorNote}
                  </p>
                ) : null}
              </li>
            ))}
          </ul>
        )}

        {/* Comment Form */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-5"
        >
          <div className="space-y-1">
            <h3 className="text-lg font-display font-bold text-slate-900 dark:text-slate-50">
              Dejar un comentario
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Tu correo solo lo verá el administrador y nunca se mostrará en la web pública.
            </p>
          </div>

          {submittedPendingNotice ? (
            <div
              role="status"
              className="flex items-start gap-3 p-4 rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50 dark:bg-amber-950/30 text-sm text-amber-900 dark:text-amber-200"
            >
              <Clock className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
              <div>
                <p className="font-medium">
                  Gracias, {submittedPendingNotice}. Tu comentario está pendiente de revisión.
                </p>
                <p className="text-xs mt-0.5 opacity-90">
                  Aparecerá publicado en este artículo en cuanto el administrador lo apruebe desde el panel de moderación.
                </p>
              </div>
            </div>
          ) : null}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="comment-name"
                className="block text-sm font-medium text-slate-700 dark:text-slate-300"
              >
                Nombre
              </label>
              <input
                id="comment-name"
                type="text"
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="Ej. Carlos Ruiz"
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-sky-600"
              />
              {errors.authorName ? (
                <p className="text-xs text-red-600 dark:text-red-400">
                  {errors.authorName}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="comment-email"
                className="block text-sm font-medium text-slate-700 dark:text-slate-300"
              >
                Correo electrónico
              </label>
              <input
                id="comment-email"
                type="email"
                value={authorEmail}
                onChange={(e) => setAuthorEmail(e.target.value)}
                placeholder="carlos@ejemplo.dev"
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-sky-600"
              />
              {errors.authorEmail ? (
                <p className="text-xs text-red-600 dark:text-red-400">
                  {errors.authorEmail}
                </p>
              ) : null}
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="comment-body"
              className="block text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              Comentario o consulta técnica
            </label>
            <textarea
              id="comment-body"
              rows={4}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Comparte tus dudas, resultados de benchmark o mejoras sobre este enfoque..."
              className="w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-sky-600"
            />
            {errors.body ? (
              <p className="text-xs text-red-600 dark:text-red-400">
                {errors.body}
              </p>
            ) : null}
          </div>

          <div className="flex items-center justify-between gap-4">
            <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <CheckCircle2 className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" aria-hidden="true" />
              <span>Moderación previa activada</span>
            </span>

            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-sky-700 hover:bg-sky-800 dark:bg-sky-600 dark:hover:bg-sky-500 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Send className="w-4 h-4" />
              <span>Enviar comentario</span>
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}
