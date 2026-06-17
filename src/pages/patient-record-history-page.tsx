import { useParams } from "react-router-dom";

import { ErrorState } from "@/components/ui/error-state";
import { getAuthSession } from "@/features/auth/utils/auth-storage";
import { hasPermission, hasRole } from "@/features/auth/utils/permission";
import { AuditLogSection } from "@/features/audit-trail/components/audit-log-section";

export function PatientRecordHistoryPage() {
  const { patientId } = useParams<{
    patientId: string;
  }>();

  const session = getAuthSession();

  const canViewPatientHistory = hasPermission(session?.user, "view_patients");
  const canViewTechnicalDetails = hasRole(session?.user, "admin");

  if (!patientId) {
    return (
      <ErrorState
        title="Patient ID tidak valid"
        description="Riwayat record tidak dapat dibuka tanpa ID pasien."
      />
    );
  }

  if (!canViewPatientHistory) {
    return (
      <ErrorState
        title="Tidak memiliki akses"
        description="Akun Anda tidak memiliki izin untuk melihat riwayat record pasien."
      />
    );
  }

  return (
    <AuditLogSection
      patientId={patientId}
      title="Riwayat Pasien"
      description="Riwayat perubahan identitas dan record klinis untuk pasien ini."
      noticeTitle="Scope pasien"
      noticeDescription="Nurse dapat melihat riwayat record pada pasien yang sedang dibuka. Audit global tetap dibatasi sesuai role."
      showPatientColumn={false}
      showActorColumn
      canViewTechnicalDetails={canViewTechnicalDetails}
    />
  );
}
