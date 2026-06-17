import { useEffect, type ReactNode } from "react";
import { NavLink } from "react-router-dom";

import { SecureLogoutButton } from "@/features/auth/components/secure-logout-button";
import { useAuthSession } from "@/features/auth/hooks/use-auth-session";
import { hasPermission, hasRole } from "@/features/auth/utils/permission";
import { cn } from "@/lib/utils";

type SidebarNavigationItem = {
  label: string;
  to: string;
  icon: ReactNode;

  end?: boolean;
  adminOnly?: boolean;
  requiredPermission?: string;
};

type SidebarContentProps = {
  activePath: string;
  onNavigate?: () => void;
};

type SidebarProps = {
  activePath: string;
};

type MobileSidebarProps = {
  open: boolean;
  activePath: string;
  onClose: () => void;
};

const navigationItems: SidebarNavigationItem[] = [
  {
    label: "Dashboard",
    to: "/dashboard",
    end: true,
    requiredPermission: "view_dashboard",

    icon: (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        className="h-5 w-5"
      >
        <rect x="3" y="3" width="7" height="7" rx="1" />

        <rect x="14" y="3" width="7" height="7" rx="1" />

        <rect x="3" y="14" width="7" height="7" rx="1" />

        <rect x="14" y="14" width="7" height="7" rx="1" />
      </svg>
    ),
  },

  {
    label: "Pasien",
    to: "/patients",
    requiredPermission: "view_patients",

    icon: (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        className="h-5 w-5"
      >
        <circle cx="9" cy="8" r="4" />

        <path d="M3 21v-2a6 6 0 0 1 6-6h1" />

        <path d="M16 11v6" />
        <path d="M13 14h6" />
      </svg>
    ),
  },

  {
    label: "Pemantauan",
    to: "/monitoring",
    requiredPermission: "view_patients",

    icon: (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        className="h-5 w-5"
      >
        <path d="M3 12h4l2-5 4 10 2-5h6" />

        <path d="M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z" />
      </svg>
    ),
  },

  {
    label: "Laporan",
    to: "/reports",
    requiredPermission: "view_patients",

    icon: (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        className="h-5 w-5"
      >
        <path d="M6 2h9l5 5v15H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Z" />

        <path d="M14 2v6h6" />

        <path d="M8 13h8" />
        <path d="M8 17h8" />
      </svg>
    ),
  },

  {
    label: "Audit Logs",
    to: "/admin/audit-logs",
    adminOnly: true,
    requiredPermission: "view_audit_logs",

    icon: (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        className="h-5 w-5"
      >
        <path d="M9 3h6" />

        <path d="M10 7h4" />

        <rect x="5" y="3" width="14" height="18" rx="2" />

        <path d="m9 14 2 2 4-4" />
      </svg>
    ),
  },
];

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

function SidebarContent({ activePath, onNavigate }: SidebarContentProps) {
  const { session } = useAuthSession();

  const user = session?.user;

  const visibleNavigationItems = navigationItems.filter((item) => {
    if (item.adminOnly && !hasRole(user, "admin")) {
      return false;
    }

    if (
      item.requiredPermission &&
      !hasPermission(user, item.requiredPermission)
    ) {
      return false;
    }

    return true;
  });

  const username = user?.username ?? "User";

  const roleLabel = getRoleLabel(user?.role);

  const initial = username.charAt(0).toUpperCase();

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-slate-200 px-5 py-5">
        <NavLink
          to="/dashboard"
          className="flex items-center gap-3"
          onClick={onNavigate}
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-sm font-bold text-white">
            MC
          </div>

          <div>
            <p className="font-bold text-slate-950">MaternityCare</p>

            <p className="text-xs text-slate-500">Clinical Management</p>
          </div>
        </NavLink>
      </div>

      <nav
        aria-label="Navigasi utama"
        className="flex-1 space-y-1 overflow-y-auto px-3 py-4"
      >
        {visibleNavigationItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2",
                isActive || activePath === item.to
                  ? "bg-blue-50 text-blue-700"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-950",
              )
            }
          >
            {item.icon}

            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-slate-200 p-3">
        <div className="rounded-2xl bg-slate-50 p-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700">
              {initial}
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-slate-900">
                {username}
              </p>

              <p className="text-xs text-slate-500">{roleLabel}</p>
            </div>
          </div>

          <div className="mt-3 [&>button]:w-full">
            <SecureLogoutButton />
          </div>
        </div>
      </div>
    </div>
  );
}

export function Sidebar({ activePath }: SidebarProps) {
  return (
    <aside className="hidden h-screen w-64 shrink-0 border-r border-slate-200 bg-white lg:sticky lg:top-0 lg:block">
      <SidebarContent activePath={activePath} />
    </aside>
  );
}

export function MobileSidebar({
  open,
  activePath,
  onClose,
}: MobileSidebarProps) {
  useEffect(() => {
    if (!open) {
      return;
    }

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;

      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      <button
        type="button"
        aria-label="Tutup sidebar"
        className="absolute inset-0 bg-slate-950/40"
        onClick={onClose}
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Menu navigasi"
        className="relative h-full w-[min(18rem,85vw)] bg-white shadow-xl"
      >
        <SidebarContent activePath={activePath} onNavigate={onClose} />
      </aside>
    </div>
  );
}
