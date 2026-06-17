type NavbarProps = {
  title: string;
  subtitle?: string;

  onOpenSidebar?: () => void;
};

export function Navbar({ title, subtitle, onOpenSidebar }: NavbarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        <button
          type="button"
          aria-label="Buka sidebar"
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-slate-300 text-slate-700 transition hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#23736C] lg:hidden"
          onClick={onOpenSidebar}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="h-5 w-5"
          >
            <path d="M4 6h16" />
            <path d="M4 12h16" />
            <path d="M4 18h16" />
          </svg>
        </button>

        <div className="min-w-0">
          <p className="hidden text-xs font-medium text-slate-500 sm:block">
            Dashboard / {title}
          </p>

          <h1 className="truncate text-lg font-semibold text-slate-950 sm:text-xl">
            {title}
          </h1>

          {subtitle && (
            <p className="mt-0.5 hidden truncate text-sm text-slate-500 md:block">
              {subtitle}
            </p>
          )}
        </div>
      </div>
    </header>
  );
}
