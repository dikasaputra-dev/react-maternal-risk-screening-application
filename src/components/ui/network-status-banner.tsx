import { useNetworkStatus } from "@/hooks/use-network-status";

export function NetworkStatusBanner() {
  const { isOffline } = useNetworkStatus();

  if (!isOffline) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      data-print-hidden="true"
      className="fixed bottom-4 left-1/2 z-[250] w-[calc(100%-2rem)] max-w-xl -translate-x-1/2"
    >
      <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 shadow-xl">
        <div className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-amber-500"
          />

          <div>
            <p className="text-sm font-semibold text-amber-950">
              Perangkat terdeteksi offline
            </p>

            <p className="mt-1 text-sm leading-6 text-amber-800">
              Data yang belum berhasil disimpan tidak dianggap tersimpan.
              Periksa koneksi lalu kirim ulang setelah perangkat kembali online.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
