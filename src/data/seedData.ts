import type { Article, Comment } from '../types/blog';

export const AUTHOR_PROFILE = {
  name: 'Víctor M.',
  role: 'Ingeniero de Sistemas y Contenedores',
  avatar: '/src/assets/images/author_avatar_victor_1797562439227.jpg',
  heroImage: '/src/assets/images/hero_docker_workspace_1797562438647.jpg',
  bio: 'Escribo notas técnicas verificadas en laboratorio y producción sobre Docker Engine, BuildKit, redes en Compose y endurecimiento de contenedores Linux.',
  location: 'Madrid, España',
};

export const COVER_PRESETS = [
  {
    label: 'Estación de trabajo y arquitectura',
    url: '/src/assets/images/hero_docker_workspace_1797562438647.jpg',
  },
  {
    label: 'Bloques modulares multietapa',
    url: '/src/assets/images/article_multistage_containers_1797562438446.jpg',
  },
  {
    label: 'Nodos y redes en Compose',
    url: '/src/assets/images/article_compose_network_1797562438476.jpg',
  },
  {
    label: 'Endurecimiento y seguridad',
    url: '/src/assets/images/article_security_hardening_1797562439584.jpg',
  },
];

export const INITIAL_ARTICLES: Article[] = [
  {
    id: 'art-multistage-buildkit',
    slug: 'builds-multietapa-con-buildkit-y-cache-mounts',
    title: 'Builds multietapa con BuildKit: de 940 MB a 28 MB sin perder velocidad',
    excerpt:
      'Cómo estructurar un Dockerfile por capas para separar compilación y ejecución, aprovechar montajes de caché en BuildKit y eliminar dependencias innecesarias en producción.',
    content: `## El problema de las imágenes monolíticas

Cuando empezamos a empaquetar aplicaciones Node.js o Go en Docker, el primer instinto es copiar el código fuente, instalar dependencias y arrancar el binario en la misma capa base. El resultado suele superar los 900 MB e incluye compiladores, cabeceras de C y gestores de paquetes que nunca deberían vivir en producción.

## Separar la fase de construcción del runtime

Un Dockerfile multietapa resuelve este problema dividiendo la receta en dos o más bloques \`FROM\`. La primera etapa compila los artefactos; la segunda parte de una imagen limpia y copia únicamente el resultado compilado.

\`\`\`dockerfile
# syntax=docker/dockerfile:1.7
FROM node:22-bookworm-slim AS builder
WORKDIR /app

COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm \\
    npm ci --include=dev

COPY tsconfig.json ./
COPY src ./src
RUN npm run build

FROM node:22-alpine3.20 AS runtime
WORKDIR /app
ENV NODE_ENV=production

RUN addgroup -S appgroup && adduser -S appuser -G appgroup
COPY --from=builder /app/dist ./dist
COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm \\
    npm ci --omit=dev && chown -R appuser:appgroup /app

USER appuser
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://127.0.0.1:3000/health || exit 1
CMD ["node", "dist/server.js"]
\`\`\`

## Tres reglas prácticas para el día a día

- Ordena las instrucciones de menor a mayor frecuencia de cambio: primero \`package.json\`, después el código fuente.
- Usa \`--mount=type=cache\` en BuildKit para reutilizar la caché de \`npm\`, \`pip\` o \`go build\` entre compilaciones sin engordar la imagen final.
- Ejecuta siempre el proceso con un usuario sin privilegios (\`USER appuser\`) antes de publicar en el registro.`,
    category: 'Dockerfiles',
    tags: ['buildkit', 'multistage', 'optimizacion'],
    status: 'published',
    featured: true,
    coverImage: '/src/assets/images/article_multistage_containers_1797562438446.jpg',
    readTimeMinutes: 5,
    authorName: 'Víctor M.',
    createdAt: '2026-12-14T09:30:00.000Z',
    updatedAt: '2026-12-14T09:30:00.000Z',
  },
  {
    id: 'art-compose-redes',
    slug: 'redes-internas-y-healthchecks-en-docker-compose',
    title: 'Redes aisladas y healthchecks reales en Docker Compose',
    excerpt:
      'Por qué depends_on sin condición de salud provoca fallos intermitentes al arrancar y cómo aislar tu base de datos en una red internal: true.',
    content: `## El mito de depends_on a secas

Declarar \`depends_on\` con una lista simple solo le indica a Compose en qué orden iniciar los contenedores. No espera a que PostgreSQL esté aceptando conexiones TCP ni a que Redis haya terminado de cargar su snapshot.

## Arranque determinista con condition: service_healthy

La solución limpia consiste en definir un \`healthcheck\` real en cada servicio crítico y vincularlo desde la aplicación mediante \`condition: service_healthy\`.

\`\`\`yaml
services:
  proxy:
    image: nginx:1.27-alpine
    ports:
      - "8080:80"
    networks:
      - frontend
    depends_on:
      api:
        condition: service_healthy

  api:
    build: .
    networks:
      - frontend
      - backend
    healthcheck:
      test: ["CMD", "wget", "-qO-", "http://127.0.0.1:3000/ready"]
      interval: 10s
      timeout: 3s
      retries: 5
    depends_on:
      db:
        condition: service_healthy

  db:
    image: postgres:17-alpine
    volumes:
      - pgdata:/var/lib/postgresql/data
    networks:
      - backend
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 5s
      timeout: 3s
      retries: 10

networks:
  frontend:
    driver: bridge
  backend:
    driver: bridge
    internal: true

volumes:
  pgdata:
\`\`\`

## Aislamiento real con internal: true

Al marcar la red \`backend\` como \`internal: true\`, ni la base de datos tiene salida hacia internet ni el proxy inverso puede alcanzar el puerto 5432 directamente. La única pasarela autorizada es el servicio \`api\`.`,
    category: 'Compose',
    tags: ['compose', 'networking', 'healthcheck'],
    status: 'published',
    featured: false,
    coverImage: '/src/assets/images/article_compose_network_1797562438476.jpg',
    readTimeMinutes: 4,
    authorName: 'Víctor M.',
    createdAt: '2026-12-10T16:15:00.000Z',
    updatedAt: '2026-12-10T16:15:00.000Z',
  },
  {
    id: 'art-hardening-rootless',
    slug: 'endurecimiento-de-contenedores-cap-drop-y-read-only',
    title: 'Endurecimiento de contenedores: cap_drop ALL, read_only y seccomp',
    excerpt:
      'Lista de comprobación pragmática para reducir la superficie de ataque de cualquier servicio en Docker sin complicar el despliegue.',
    content: `## El peligro de los permisos por defecto

Por defecto, Docker concede varias capacidades del kernel Linux (\`CAP_NET_RAW\`, \`CAP_CHOWN\`, \`CAP_SETUID\`) y monta el sistema de archivos raíz con permisos de escritura. En la mayoría de APIs web o workers, ninguna de esas capacidades es necesaria.

## Bloqueo mínimo viable en producción

Con cuatro directivas en Compose o \`docker run\` puedes cerrar la mayoría de vectores de escalada local dentro del contenedor:

\`\`\`yaml
services:
  worker:
    image: ghcr.io/acme/worker:2026.12
    read_only: true
    tmpfs:
      - /tmp:rw,noexec,nosuid,size=64m
    cap_drop:
      - ALL
    security_opt:
      - no-new-privileges:true
    pids_limit: 128
    mem_limit: 512m
\`\`\`

## Qué vigilar antes de activar read_only

- Asegúrate de montar \`/tmp\` o el directorio de caché en \`tmpfs\` si tu runtime escribe archivos temporales.
- Evita montar el socket \`/var/run/docker.sock\` dentro de contenedores expuestos a internet; equivale a entregar permisos de root sobre el host.
- Revisa periódicamente tus imágenes con \`docker scout cves\` antes de etiquetar un release.`,
    category: 'Seguridad',
    tags: ['seguridad', 'hardening', 'linux'],
    status: 'published',
    featured: false,
    coverImage: '/src/assets/images/article_security_hardening_1797562439584.jpg',
    readTimeMinutes: 4,
    authorName: 'Víctor M.',
    createdAt: '2026-12-06T11:00:00.000Z',
    updatedAt: '2026-12-06T11:00:00.000Z',
  },
  {
    id: 'art-volumenes-y-overlay2',
    slug: 'anatomia-de-overlay2-y-gestion-de-volumenes',
    title: 'Anatomía de overlay2 y cuándo elegir bind mounts frente a volúmenes',
    excerpt:
      'Entiende cómo funcionan las capas de solo lectura, la capa copy-on-write y por qué nunca debes guardar estado persistente dentro del contenedor.',
    content: `## Capas inmutables y copy-on-write

Cada instrucción \`RUN\`, \`COPY\` o \`ADD\` genera una capa inmutable compartida entre contenedores. Al arrancar una instancia, Docker añade una única capa fina de lectura y escritura encima mediante \`overlay2\`. Cuando borras el contenedor, esa capa desaparece para siempre.

## Bind mounts vs Volúmenes gestionados

\`\`\`bash
# Volumen gestionado por Docker (recomendado para bases de datos y producción)
docker volume create pg_prod_data
docker run -d -v pg_prod_data:/var/lib/postgresql/data postgres:17-alpine

# Bind mount con caché delegada (útil en desarrollo local)
docker run --rm -it -v "$(pwd):/workspace:ro" node:22-alpine sh
\`\`\`

## Buenas prácticas de almacenamiento

- Usa volúmenes nombrados para datos críticos y respalda su contenido con contenedores efímeros (\`tar\`) o snapshots del disco.
- En desarrollo, monta solo los directorios necesarios y excluye \`node_modules\` con un volumen anónimo para evitar conflictos de binarios entre host y contenedor.
- Ejecuta \`docker system df\` cada semana para detectar volúmenes huérfanos y caché de BuildKit acumulada.`,
    category: 'Redes y Volúmenes',
    tags: ['overlay2', 'volumenes', 'almacenamiento'],
    status: 'published',
    featured: false,
    coverImage: '/src/assets/images/hero_docker_workspace_1797562438647.jpg',
    readTimeMinutes: 3,
    authorName: 'Víctor M.',
    createdAt: '2026-12-02T18:45:00.000Z',
    updatedAt: '2026-12-02T18:45:00.000Z',
  },
  {
    id: 'art-borrador-observabilidad',
    slug: 'rotacion-de-logs-y-limites-de-disco-en-dockerd',
    title: 'Rotación de logs json-file y límites de disco en el demonio Docker',
    excerpt:
      'Borrador técnico sobre cómo evitar que un contenedor ruidoso llene la partición /var/lib/docker en un servidor VPS.',
    content: `## El incidente clásico de las 3 de la mañana

Por defecto, el driver \`json-file\` de Docker no tiene límite de tamaño. Un bucle de errores en un worker puede generar decenas de gigabytes de logs hasta bloquear por completo la escritura en disco del servidor.

\`\`\`json
{
  "log-driver": "json-file",
  "log-opts": {
    "max-size": "25m",
    "max-file": "4"
  }
}
\`\`\`

Pendiente añadir comparativa con \`local\` log driver y envío a Loki.`,
    category: 'Producción',
    tags: ['logs', 'daemon', 'operaciones'],
    status: 'draft',
    featured: false,
    coverImage: '/src/assets/images/article_compose_network_1797562438476.jpg',
    readTimeMinutes: 2,
    authorName: 'Víctor M.',
    createdAt: '2026-12-16T20:00:00.000Z',
    updatedAt: '2026-12-16T20:00:00.000Z',
  },
];

