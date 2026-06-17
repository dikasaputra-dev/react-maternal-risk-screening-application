import { useEffect } from "react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { LoginForm } from "@/features/auth/components/login-form";

export function LoginPage() {
  useEffect(() => {
    document.title = "Login | MaternityCare";
  }, []);

  return (
    <main className="min-h-screen bg-[#F8FAFC]">
      <div className="grid min-h-screen lg:grid-cols-[1fr_0.85fr]">
        <section className="hidden bg-[#23736C] p-10 text-white lg:flex lg:flex-col lg:justify-between">
          <div>
            <h1 className="text-2xl font-semibold">MaternityCare</h1>

            <p className="mt-2 max-w-sm text-sm leading-6 text-white/80">
              Sistem manajemen pasien bersalin untuk perawat dan admin.
            </p>
          </div>

          <div>
            <p className="text-sm font-medium text-white/75">
              Dashboard klinis
            </p>

            <h2 className="mt-3 max-w-xl text-4xl font-semibold leading-tight">
              Input cepat, informasi jelas, keputusan klinis lebih terarah.
            </h2>

            <p className="mt-4 max-w-lg text-sm leading-6 text-white/80">
              Kelola data pasien, skrining awal, pemantauan persalinan, luaran,
              dan audit aktivitas dalam alur yang rapi.
            </p>
          </div>

          <p className="text-sm text-white/75">
            Mode dummy frontend belum terhubung API.
          </p>
        </section>

        <section className="flex items-center justify-center p-6">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle>Masuk</CardTitle>

              <CardDescription>
                Gunakan akun perawat atau admin untuk membuka dashboard.
              </CardDescription>
            </CardHeader>

            <CardContent>
              <LoginForm />
            </CardContent>
          </Card>
        </section>
      </div>
    </main>
  );
}
