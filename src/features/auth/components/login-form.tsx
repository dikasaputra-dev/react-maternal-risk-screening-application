import { useForm } from "react-hook-form";
import { useNavigate, useSearchParams } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { FormErrorSummary } from "@/components/ui/form-error-summary";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/use-toast";
import { useApiFormErrors } from "@/features/api-errors/hooks/use-api-form-errors";

import { useLogin } from "../hooks/use-login";
import type { LoginAccountType, LoginFormValues } from "../types/auth.type";
import { getSafeReturnTo } from "../utils/auth-redirect";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const NIM_PATTERN = /^\d{6,20}$/;

export function LoginForm() {
  const navigate = useNavigate();

  const [searchParams] = useSearchParams();

  const { showToast } = useToast();

  const loginMutation = useLogin();

  const {
    register,
    handleSubmit,
    reset,
    watch,

    formState: { errors },
  } = useForm<LoginFormValues>({
    mode: "onSubmit",

    defaultValues: {
      loginAs: "nurse",
      identifier: "",
      password: "",
    },
  });

  const {
    formErrors,

    applyError,
    getFieldError,

    clearAllErrors,
    clearFieldError,
  } = useApiFormErrors<"identifier" | "password">();

  const loginAs = watch("loginAs");

  const identifierLabel = loginAs === "nurse" ? "NIM" : "Email";

  const identifierPlaceholder =
    loginAs === "nurse" ? "Masukkan NIM" : "Masukkan email admin";

  const handleAccountTypeChange = (nextLoginAs: LoginAccountType) => {
    if (nextLoginAs === loginAs) {
      return;
    }

    clearAllErrors();

    reset({
      loginAs: nextLoginAs,

      identifier: "",
      password: "",
    });
  };

  const validateIdentifier = (value: string) => {
    const normalizedValue = value.trim();

    if (!normalizedValue) {
      return `${identifierLabel} wajib diisi.`;
    }

    if (loginAs === "nurse" && !NIM_PATTERN.test(normalizedValue)) {
      return "NIM harus berupa 6–20 digit angka.";
    }

    if (loginAs === "admin" && !EMAIL_PATTERN.test(normalizedValue)) {
      return "Format email tidak valid.";
    }

    return true;
  };

  const handleLogin = async (values: LoginFormValues) => {
    clearAllErrors();

    try {
      const result = await loginMutation.mutateAsync(values);

      showToast({
        type: "success",

        title: "Login berhasil",

        description: `Selamat datang, ${result.user.name}.`,
      });

      const returnTo = getSafeReturnTo(searchParams.get("returnTo"));

      navigate(returnTo, {
        replace: true,
      });
    } catch (error) {
      applyError(error, {
        nim: "identifier",
        email: "identifier",
        identifier: "identifier",
        password: "password",
      });
    }
  };

  const identifierError =
    errors.identifier?.message ?? getFieldError("identifier");

  const passwordError = errors.password?.message ?? getFieldError("password");

  return (
    <form onSubmit={handleSubmit(handleLogin)} className="space-y-5" noValidate>
      <input type="hidden" {...register("loginAs")} />

      <div
        role="group"
        aria-label="Pilih jenis akun"
        className="grid grid-cols-2 rounded-xl bg-slate-100 p-1"
      >
        <button
          type="button"
          aria-pressed={loginAs === "nurse"}
          onClick={() => handleAccountTypeChange("nurse")}
          className={[
            "h-10 rounded-lg px-3 text-sm font-semibold transition",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500",
            loginAs === "nurse"
              ? "bg-white text-blue-700 shadow-sm"
              : "text-slate-500 hover:text-slate-900",
          ].join(" ")}
        >
          Nurse
        </button>

        <button
          type="button"
          aria-pressed={loginAs === "admin"}
          onClick={() => handleAccountTypeChange("admin")}
          className={[
            "h-10 rounded-lg px-3 text-sm font-semibold transition",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500",
            loginAs === "admin"
              ? "bg-white text-blue-700 shadow-sm"
              : "text-slate-500 hover:text-slate-900",
          ].join(" ")}
        >
          Admin
        </button>
      </div>

      <div>
        <Input
          label={identifierLabel}
          type={loginAs === "admin" ? "email" : "text"}
          inputMode={loginAs === "nurse" ? "numeric" : "email"}
          autoComplete={loginAs === "admin" ? "email" : "username"}
          placeholder={identifierPlaceholder}
          aria-invalid={Boolean(identifierError)}
          {...register("identifier", {
            validate: validateIdentifier,

            onChange: () => {
              clearFieldError("identifier");
            },
          })}
        />

        {identifierError && (
          <p role="alert" className="mt-1.5 text-sm text-red-600">
            {identifierError}
          </p>
        )}
      </div>

      <div>
        <Input
          label="Password"
          type="password"
          autoComplete="current-password"
          placeholder="Masukkan password"
          aria-invalid={Boolean(passwordError)}
          {...register("password", {
            required: "Password wajib diisi.",

            minLength: {
              value: 6,

              message: "Password minimal 6 karakter.",
            },

            onChange: () => {
              clearFieldError("password");
            },
          })}
        />

        {passwordError && (
          <p role="alert" className="mt-1.5 text-sm text-red-600">
            {passwordError}
          </p>
        )}
      </div>

      <FormErrorSummary messages={formErrors} title="Login gagal" />

      <Button
        type="submit"
        className="w-full"
        disabled={loginMutation.isPending}
      >
        {loginMutation.isPending
          ? "Memproses..."
          : `Login sebagai ${loginAs === "nurse" ? "Nurse" : "Admin"}`}
      </Button>

      <p className="text-center text-xs leading-5 text-slate-500">
        Gunakan akun yang telah terdaftar. Jangan membagikan password kepada
        pengguna lain.
      </p>
    </form>
  );
}
