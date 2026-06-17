import { useNavigate } from "react-router-dom";

import { useAuthSession } from "@/features/auth/hooks/use-auth-session";
import { hasPermission } from "@/features/auth/utils/permission";
import { PatientTableSection } from "@/features/patients/components/patient-table-section";
import { patientRoutes } from "@/features/patients/constants/patient-routes";

export function PatientsPage() {
  const navigate = useNavigate();

  const { session } = useAuthSession();

  const canCreatePatient = hasPermission(session?.user, "create_patient");

  return (
    <div className="space-y-6">
      <PatientTableSection
        canCreatePatient={canCreatePatient}
        onCreatePatient={() => navigate(patientRoutes.create)}
      />
    </div>
  );
}
