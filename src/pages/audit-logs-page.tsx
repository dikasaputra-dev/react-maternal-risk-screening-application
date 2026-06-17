import { AuditLogSection } from "@/features/audit-trail/components/audit-log-section";

export function AuditLogsPage() {
  return (
    <AuditLogSection
      title="Audit Trail Sistem"
      description="Pantau seluruh aktivitas, perubahan record, actor, provenance, dan snapshot data sistem."
      showPatientColumn
    />
  );
}