export const INITIAL_COMMENTS: Comment[] = [
  {
    id: 'com-1',
    articleId: 'art-multistage-buildkit',
    authorName: 'Elena Navarro',
    authorEmail: 'elena.navarro@ejemplo.es',
    body: 'Aplicamos el montaje --mount=type=cache en nuestro pipeline de GitHub Actions y los builds bajaron de 4 minutos a 52 segundos.',
    status: 'approved',
    createdAt: '2026-12-14T14:20:00.000Z',
  },
  {
    id: 'com-2',
    articleId: 'art-multistage-buildkit',
    authorName: 'Javier Serrano',
    authorEmail: 'jserrano@ejemplo.es',
    body: '¿Has probado combinar la etapa final con gcr.io/distroless/nodejs22-debian12 o prefieres seguir teniendo wget para el HEALTHCHECK?',
    status: 'approved',
    createdAt: '2026-12-15T10:05:00.000Z',
  },
  {
    id: 'com-3',
    articleId: 'art-multistage-buildkit',
    authorName: 'Sofía Paredes',
    authorEmail: 'sofia.p@ejemplo.es',
    body: 'Muy claro el ejemplo. ¿Podrías añadir cómo limpiar pnpm store cuando se usa multi-stage con monorepos?',
    status: 'pending',
    createdAt: '2026-12-17T08:40:00.000Z',
  },
  {
    id: 'com-4',
    articleId: 'art-compose-redes',
    authorName: 'Andrés Molina',
    authorEmail: 'andres.molina@ejemplo.es',
    body: 'La parte de internal: true en la red backend me ahorró tener que configurar reglas extra de iptables. Gracias por compartirlo.',
    status: 'approved',
    createdAt: '2026-12-11T19:15:00.000Z',
  },
  {
    id: 'com-5',
    articleId: 'art-hardening-rootless',
    authorName: 'Raúl Velasco',
    authorEmail: 'raul.velasco@ejemplo.es',
    body: 'Ojo con pids_limit si el contenedor ejecuta procesos Node con muchos worker_threads; conviene medir antes en staging.',
    status: 'pending',
    createdAt: '2026-12-17T11:30:00.000Z',
  },
  {
    id: 'com-6',
    articleId: 'art-hardening-rootless',
    authorName: 'Oferta SEO Express',
    authorEmail: 'promo@seo-falso.invalid',
    body: 'Visita nuestro portal para posicionar tu web en 24 horas con enlaces automáticos.',
    status: 'rejected',
    moderatorNote: 'Enlace promocional no relacionado con el artículo.',
    createdAt: '2026-12-16T07:12:00.000Z',
  },
];
