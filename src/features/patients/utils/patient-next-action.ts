import { patientRoutes } from "../constants/patient-routes";
import type { PatientWorkflowStatus } from "../types/patient-workflow.type";

export type PatientNextActionStatus = "pending" | "completed";

export type PatientNextAction = {
  status: PatientNextActionStatus;

  title: string;
  description: string;

  actionLabel: string | null;
  actionRoute: string | null;
};

export function getPatientNextAction(
  patientId: string,
  workflow: PatientWorkflowStatus,
): PatientNextAction {
  if (!workflow.hasInitialScreening) {
    return {
      status: "pending",

      title: "Lakukan Skrining Awal",

      description:
        "Lengkapi pengkajian awal untuk menentukan tingkat risiko pasien dan membuka tahap pemantauan persalinan.",

      actionLabel: "Mulai Skrining",

      actionRoute: patientRoutes.initialScreening(patientId),
    };
  }

  if (workflow.monitoringEntryCount === 0) {
    return {
      status: "pending",

      title: "Mulai Pemantauan Persalinan",

      description:
        "Skrining awal telah selesai. Tambahkan catatan pemantauan pertama untuk kondisi ibu dan janin.",

      actionLabel: "Tambah Pemantauan",

      actionRoute: patientRoutes.laborMonitoring(patientId),
    };
  }

  if (!workflow.hasDeliveryOutcome) {
    return {
      status: "pending",

      title: "Lanjutkan Pemantauan",

      description:
        "Pelayanan masih berlangsung. Tambahkan pemantauan berikutnya sesuai hasil pemeriksaan pasien.",

      actionLabel: "Buka Pemantauan",

      actionRoute: patientRoutes.laborMonitoring(patientId),
    };
  }

  if (!workflow.hasNewbornOutcome) {
    return {
      status: "pending",

      title: "Catat Luaran Kelahiran Bayi",

      description:
        "Luaran persalinan sudah tersedia. Lengkapi kondisi bayi untuk menyelesaikan dokumentasi pelayanan.",

      actionLabel: "Catat Luaran Bayi",

      actionRoute: patientRoutes.newbornOutcome(patientId),
    };
  }

  return {
    status: "completed",

    title: "Pelayanan Selesai",

    description:
      "Skrining, pemantauan, luaran persalinan, dan luaran kelahiran bayi telah terdokumentasi.",

    actionLabel: null,
    actionRoute: null,
  };
}
