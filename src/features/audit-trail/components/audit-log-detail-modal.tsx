import { Badge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";

import { ClinicalRecordProvenance } from "./clinical-record-provenance";
import {
  auditActionConfig,
  auditModelLabelMap,
  auditSourceLabelMap,
} from "../constants/audit-log-config";
import type { AuditLog, AuditSnapshot } from "../types/audit-log.type";

type AuditLogDetailModalProps = {
  open: boolean;
  log: AuditLog;

  onClose: () => void;
};

function SnapshotView({
  title,
  snapshot,
  emptyMessage,
}: {
  title: string;
  snapshot: AuditSnapshot | null;
  emptyMessage: string;
}) {
  return (
    <section>
      <h3 className="text-sm font-semibold text-slate-900">{title}</h3>

      {snapshot ? (
        <pre className="mt-3 max-h-80 overflow-auto rounded-2xl border border-slate-200 bg-slate-950 p-4 text-xs leading-6 text-slate-100">
          {JSON.stringify(snapshot, null, 2)}
        </pre>
      ) : (
        <div className="mt-3 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-4">
          <p className="text-sm text-slate-500">{emptyMessage}</p>
        </div>
      )}
    </section>
  );
}

export function AuditLogDetailModal({
  open,
  log,
  onClose,
}: AuditLogDetailModalProps) {
  const actionConfig = auditActionConfig[log.action];

  return (
    <Modal
      open={open}
      title="Detail Audit Log"
      description="Informasi provenance dan snapshot perubahan record."
      onClose={onClose}
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={actionConfig.badgeVariant}>
            {actionConfig.label}
          </Badge>

          <Badge variant="default">{auditModelLabelMap[log.modelName]}</Badge>

          <Badge variant="success">Append-only</Badge>
        </div>

        <ClinicalRecordProvenance
          recordId={log.objectId}
          recordType={auditModelLabelMap[log.modelName]}
          recordedAt={log.createdAt}
          recordedBy={log.actor?.name ?? null}
          source={auditSourceLabelMap[log.source]}
          ipAddress={log.ipAddress}
          immutable={log.isImmutable}
        />

        {log.patient && (
          <section className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <h3 className="text-sm font-semibold text-slate-900">
              Pasien Terkait
            </h3>

            <dl className="mt-3 grid gap-3 sm:grid-cols-2">
              <div>
                <dt className="text-xs text-slate-500">Nama Pasien</dt>

                <dd className="mt-1 font-medium text-slate-900">
                  {log.patient.fullName}
                </dd>
              </div>

              <div>
                <dt className="text-xs text-slate-500">Patient ID</dt>

                <dd className="mt-1 break-all font-medium text-slate-900">
                  {log.patient.id}
                </dd>
              </div>
            </dl>
          </section>
        )}

        <div className="grid gap-6 xl:grid-cols-2">
          <SnapshotView
            title="Before Data"
            snapshot={log.beforeData}
            emptyMessage="Tidak ada snapshot sebelumnya untuk action ini."
          />

          <SnapshotView
            title="After Data"
            snapshot={log.afterData}
            emptyMessage="Tidak ada snapshot sesudah action ini."
          />
        </div>

        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
          <p className="text-sm font-semibold text-amber-900">
            Record audit tidak dapat diubah
          </p>

          <p className="mt-1 text-xs leading-5 text-amber-800">
            Audit log bersifat append-only. Koreksi terhadap record klinis harus
            membuat event baru tanpa menghapus atau menimpa history sebelumnya.
          </p>
        </div>
      </div>
    </Modal>
  );
}
