interface TopNavProps {
  currentView: 'home' | 'article' | 'admin';
  onNavigateHome: (sectionId?: string) => void;
  onNavigateAdmin: () => void;
}

export function TopNav({
  currentView,
  onNavigateHome,
  onNavigateAdmin,
}: TopNavProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-950/95 backdrop-blur-sm">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        <button
          type="button"
          onClick={() => onNavigateHome()}
          className="text-lg font-display font-bold tracking-tight text-slate-900 dark:text-slate-50 whitespace-nowrap shrink-0 hover:text-sky-700 dark:hover:text-sky-400 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 rounded"
        >
          Bitácora Docker
        </button>

        <nav
          aria-label="Navegación principal"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300"
        >
          <button
            type="button"
            onClick={() => onNavigateHome('articulos')}
            className={`whitespace-nowrap shrink-0 transition-colors hover:text-slate-900 dark:hover:text-white hover:underline underline-offset-4 ${
              currentView === 'home'
                ? 'text-slate-900 dark:text-white'
                : ''
            }`}
          >
            Artículos
          </button>
          <button
            type="button"
            onClick={() => onNavigateHome('temas')}
            className="whitespace-nowrap shrink-0 transition-colors hover:text-slate-900 dark:hover:text-white hover:underline underline-offset-4"
          >
            Temas
          </button>
          <button
            type="button"
            onClick={() => onNavigateHome('sobre-mi')}
            className="whitespace-nowrap shrink-0 transition-colors hover:text-slate-900 dark:hover:text-white hover:underline underline-offset-4"
          >
            Sobre mí
          </button>
          <button
            type="button"
            onClick={onNavigateAdmin}
            className="whitespace-nowrap shrink-0 transition-colors hover:text-slate-900 dark:hover:text-white hover:underline underline-offset-4"
          >
            Moderación
          </button>
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onNavigateAdmin}
            className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 ${
              currentView === 'admin'
                ? 'bg-sky-700 text-white hover:bg-sky-800'
                : 'bg-slate-900 text-white hover:bg-slate-800 dark:bg-sky-600 dark:hover:bg-sky-500'
            }`}
          >
            Administración
          </button>
        </div>
      </div>
    </header>
  );
}
