import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDateTime } from "@/lib/date";

import {
  auditActionConfig,
  auditModelLabelMap,
  auditSourceLabelMap,
} from "../constants/audit-log-config";
import type { AuditLog } from "../types/audit-log.type";

type AuditLogTableProps = {
  logs: AuditLog[];

  showPatientColumn?: boolean;

  onViewDetail: (
    log: AuditLog,
  ) => void;
};

export function AuditLogTable({
  logs,
  showPatientColumn = true,
  onViewDetail,
}: AuditLogTableProps) {
  if (logs.length === 0) {
    return (
      <EmptyState
        title="Audit log tidak ditemukan"
        description="Tidak ada audit log yang sesuai dengan filter yang dipilih."
      />
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Waktu</TableHead>
          <TableHead>Action</TableHead>
          <TableHead>Jenis Record</TableHead>

          {showPatientColumn && (
            <TableHead>Pasien</TableHead>
          )}

          <TableHead>Actor</TableHead>
          <TableHead>Sumber</TableHead>
          <TableHead>Status</TableHead>

          <TableHead className="text-right">
            Detail
          </TableHead>
        </TableRow>
      </TableHeader>

      <TableBody>
        {logs.map((log) => {
          const actionConfig =
            auditActionConfig[
              log.action
            ];

          return (
            <TableRow key={log.id}>
              <TableCell>
                <div className="min-w-36 text-sm text-slate-600">
                  {formatDateTime(
                    log.createdAt,
                  )}
                </div>
              </TableCell>

              <TableCell>
                <Badge
                  variant={
                    actionConfig.badgeVariant
                  }
                >
                  {actionConfig.label}
                </Badge>
              </TableCell>

              <TableCell>
                <div className="min-w-40">
                  <p className="font-medium text-slate-900">
                    {
                      auditModelLabelMap[
                        log.modelName
                      ]
                    }
                  </p>

                  <p className="mt-1 max-w-48 truncate text-xs text-slate-500">
                    ID:{" "}
                    {log.objectId ??
                      "Tidak tersedia"}
                  </p>
                </div>
              </TableCell>

              {showPatientColumn && (
                <TableCell>
                  {log.patient ? (
                    <div className="min-w-40">
                      <p className="font-medium text-slate-900">
                        {
                          log.patient
                            .fullName
                        }
                      </p>

                      <p className="mt-1 max-w-48 truncate text-xs text-slate-500">
                        {
                          log.patient
                            .id
                        }
                      </p>
                    </div>
                  ) : (
                    <span className="text-sm text-slate-400">
                      —
                    </span>
                  )}
                </TableCell>
              )}

              <TableCell>
                <div className="min-w-32">
                  <p className="font-medium text-slate-900">
                    {log.actor?.name ??
                      "Sistem"}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    {log.actor?.role ??
                      "system"}
                  </p>
                </div>
              </TableCell>

              <TableCell>
                <span className="text-sm text-slate-600">
                  {
                    auditSourceLabelMap[
                      log.source
                    ]
                  }
                </span>
              </TableCell>

              <TableCell>
                <Badge variant="success">
                  Immutable
                </Badge>
              </TableCell>

              <TableCell>
                <div className="flex justify-end">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      onViewDetail(log)
                    }
                  >
                    Lihat
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
