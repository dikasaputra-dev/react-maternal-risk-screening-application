import type {
  ClinicalAlertCode,
  ClinicalAttentionLevel,
} from "../types/clinical-alert.type";

export type ClinicalAlertConfig = {
  label: string;
  description: string;
  indicatorClassName: string;
  dotClassName: string;
};

export type ClinicalAttentionLevelConfig = {
  label: string;
  description: string;
  className: string;
};

export const clinicalAlertConfig: Record<
  ClinicalAlertCode,
  ClinicalAlertConfig
> = {
  high_risk_latest: {
    label: "Risiko Tinggi",
    description: "Hasil penilaian risiko terbaru berada pada kategori tinggi.",
    indicatorClassName: "border-red-200 bg-red-50 text-red-800",
    dotClassName: "bg-red-600",
  },

  moderate_risk_latest: {
    label: "Risiko Sedang",
    description: "Hasil penilaian risiko terbaru berada pada kategori sedang.",
    indicatorClassName: "border-amber-200 bg-amber-50 text-amber-800",
    dotClassName: "bg-amber-500",
  },

  monitoring_not_started: {
    label: "Monitoring Belum Dimulai",
    description:
      "Skrining awal telah selesai, tetapi belum ada catatan pemantauan persalinan.",
    indicatorClassName: "border-blue-200 bg-blue-50 text-blue-800",
    dotClassName: "bg-blue-600",
  },

  delivery_outcome_pending: {
    label: "Luaran Persalinan Belum Dicatat",
    description:
      "Pasien telah memiliki catatan pemantauan, tetapi luaran persalinan belum dicatat.",
    indicatorClassName: "border-violet-200 bg-violet-50 text-violet-800",
    dotClassName: "bg-violet-600",
  },

  newborn_outcome_pending: {
    label: "Luaran Bayi Belum Dicatat",
    description:
      "Luaran persalinan sudah tersedia, tetapi luaran kelahiran bayi belum dicatat.",
    indicatorClassName: "border-cyan-200 bg-cyan-50 text-cyan-800",
    dotClassName: "bg-cyan-600",
  },
};

export const clinicalAttentionLevelConfig: Record<
  ClinicalAttentionLevel,
  ClinicalAttentionLevelConfig
> = {
  high: {
    label: "Prioritas Tinggi",
    description:
      "Pasien aktif dengan indikator risiko tinggi pada hasil terbaru.",
    className: "border-red-200 bg-red-50 text-red-800",
  },

  medium: {
    label: "Prioritas Sedang",
    description:
      "Pasien aktif dengan indikator risiko sedang atau beberapa kebutuhan dokumentasi.",
    className: "border-amber-200 bg-amber-50 text-amber-800",
  },

  attention: {
    label: "Perlu Perhatian",
    description: "Pasien memiliki tahapan pelayanan yang perlu dilanjutkan.",
    className: "border-blue-200 bg-blue-50 text-blue-800",
  },
};
