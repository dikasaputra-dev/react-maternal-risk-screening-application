import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { LoginForm } from "@/features/auth/components/login-form";

export function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-6 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600 text-sm font-bold text-white shadow-sm">
            MC
          </div>

          <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-950">
            MaternityCare
          </h1>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            Sistem pencatatan dan skrining pasien bersalin.
          </p>
        </div>

        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle>Masuk ke aplikasi</CardTitle>

            <CardDescription>
              Nurse menggunakan NIM, sedangkan admin menggunakan email.
            </CardDescription>
          </CardHeader>

          <CardContent>
            <LoginForm />
          </CardContent>
        </Card>

        <p className="mt-6 text-center text-xs text-slate-400">
          Data pasien hanya boleh diakses oleh pengguna yang memiliki izin.
        </p>
      </div>
    </main>
  );
}
