import { Badge } from "@/components/ui/badge";
import { formatDateTime } from "@/lib/date";

type ClinicalRecordProvenanceProps = {
  recordId: string | null;
  recordType: string;

  recordedAt: string;
  recordedBy: string | null;

  source: string;

  ipAddress?: string | null;

  immutable?: boolean;
  compact?: boolean;
};

export function ClinicalRecordProvenance({
  recordId,
  recordType,
  recordedAt,
  recordedBy,
  source,
  ipAddress = null,
  immutable = true,
  compact = false,
}: ClinicalRecordProvenanceProps) {
  if (compact) {
    return (
      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-500">
        <span>
          Record:{" "}
          <span className="font-medium text-slate-700">{recordType}</span>
        </span>

        <span>
          Sumber: <span className="font-medium text-slate-700">{source}</span>
        </span>

        <span>
          Dicatat oleh{" "}
          <span className="font-medium text-slate-700">
            {recordedBy ?? "Sistem"}
          </span>
        </span>

        <span>{formatDateTime(recordedAt)}</span>

        {immutable && <Badge variant="success">Immutable</Badge>}
      </div>
    );
  }

  return (
    <section className="rounded-xl border border-[#BFE3DF] bg-[#EFF8F7] p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h3 className="text-sm font-semibold text-[#174F49]">
            Clinical Record Provenance
          </h3>

          <p className="mt-1 text-xs leading-5 text-[#23736C]">
            Metadata asal record untuk kebutuhan penelusuran dan audit.
          </p>
        </div>

        {immutable && <Badge variant="success">Immutable</Badge>}
      </div>

      <dl className="mt-4 grid gap-3 sm:grid-cols-2">
        <div>
          <dt className="text-xs text-[#23736C]">Jenis Record</dt>

          <dd className="mt-1 text-sm font-semibold text-[#174F49]">
            {recordType}
          </dd>
        </div>

        <div>
          <dt className="text-xs text-[#23736C]">Record ID</dt>

          <dd className="mt-1 break-all text-sm font-semibold text-[#174F49]">
            {recordId ?? "Tidak tersedia"}
          </dd>
        </div>

        <div>
          <dt className="text-xs text-[#23736C]">Sumber</dt>

          <dd className="mt-1 text-sm font-semibold text-[#174F49]">
            {source}
          </dd>
        </div>

        <div>
          <dt className="text-xs text-[#23736C]">Dicatat Oleh</dt>

          <dd className="mt-1 text-sm font-semibold text-[#174F49]">
            {recordedBy ?? "Sistem"}
          </dd>
        </div>

        <div>
          <dt className="text-xs text-[#23736C]">Waktu Pencatatan</dt>

          <dd className="mt-1 text-sm font-semibold text-[#174F49]">
            {formatDateTime(recordedAt)}
          </dd>
        </div>

        <div>
          <dt className="text-xs text-[#23736C]">IP Address</dt>

          <dd className="mt-1 text-sm font-semibold text-[#174F49]">
            {ipAddress ?? "Tidak tersedia"}
          </dd>
        </div>
      </dl>
    </section>
  );
}
