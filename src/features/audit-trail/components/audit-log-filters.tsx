import type { FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";

import {
  auditActionFilterOptions,
  auditModelFilterOptions,
  auditPageSizeOptions,
} from "../constants/audit-log-config";
import type {
  AuditActionFilter,
  AuditLogFilterValues,
  AuditModelFilter,
} from "../types/audit-log.type";

type AuditLogFiltersProps = {
  values: AuditLogFilterValues;
  formKey: string;

  onApply: (values: AuditLogFilterValues) => void;

  onReset: () => void;
};

export function AuditLogFilters({
  values,
  formKey,
  onApply,
  onReset,
}: AuditLogFiltersProps) {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);

    onApply({
      search: String(formData.get("search") ?? ""),

      action: String(formData.get("action") ?? "all") as AuditActionFilter,

      modelName: String(formData.get("modelName") ?? "all") as AuditModelFilter,

      pageSize: Number(formData.get("pageSize") ?? 10),
    });
  };

  const activeFilterCount = [
    Boolean(values.search),
    values.action !== "all",
    values.modelName !== "all",
    values.pageSize !== 10,
  ].filter(Boolean).length;

  return (
    <form
      key={formKey}
      onSubmit={handleSubmit}
      className="rounded-2xl border border-slate-200 bg-slate-50 p-4"
    >
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-[minmax(220px,1fr)_180px_220px_140px_auto]">
        <Input
          id="auditSearch"
          name="search"
          label="Cari Audit Log"
          placeholder="Pasien, user, object ID..."
          defaultValue={values.search}
        />

        <Select
          id="auditAction"
          name="action"
          label="Action"
          options={auditActionFilterOptions}
          defaultValue={values.action}
        />

        <Select
          id="auditModelName"
          name="modelName"
          label="Jenis Record"
          options={auditModelFilterOptions}
          defaultValue={values.modelName}
        />

        <Select
          id="auditPageSize"
          name="pageSize"
          label="Per Halaman"
          options={auditPageSizeOptions}
          defaultValue={String(values.pageSize)}
        />

        <div className="flex items-end gap-2">
          <Button type="submit" className="flex-1">
            Terapkan
          </Button>

          <Button type="button" variant="outline" onClick={onReset}>
            Reset
          </Button>
        </div>
      </div>

      {activeFilterCount > 0 && (
        <p className="mt-3 text-xs text-slate-500">
          {activeFilterCount} filter aktif
        </p>
      )}
    </form>
  );
}
