import { useState } from 'react';
import { Container } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function ResilientImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackTitle,
}: ResilientImageProps) {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className="w-full h-full flex flex-col items-center justify-center gap-3 bg-slate-100 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400 p-6 text-center"
      >
        <Container className="w-8 h-8 text-sky-600 dark:text-sky-400" strokeWidth={1.5} />
        {fallbackTitle ? (
          <span className="text-sm font-medium text-slate-700 dark:text-slate-300 max-w-xs line-clamp-2">
            {fallbackTitle}
          </span>
        ) : null}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
