import { Link } from "react-router-dom";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export function AccessDeniedState() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] p-4">
      <Card className="w-full max-w-lg">
        <CardHeader>
          <CardTitle>Akses Ditolak</CardTitle>

          <CardDescription>
            Akun Anda berhasil diautentikasi, tetapi tidak memiliki role atau
            permission untuk membuka halaman ini.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
            <p className="text-sm leading-6 text-amber-800">
              Hubungi administrator apabila akses ini seharusnya tersedia untuk
              akun Anda.
            </p>
          </div>

          <Link
            to="/dashboard"
            replace
            className="mt-5 inline-flex min-h-10 items-center justify-center rounded-lg bg-[#23736C] px-4 text-sm font-medium text-white transition hover:bg-[#1d5f59] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#23736C] focus-visible:ring-offset-2"
          >
            Kembali ke Dashboard
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
