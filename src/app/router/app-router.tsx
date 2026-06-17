import { Navigate, createBrowserRouter } from "react-router-dom";

import { ProtectedRoute } from "@/components/layout/protected-route";
import { PatientWorkflowLayout } from "@/features/patients/components/patient-workflow-layout";
import { DashboardLayout } from "@/layouts/dashboard-layout";
import { PublicLayout } from "@/layouts/public-layout";
import { AuditLogsPage } from "@/pages/audit-logs-page";
import { ClinicalActionsPage } from "@/pages/clinical-actions-page";
import { DashboardPage } from "@/pages/dashboard-page";
import { DeliveryOutcomePage } from "@/pages/delivery-outcome-page";
import { InitialScreeningPage } from "@/pages/initial-screening-page";
import { LaborMonitoringPage } from "@/pages/labor-monitoring-page";
import { LoginPage } from "@/pages/login-page";
import { MonitoringPage } from "@/pages/monitoring-page";
import { NewbornOutcomePage } from "@/pages/newborn-outcome-page";
import { PatientClinicalReportPage } from "@/pages/patient-clinical-report-page";
import { PatientJourneyPage } from "@/pages/patient-journey-page";
import { PatientRecordHistoryPage } from "@/pages/patient-record-history-page";
import { PatientsPage } from "@/pages/patients-page";
import { ReportsPage } from "@/pages/reports-page";

export const appRouter = createBrowserRouter([
  {
    element: <PublicLayout />,

    children: [
      {
        path: "/login",
        element: <LoginPage />,
      },
    ],
  },

  {
    element: (
      <ProtectedRoute
        allowedRoles={["nurse", "admin"]}
        requiredPermissions={["view_dashboard"]}
      />
    ),

    children: [
      {
        element: <DashboardLayout />,

        children: [
          {
            path: "/dashboard",
            element: <DashboardPage />,
          },

          {
            path: "/patients",
            element: <PatientsPage />,
          },

          {
            path: "/monitoring",
            element: <MonitoringPage />,
          },

          {
            path: "/reports",
            element: <ReportsPage />,
          },

          {
            path: "/patients/:patientId",

            element: <PatientWorkflowLayout />,

            children: [
              {
                index: true,
                element: <PatientJourneyPage />,
              },

              {
                path: "screening",
                element: <InitialScreeningPage />,
              },

              {
                path: "monitoring",
                element: <LaborMonitoringPage />,
              },

              {
                path: "actions",
                element: <ClinicalActionsPage />,
              },

              {
                path: "delivery-outcome",

                element: <DeliveryOutcomePage />,
              },

              {
                path: "newborn-outcome",

                element: <NewbornOutcomePage />,
              },

              {
                path: "history",
                element: <PatientRecordHistoryPage />,
              },
            ],
          },
        ],
      },

      {
        path: "/patients/:patientId/report",

        element: <PatientClinicalReportPage />,
      },
    ],
  },

  {
    element: (
      <ProtectedRoute
        allowedRoles={["admin"]}
        requiredPermissions={["view_audit_logs"]}
      />
    ),

    children: [
      {
        element: <DashboardLayout />,

        children: [
          {
            path: "/admin/audit-logs",

            element: <AuditLogsPage />,
          },
        ],
      },
    ],
  },

  {
    path: "/",

    element: <Navigate to="/dashboard" replace />,
  },

  {
    path: "*",

    element: <Navigate to="/dashboard" replace />,
  },
]);
