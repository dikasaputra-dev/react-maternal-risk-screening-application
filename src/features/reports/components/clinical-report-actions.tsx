import { Button } from "@/components/ui/button";

import type { PatientHandoverReport } from "../types/patient-handover-report.type";
import {
  exportPatientHandoverReportAsCsv,
  exportPatientHandoverReportAsJson,
} from "../utils/patient-handover-export";

type ClinicalReportActionsProps = {
  report: PatientHandoverReport;
  onPrint: () => void;
};

export function ClinicalReportActions({
  report,
  onPrint,
}: ClinicalReportActionsProps) {
  return (
    <div className="flex flex-wrap gap-2">
      <Button type="button" onClick={onPrint}>
        Cetak / Simpan PDF
      </Button>

      <Button
        type="button"
        variant="outline"
        onClick={() => exportPatientHandoverReportAsCsv(report)}
      >
        Export CSV
      </Button>

      <Button
        type="button"
        variant="outline"
        onClick={() => exportPatientHandoverReportAsJson(report)}
      >
        Export JSON
      </Button>
    </div>
  );
}
