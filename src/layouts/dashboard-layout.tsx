import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";

import { Navbar } from "@/components/layout/navbar";
import { MobileSidebar, Sidebar } from "@/components/layout/sidebar";
import { SkipLink } from "@/components/layout/skip-link";

type PageMeta = {
  title: string;
  subtitle: string;
};

const staticPageMeta: Record<string, PageMeta> = {
  "/dashboard": {
    title: "Dashboard",
    subtitle: "Ringkasan kondisi dan pelayanan pasien.",
  },

  "/patients": {
    title: "Pasien",
    subtitle: "Kelola identitas dan perjalanan pelayanan pasien.",
  },

  "/monitoring": {
    title: "Pemantauan",
    subtitle: "Akses cepat pasien yang sedang menjalani pemantauan persalinan.",
  },

  "/reports": {
    title: "Laporan",
    subtitle: "Buka laporan klinis pasien dalam satu direktori.",
  },

  "/history": {
    title: "History",
    subtitle: "Pantau riwayat aktivitas sesuai hak akses user.",
  },
};

function getPatientWorkflowPageMeta(pathname: string): PageMeta | null {
  if (!pathname.startsWith("/patients/")) {
    return null;
  }

  if (pathname === "/patients/new") {
    return {
      title: "Tambah Pasien",
      subtitle: "Input identitas dasar pasien bersalin.",
    };
  }

  if (pathname.endsWith("/screening")) {
    return {
      title: "Skrining Awal",
      subtitle: "Pengkajian awal kondisi pasien bersalin.",
    };
  }

  if (pathname.endsWith("/monitoring")) {
    return {
      title: "Pemantauan Persalinan",
      subtitle: "Catat perkembangan kondisi ibu dan janin.",
    };
  }

  if (pathname.endsWith("/actions")) {
    return {
      title: "Tindakan",
      subtitle: "Pencatatan tindakan dan keputusan klinis.",
    };
  }

  if (pathname.endsWith("/delivery-outcome")) {
    return {
      title: "Luaran Persalinan",
      subtitle: "Pencatatan hasil akhir proses persalinan.",
    };
  }

  if (pathname.endsWith("/newborn-outcome")) {
    return {
      title: "Luaran Kelahiran Bayi",
      subtitle: "Pencatatan kondisi bayi setelah kelahiran.",
    };
  }

  if (pathname.endsWith("/history")) {
    return {
      title: "Riwayat Pasien",
      subtitle: "Riwayat perubahan dan pencatatan pada pasien ini.",
    };
  }

  return {
    title: "Detail Pasien",
    subtitle: "Ringkasan identitas dan perjalanan pelayanan pasien.",
  };
}

function getPageMeta(pathname: string): PageMeta {
  const patientPageMeta = getPatientWorkflowPageMeta(pathname);

  if (patientPageMeta) {
    return patientPageMeta;
  }

  return (
    staticPageMeta[pathname] ?? {
      title: "MaternityCare",
      subtitle: "Sistem manajemen pasien bersalin.",
    }
  );
}

export function DashboardLayout() {
  const location = useLocation();

  const [mobileSidebarOpenedPath, setMobileSidebarOpenedPath] = useState<
    string | null
  >(null);

  const meta = getPageMeta(location.pathname);

  const isMobileSidebarOpen = mobileSidebarOpenedPath === location.pathname;

  useEffect(() => {
    document.title = `${meta.title} | MaternityCare`;
  }, [meta.title]);

  return (
    <div className="flex min-h-screen w-full bg-[#F8FAFC]">
      <SkipLink />

      <Sidebar activePath={location.pathname} />

      <MobileSidebar
        open={isMobileSidebarOpen}
        activePath={location.pathname}
        onClose={() => setMobileSidebarOpenedPath(null)}
      />

      <main id="main-content" className="min-w-0 flex-1" tabIndex={-1}>
        <Navbar
          title={meta.title}
          subtitle={meta.subtitle}
          onOpenSidebar={() => setMobileSidebarOpenedPath(location.pathname)}
        />

        <div className="p-4 sm:p-6 lg:p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
