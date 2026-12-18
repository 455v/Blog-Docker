import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeAdminStats,
  deleteArticleWithComments,
  estimateReadTime,
  filterArticles,
  filterComments,
  moderateComment,
  slugify,
  upsertArticle,
  validateArticleInput,
  validateCommentInput,
} from './blogLogic';
import type { Article, Comment } from '../types/blog';

const sampleArticles: Article[] = [
  {
    id: 'a1',
    slug: 'builds-multietapa',
    title: 'Builds multietapa en Docker',
    excerpt: 'Cómo reducir imágenes de Node y Go de 900 MB a menos de 25 MB.',
    content: 'Contenido técnico sobre builds multietapa '.repeat(15),
    category: 'Dockerfiles',
    tags: ['multistage', 'alpine'],
    status: 'published',
    featured: true,
    coverImage: '/img1.jpg',
    readTimeMinutes: 4,
    authorName: 'Víctor M.',
    createdAt: '2026-12-10T10:00:00.000Z',
    updatedAt: '2026-12-10T10:00:00.000Z',
  },
  {
    id: 'a2',
    slug: 'redes-compose-aisladas',
    title: 'Redes aisladas con Docker Compose',
    excerpt: 'Separa tráfico público y base de datos con redes internas.',
    content: 'Contenido técnico sobre redes internas en Compose '.repeat(12),
    category: 'Compose',
    tags: ['networking', 'postgres'],
    status: 'draft',
    featured: false,
    coverImage: '/img2.jpg',
    readTimeMinutes: 3,
    authorName: 'Víctor M.',
    createdAt: '2026-12-12T10:00:00.000Z',
    updatedAt: '2026-12-12T10:00:00.000Z',
  },
];

const sampleComments: Comment[] = [
  {
    id: 'c1',
    articleId: 'a1',
    authorName: 'Lucía Fernández',
    authorEmail: 'lucia@ejemplo.es',
    body: 'Me bajó la imagen de 1.1 GB a 42 MB siguiendo este patrón.',
    status: 'approved',
    createdAt: '2026-12-11T12:00:00.000Z',
  },
  {
    id: 'c2',
    articleId: 'a1',
    authorName: 'Marcos Díaz',
    authorEmail: 'marcos@ejemplo.es',
    body: '¿Recomiendas distroless frente a Alpine para Go?',
    status: 'pending',
    createdAt: '2026-12-13T09:00:00.000Z',
  },
  {
    id: 'c3',
    articleId: 'a2',
    authorName: 'Spam Bot',
    authorEmail: 'bot@spam.invalid',
    body: 'Compra seguidores baratos aquí.',
    status: 'rejected',
    moderatorNote: 'Spam automático',
    createdAt: '2026-12-13T10:00:00.000Z',
  },
];

test('slugify normalizes Spanish accents and punctuation', () => {
  assert.equal(
    slugify('Optimización de Imágenes: ¡Adiós al root!'),
    'optimizacion-de-imagenes-adios-al-root',
  );
});

test('estimateReadTime returns at least 1 minute', () => {
  assert.equal(estimateReadTime('Hola mundo'), 1);
  assert.equal(estimateReadTime('palabra '.repeat(360)), 2);
});

test('validateArticleInput rejects missing or too-short fields', () => {
  const errors = validateArticleInput({
    title: 'Corto',
    excerpt: 'Demasiado breve',
    content: 'Poco texto',
    category: 'Dockerfiles',
    tags: [],
    status: 'published',
    featured: false,
    coverImage: '/img.jpg',
  });
  assert.ok(errors.title);
  assert.ok(errors.excerpt);
  assert.ok(errors.content);
});

test('validateCommentInput validates name, email, and body', () => {
  const invalid = validateCommentInput({
    articleId: 'a1',
    authorName: 'A',
    authorEmail: 'correo-invalido',
    body: 'Corto',
  });
  assert.ok(invalid.authorName);
  assert.ok(invalid.authorEmail);
  assert.ok(invalid.body);

  const valid = validateCommentInput({
    articleId: 'a1',
    authorName: 'Elena Gómez',
    authorEmail: 'elena@devops.es',
    body: 'Muy útil el ejemplo de HEALTHCHECK.',
  });
  assert.deepEqual(valid, {});
});

test('filterArticles hides drafts by default and filters by category/query', () => {
  const publishedOnly = filterArticles(sampleArticles);
  assert.equal(publishedOnly.length, 1);
  assert.equal(publishedOnly[0].id, 'a1');

  const allCompose = filterArticles(sampleArticles, {
    status: 'all',
    category: 'Compose',
  });
  assert.equal(allCompose.length, 1);
  assert.equal(allCompose[0].id, 'a2');

  const byQuery = filterArticles(sampleArticles, {
    status: 'all',
    query: 'postgres',
  });
  assert.equal(byQuery.length, 1);
  assert.equal(byQuery[0].id, 'a2');
});

test('filterComments filters by status and search query', () => {
  const pending = filterComments(sampleComments, { status: 'pending' });
  assert.equal(pending.length, 1);
  assert.equal(pending[0].id, 'c2');

  const approvedForA1 = filterComments(sampleComments, {
    status: 'approved',
    articleId: 'a1',
  });
  assert.equal(approvedForA1.length, 1);
  assert.equal(approvedForA1[0].authorName, 'Lucía Fernández');
});

test('moderateComment updates status and moderator note cleanly', () => {
  const updated = moderateComment(
    sampleComments,
    'c2',
    'approved',
    'Buena duda técnica',
  );
  const moderated = updated.find((c) => c.id === 'c2');
  assert.equal(moderated?.status, 'approved');
  assert.equal(moderated?.moderatorNote, 'Buena duda técnica');
});

test('computeAdminStats counts published, drafts, and comment moderation states', () => {
  const stats = computeAdminStats(sampleArticles, sampleComments);
  assert.deepEqual(stats, {
    totalArticles: 2,
    publishedArticles: 1,
    draftArticles: 1,
    totalComments: 3,
    pendingComments: 1,
    approvedComments: 1,
    rejectedComments: 1,
  });
});

test('upsertArticle creates new featured article and unsets previous featured', () => {
  const { articles, saved } = upsertArticle(
    sampleArticles,
    {
      title: 'Docker Scout y firma de imágenes',
      excerpt: 'Cómo integrar análisis de vulnerabilidades en cada build local.',
      content: 'Explicación detallada sobre Docker Scout y SBOM en entornos locales y CI. '.repeat(4),
      category: 'Seguridad',
      tags: ['scout', 'sbom'],
      status: 'published',
      featured: true,
      coverImage: '/img3.jpg',
    },
    '2026-12-17T10:00:00.000Z',
  );

  assert.equal(articles.length, 3);
  assert.equal(saved.featured, true);
  assert.equal(articles.find((a) => a.id === 'a1')?.featured, false);
});

test('deleteArticleWithComments removes article and cascades comment deletion', () => {
  const result = deleteArticleWithComments(sampleArticles, sampleComments, 'a1');
  assert.equal(result.articles.length, 1);
  assert.equal(result.comments.length, 1);
  assert.equal(result.comments[0].id, 'c3');
});
