import { useState, type FormEvent } from 'react';
import { ArrowLeft, Eye, FileCode2, Save } from 'lucide-react';
import type {
  Article,
  ArticleCategory,
  ArticleInput,
  ArticleStatus,
  ValidationErrors,
} from '../types/blog';
import { ARTICLE_CATEGORIES, validateArticleInput } from '../utils/blogLogic';
import { COVER_PRESETS } from '../data/seedData';
import { MarkdownArticleBody } from './MarkdownArticleBody';

interface ArticleEditorProps {
  initialArticle: Article | null;
  onSave: (input: ArticleInput) => void;
  onCancel: () => void;
}

const DOCKERFILE_SNIPPET = `\n\`\`\`dockerfile\nFROM node:22-alpine AS runtime\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci --omit=dev\nUSER node\nCMD ["node", "server.js"]\n\`\`\`\n`;

export function ArticleEditor({
  initialArticle,
  onSave,
  onCancel,
}: ArticleEditorProps) {
  const [title, setTitle] = useState(initialArticle?.title ?? '');
  const [excerpt, setExcerpt] = useState(initialArticle?.excerpt ?? '');
  const [content, setContent] = useState(initialArticle?.content ?? '');
  const [category, setCategory] = useState<ArticleCategory>(
    initialArticle?.category ?? 'Dockerfiles',
  );
  const [tagsRaw, setTagsRaw] = useState(
    initialArticle?.tags.join(', ') ?? 'docker, produccion',
  );
  const [status, setStatus] = useState<ArticleStatus>(
    initialArticle?.status ?? 'published',
  );
  const [featured, setFeatured] = useState(initialArticle?.featured ?? false);
  const [coverImage, setCoverImage] = useState(
    initialArticle?.coverImage ?? COVER_PRESETS[1].url,
  );
  const [showPreview, setShowPreview] = useState(false);
  const [errors, setErrors] = useState<ValidationErrors>({});

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const input: ArticleInput = {
      id: initialArticle?.id,
      title,
      excerpt,
      content,
      category,
      tags: tagsRaw
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      status,
      featured,
      coverImage,
    };

    const nextErrors = validateArticleInput(input);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    onSave(input);
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Volver al listado</span>
          </button>
          <span className="text-slate-300 dark:text-slate-700">/</span>
          <h2 className="text-lg font-display font-bold text-slate-900 dark:text-slate-50">
            {initialArticle ? 'Editar artículo' : 'Nuevo artículo'}
          </h2>
        </div>

        <button
          type="button"
          onClick={() => setShowPreview((prev) => !prev)}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
        >
          <Eye className="w-3.5 h-3.5" />
          <span>{showPreview ? 'Volver al editor' : 'Vista previa'}</span>
        </button>
      </div>

      {showPreview ? (
        <div className="space-y-6 max-w-3xl">
          <div className="space-y-2">
            <p className="text-xs text-sky-700 dark:text-sky-400 font-medium">
              {category} · {status === 'published' ? 'Publicado' : 'Borrador'}
            </p>
            <h3 className="text-2xl font-display font-bold text-slate-900 dark:text-slate-50">
              {title || 'Sin título'}
            </h3>
            <p className="text-base text-slate-600 dark:text-slate-300">
              {excerpt || 'Sin resumen.'}
            </p>
          </div>
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
            <MarkdownArticleBody
              content={content || 'Escribe contenido en Markdown para previsualizarlo aquí.'}
            />
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2 space-y-1.5">
              <label
                htmlFor="article-title"
                className="block text-sm font-medium text-slate-700 dark:text-slate-300"
              >
                Título del artículo
              </label>
              <input
                id="article-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ej. Redes Bridge vs Overlay en Docker"
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-sky-600"
              />
              {errors.title ? (
                <p className="text-xs text-red-600 dark:text-red-400">
                  {errors.title}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="article-category"
                className="block text-sm font-medium text-slate-700 dark:text-slate-300"
              >
                Categoría
              </label>
              <select
                id="article-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as ArticleCategory)}
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-sky-600"
              >
                {ARTICLE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              {errors.category ? (
                <p className="text-xs text-red-600 dark:text-red-400">
                  {errors.category}
                </p>
              ) : null}
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="article-excerpt"
              className="block text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              Resumen editorial
            </label>
            <textarea
              id="article-excerpt"
              rows={2}
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              placeholder="Resumen breve que aparecerá en la portada y en la cabecera del artículo..."
              className="w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-sky-600"
            />
            {errors.excerpt ? (
              <p className="text-xs text-red-600 dark:text-red-400">
                {errors.excerpt}
              </p>
            ) : null}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="article-tags"
                className="block text-sm font-medium text-slate-700 dark:text-slate-300"
              >
                Etiquetas (separadas por coma)
              </label>
              <input
                id="article-tags"
                type="text"
                value={tagsRaw}
                onChange={(e) => setTagsRaw(e.target.value)}
                placeholder="dockerfile, buildkit, alpine"
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-sky-600"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="article-cover"
                className="block text-sm font-medium text-slate-700 dark:text-slate-300"
              >
                Imagen de portada
              </label>
              <select
                id="article-cover"
                value={coverImage}
                onChange={(e) => setCoverImage(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-sky-600"
              >
                {COVER_PRESETS.map((preset) => (
                  <option key={preset.url} value={preset.url}>
                    {preset.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="article-content"
                className="block text-sm font-medium text-slate-700 dark:text-slate-300"
              >
                Contenido en Markdown (usa ## para secciones y ```dockerfile para código)
              </label>
              <button
                type="button"
                onClick={() => setContent((prev) => prev + DOCKERFILE_SNIPPET)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-700 dark:text-sky-400 hover:underline whitespace-nowrap shrink-0"
              >
                <FileCode2 className="w-3.5 h-3.5" />
                <span>Insertar bloque Dockerfile</span>
              </button>
            </div>
            <textarea
              id="article-content"
              rows={11}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="## Introducción&#10;&#10;Explica aquí la arquitectura de contenedores..."
              className="w-full px-3.5 py-2.5 text-sm font-mono bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-sky-600"
            />
            {errors.content ? (
              <p className="text-xs text-red-600 dark:text-red-400">
                {errors.content}
              </p>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-200 dark:border-slate-800">
            <div className="flex flex-wrap items-center gap-6">
              <div className="flex items-center gap-2">
                <label
                  htmlFor="article-status"
                  className="text-sm font-medium text-slate-700 dark:text-slate-300"
                >
                  Estado:
                </label>
                <select
                  id="article-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as ArticleStatus)}
                  className="px-3 py-1.5 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100"
                >
                  <option value="published">Publicado</option>
                  <option value="draft">Borrador</option>
                </select>
              </div>

              <label className="inline-flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={featured}
                  onChange={(e) => setFeatured(e.target.checked)}
                  className="rounded border-slate-300 text-sky-700 focus:ring-sky-600"
                />
                <span>Destacar en portada</span>
              </label>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onCancel}
                className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2 text-sm font-medium text-white bg-sky-700 hover:bg-sky-800 dark:bg-sky-600 dark:hover:bg-sky-500 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <Save className="w-4 h-4" />
                <span>Guardar artículo</span>
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
