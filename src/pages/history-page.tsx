import { ErrorState } from "@/components/ui/error-state";
import { AuditLogSection } from "@/features/audit-trail/components/audit-log-section";
import { useAuthSession } from "@/features/auth/hooks/use-auth-session";
import { getUserRole, hasPermission } from "@/features/auth/utils/permission";

export function HistoryPage() {
  const { session } = useAuthSession();

  const user = session?.user;

  const canViewHistory = hasPermission(user, "view_history");

  if (!canViewHistory || !user) {
    return (
      <ErrorState
        title="Tidak memiliki akses"
        description="Akun Anda tidak memiliki izin untuk melihat history aktivitas."
      />
    );
  }

  const role = getUserRole(user);

  if (role === "admin") {
    return (
      <AuditLogSection
        actorRole="nurse"
        title="History Aktivitas Nurse"
        description="Riwayat perubahan dan pencatatan klinis yang dilakukan oleh seluruh nurse."
        noticeTitle="Scope admin"
        noticeDescription="Admin dapat melihat aktivitas seluruh nurse untuk kebutuhan audit operasional."
        showPatientColumn
        showActorColumn
        canViewTechnicalDetails
      />
    );
  }

  return (
    <AuditLogSection
      actorId={user.id}
      title="History Aktivitas Saya"
      description="Riwayat perubahan dan pencatatan yang pernah Anda lakukan di sistem."
      noticeTitle="Scope nurse"
      noticeDescription="Nurse hanya melihat aktivitas miliknya sendiri. Riwayat pasien tetap tersedia dari halaman detail pasien."
      showPatientColumn
      showActorColumn={false}
    />
  );
}
