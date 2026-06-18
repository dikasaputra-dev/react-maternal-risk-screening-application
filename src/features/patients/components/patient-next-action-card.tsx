import { Link } from "react-router-dom";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ApiErrorState } from "@/components/ui/api-error-state";
import { TableSkeleton } from "@/components/ui/table-skeleton";

import { usePatientWorkflow } from "../hooks/use-patient-workflow";
import { getPatientNextAction } from "../utils/patient-next-action";

type PatientNextActionCardProps = {
  patientId: string;
};

export function PatientNextActionCard({
  patientId,
}: PatientNextActionCardProps) {
  const workflowQuery = usePatientWorkflow(patientId);

  if (workflowQuery.isLoading) {
    return <TableSkeleton rows={1} columns={2} />;
  }

  if (workflowQuery.isError || !workflowQuery.data) {
    return (
      <ApiErrorState
        error={workflowQuery.error}
        onRetry={() => {
          void workflowQuery.refetch();
        }}
      />
    );
  }

  const nextAction = getPatientNextAction(patientId, workflowQuery.data);

  const isCompleted = nextAction.status === "completed";

  return (
    <Card className={isCompleted ? "border-emerald-200" : "border-blue-200"}>
      <CardHeader>
        <div className="flex items-start gap-3">
          <div
            className={[
              "mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
              isCompleted
                ? "bg-emerald-100 text-emerald-700"
                : "bg-blue-100 text-blue-700",
            ].join(" ")}
          >
            {isCompleted ? (
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="h-5 w-5"
              >
                <circle cx="12" cy="12" r="9" />

                <path d="m8 12 3 3 5-6" />
              </svg>
            ) : (
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="h-5 w-5"
              >
                <path d="M5 12h14" />
                <path d="m13 6 6 6-6 6" />
              </svg>
            )}
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              {isCompleted ? "Status Pelayanan" : "Langkah Berikutnya"}
            </p>

            <CardTitle className="mt-1">{nextAction.title}</CardTitle>

            <CardDescription className="mt-1">
              {nextAction.description}
            </CardDescription>
          </div>
        </div>
      </CardHeader>

      {nextAction.actionRoute && nextAction.actionLabel && (
        <CardContent>
          <div className="flex justify-end">
            <Link
              to={nextAction.actionRoute}
              className="inline-flex h-10 items-center justify-center rounded-xl bg-blue-600 px-4 text-sm font-medium text-white transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
            >
              {nextAction.actionLabel}
            </Link>
          </div>
        </CardContent>
      )}
    </Card>
  );
}
