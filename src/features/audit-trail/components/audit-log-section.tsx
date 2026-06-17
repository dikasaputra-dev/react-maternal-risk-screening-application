import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ErrorState } from "@/components/ui/error-state";
import { TableSkeleton } from "@/components/ui/table-skeleton";

import { AuditLogDetailModal } from "./audit-log-detail-modal";
import { AuditLogFilters } from "./audit-log-filters";
import { AuditLogPagination } from "./audit-log-pagination";
import { AuditLogTable } from "./audit-log-table";
import { useAuditLogSearchParams } from "../hooks/use-audit-log-search-params";
import { useAuditLogs } from "../hooks/use-audit-logs";
import type { AuditLog } from "../types/audit-log.type";

type AuditLogSectionProps = {
  patientId?: string;

  title: string;
  description: string;

  showPatientColumn?: boolean;
};

export function AuditLogSection({
  patientId,
  title,
  description,
  showPatientColumn = true,
}: AuditLogSectionProps) {
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);

  const { filters, page, applyFilters, setPage, resetFilters } =
    useAuditLogSearchParams();

  const auditLogsQuery = useAuditLogs({
    patientId,

    search: filters.search || undefined,

    action: filters.action === "all" ? undefined : filters.action,

    modelName: filters.modelName === "all" ? undefined : filters.modelName,

    page,

    pageSize: filters.pageSize,
  });

  const formKey = [
    filters.search,
    filters.action,
    filters.modelName,
    filters.pageSize,
  ].join("-");

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>{title}</CardTitle>

          <CardDescription>{description}</CardDescription>
        </CardHeader>

        <CardContent>
          <div className="space-y-6">
            <AuditLogFilters
              values={filters}
              formKey={formKey}
              onApply={applyFilters}
              onReset={resetFilters}
            />

            {auditLogsQuery.isLoading ? (
              <TableSkeleton
                rows={filters.pageSize}
                columns={showPatientColumn ? 8 : 7}
              />
            ) : auditLogsQuery.isError ? (
              <ErrorState
                title="Audit log gagal dimuat"
                description="Terjadi kesalahan saat mengambil immutable event history."
                action={
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => auditLogsQuery.refetch()}
                  >
                    Coba Lagi
                  </Button>
                }
              />
            ) : (
              <>
                <AuditLogTable
                  logs={auditLogsQuery.data?.data ?? []}
                  showPatientColumn={showPatientColumn}
                  onViewDetail={setSelectedLog}
                />

                {auditLogsQuery.data && (
                  <AuditLogPagination
                    currentPage={auditLogsQuery.data.pagination.currentPage}
                    totalPages={auditLogsQuery.data.pagination.totalPages}
                    count={auditLogsQuery.data.pagination.count}
                    pageSize={auditLogsQuery.data.pagination.pageSize}
                    onPageChange={setPage}
                  />
                )}
              </>
            )}

            <div className="rounded-2xl border border-blue-200 bg-blue-50 p-4">
              <p className="text-sm font-semibold text-blue-950">
                Append-only history
              </p>

              <p className="mt-1 text-xs leading-5 text-blue-800">
                Setiap perubahan harus membuat audit event baru. History lama
                tidak boleh ditimpa atau dihapus oleh frontend.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {selectedLog && (
        <AuditLogDetailModal
          open
          log={selectedLog}
          onClose={() => setSelectedLog(null)}
        />
      )}
    </>
  );
}
