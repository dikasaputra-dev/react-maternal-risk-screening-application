import { useLocation, useSearchParams } from "react-router-dom";

type SecurityNotice = {
  title: string;
  description: string;
};

const noticeMap: Record<string, SecurityNotice> = {
  logged_out: {
    title: "Anda telah keluar",

    description: "Sesi lokal telah dibersihkan dengan aman.",
  },

  access_expired: {
    title: "Access token berakhir",

    description: "Silakan login kembali untuk melanjutkan.",
  },

  refresh_expired: {
    title: "Sesi telah berakhir",

    description: "Refresh token sudah kedaluwarsa. Silakan login kembali.",
  },

  refresh_failed: {
    title: "Sesi tidak dapat diperbarui",

    description: "Refresh token sudah tidak valid atau telah dibatalkan.",
  },

  missing_refresh_token: {
    title: "Session tidak lengkap",

    description: "Refresh token tidak tersedia. Silakan login kembali.",
  },

  unauthorized: {
    title: "Autentikasi diperlukan",

    description: "Silakan login untuk mengakses halaman tersebut.",
  },

  idle_timeout: {
    title: "Sesi ditutup karena tidak aktif",

    description: "Untuk keamanan data pasien, silakan login kembali.",
  },

  cross_tab_logout: {
    title: "Sesi ditutup dari tab lain",

    description: "Login kembali apabila Anda masih ingin menggunakan aplikasi.",
  },
};

export function LoginSecurityNotice() {
  const location = useLocation();

  const [searchParams] = useSearchParams();

  if (location.pathname !== "/login") {
    return null;
  }

  const reason = searchParams.get("reason");

  const notice = reason ? noticeMap[reason] : null;

  if (!notice) {
    return null;
  }

  return (
    <div className="fixed left-1/2 top-4 z-100 w-[calc(100%-2rem)] max-w-xl -translate-x-1/2">
      <div
        role="status"
        aria-live="polite"
        className="rounded-2xl border border-amber-200 bg-amber-50 p-4 shadow-lg"
      >
        <p className="text-sm font-semibold text-amber-950">{notice.title}</p>

        <p className="mt-1 text-sm leading-6 text-amber-800">
          {notice.description}
        </p>
      </div>
    </div>
  );
}
