import { SecureLogoutButton } from "@/features/auth/components/secure-logout-button";
import { useAuthSession } from "@/features/auth/hooks/use-auth-session";

type NavbarProps = {
  title: string;
  subtitle?: string;

  onOpenSidebar?: () => void;
};

function getRoleLabel(role: string | undefined) {
  switch (role) {
    case "admin":
      return "Administrator";

    case "nurse":
      return "Nurse";

    default:
      return "User";
  }
}

export function Navbar({ title, subtitle, onOpenSidebar }: NavbarProps) {
  const { session } = useAuthSession();

  const username = session?.user.username ?? "User";

  const roleLabel = getRoleLabel(session?.user.role);

  const initial = username.charAt(0).toUpperCase();

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 px-4 py-4 backdrop-blur sm:px-6">
      <div className="flex items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            aria-label="Buka sidebar"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-300 text-slate-700 transition hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 lg:hidden"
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
            <h1 className="truncate text-lg font-bold text-slate-950 sm:text-xl">
              {title}
            </h1>

            {subtitle && (
              <p className="mt-0.5 hidden truncate text-sm text-slate-500 sm:block">
                {subtitle}
              </p>
            )}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          <div className="hidden items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 sm:flex">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700">
              {initial}
            </div>

            <div>
              <p className="max-w-40 truncate text-sm font-semibold text-slate-900">
                {username}
              </p>

              <p className="text-xs text-slate-500">{roleLabel}</p>
            </div>
          </div>

          <SecureLogoutButton />
        </div>
      </div>
    </header>
  );
}
