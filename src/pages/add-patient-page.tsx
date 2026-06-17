import { useNavigate } from "react-router-dom";

import { Alert } from "@/components/ui/alert";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useToast } from "@/components/ui/use-toast";
import { useAuthSession } from "@/features/auth/hooks/use-auth-session";
import { hasPermission } from "@/features/auth/utils/permission";
import { PatientForm } from "@/features/patients/components/patient-form";
import { patientRoutes } from "@/features/patients/constants/patient-routes";
import { useCreatePatient } from "@/features/patients/hooks/use-patient-mutations";
import type { PatientFormValues } from "@/features/patients/types/patient.type";
import { getErrorMessage } from "@/lib/error";

export function AddPatientPage() {
  const navigate = useNavigate();

  const { showToast } = useToast();

  const { session } = useAuthSession();

  const createPatientMutation = useCreatePatient();

  const canCreatePatient = hasPermission(session?.user, "create_patient");

  const handleSubmit = async (values: PatientFormValues) => {
    try {
      const patient = await createPatientMutation.mutateAsync(values);

      showToast({
        type: "success",
        title: "Data pasien tersimpan",
        description: "Lanjutkan dengan skrining awal pasien.",
      });

      navigate(patientRoutes.detail(patient.id));
    } catch (error) {
      showToast({
        type: "error",
        title: "Data pasien gagal disimpan",
        description: getErrorMessage(error),
      });
    }
  };

  if (!canCreatePatient) {
    return (
      <Alert
        variant="warning"
        title="Akses dibatasi"
        description="Anda tidak memiliki izin untuk menambahkan data pasien."
      />
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:p-6">
        <p className="text-sm font-medium text-[#23736C]">Pasien Baru</p>

        <h2 className="mt-1 text-2xl font-semibold text-slate-950 sm:text-[28px]">
          Tambah Data Pasien
        </h2>

        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
          Isi identitas dasar pasien terlebih dahulu. Setelah tersimpan, sistem
          akan membuka halaman detail untuk melanjutkan skrining awal.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Identitas Pasien</CardTitle>

          <CardDescription>
            Field wajib harus diisi sebelum data disimpan.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <PatientForm
            onSubmit={handleSubmit}
            onCancel={() => navigate(patientRoutes.list)}
            isSubmitting={createPatientMutation.isPending}
          />
        </CardContent>
      </Card>
    </div>
  );
}
