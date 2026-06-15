import { cn } from "@/lib/utils";

import { clinicalAlertConfig } from "../constants/clinical-alert-config";
import type { ClinicalAlert } from "../types/clinical-alert.type";

type ClinicalAlertIndicatorsProps = {
  alerts: ClinicalAlert[];
  maxVisible?: number;
  compact?: boolean;
};

export function ClinicalAlertIndicators({
  alerts,
  maxVisible = 2,
  compact = false,
}: ClinicalAlertIndicatorsProps) {
  if (alerts.length === 0) {
    return <span className="text-xs text-slate-500">Tidak ada indikator</span>;
  }

  const visibleAlerts = alerts.slice(0, maxVisible);

  const hiddenAlertCount = Math.max(alerts.length - visibleAlerts.length, 0);

  return (
    <div className="flex max-w-72 flex-wrap gap-1.5">
      {visibleAlerts.map((alert) => {
        const config = clinicalAlertConfig[alert.code];

        return (
          <span
            key={alert.code}
            title={alert.description}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border font-medium",
              compact ? "px-2 py-1 text-[11px]" : "px-2.5 py-1 text-xs",
              config.indicatorClassName,
            )}
          >
            <span
              aria-hidden="true"
              className={cn("h-1.5 w-1.5 rounded-full", config.dotClassName)}
            />

            {alert.label}
          </span>
        );
      })}

      {hiddenAlertCount > 0 && (
        <span
          title={`${hiddenAlertCount} indikator tambahan`}
          className={cn(
            "inline-flex items-center rounded-full border border-slate-200 bg-slate-50 font-medium text-slate-600",
            compact ? "px-2 py-1 text-[11px]" : "px-2.5 py-1 text-xs",
          )}
        >
          +{hiddenAlertCount}
        </span>
      )}
    </div>
  );
}
