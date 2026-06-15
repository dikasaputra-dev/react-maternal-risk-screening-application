import { useParams } from "react-router-dom";

import { ErrorState } from "@/components/ui/error-state";
import { getAuthSession } from "@/features/auth/utils/auth-storage";
import { hasPermission } from "@/features/auth/utils/permission";
import { AuditLogSection } from "@/features/audit-trail/components/audit-log-section";

export function PatientRecordHistoryPage() {
  const { patientId } = useParams<{
    patientId: string;
  }>();

  const session = getAuthSession();

  const canViewPatientHistory = hasPermission(session?.user, "view_patients");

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
      title="Riwayat Record Pasien"
      description="Immutable event history untuk identitas dan seluruh record klinis pasien."
      showPatientColumn={false}
    />
  );
}
