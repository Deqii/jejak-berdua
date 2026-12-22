"use client";

import { Eye, EyeOff, Heart, Lock, Mail } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";

type FieldErrors = {
  email?: string;
  password?: string;
  form?: string;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function mapAuthError(message: string) {
  const lower = message.toLowerCase();
  if (lower.includes("invalid login credentials")) {
    return "Email atau kata sandi salah.";
  }
  if (lower.includes("email not confirmed")) {
    return "Email belum dikonfirmasi.";
  }
  if (lower.includes("rate limit") || lower.includes("too many")) {
    return "Terlalu banyak percobaan. Coba lagi beberapa saat lagi.";
  }
  return "Gagal masuk. Coba lagi sebentar lagi.";
}

function safeNextPath(value: string | null) {
  if (!value || !value.startsWith("/") || value.startsWith("//")) {
    return "/";
  }
  return value;
}

export function MasukForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);

  const linkError = searchParams.get("galat") === "tautan";
  const resetSuccess = searchParams.get("reset") === "berhasil";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors: FieldErrors = {};
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      nextErrors.email = "Email wajib diisi.";
    } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
      nextErrors.email = "Format email belum benar.";
    }

    if (!password) {
      nextErrors.password = "Kata sandi wajib diisi.";
    }

    if (nextErrors.email || nextErrors.password) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);

    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({
      email: trimmedEmail,
      password,
    });

    if (error) {
      setErrors({ password: mapAuthError(error.message) });
      setSubmitting(false);
      return;
    }

    const next = safeNextPath(searchParams.get("next"));
    router.replace(next);
    router.refresh();
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="mt-5">
      {linkError ? (
        <p
          role="alert"
          className="mb-4 rounded-jb-md border-2 border-jb-danger bg-jb-blush-50 px-4 py-3 text-sm font-bold text-jb-danger"
        >
          Tautan pemulihan tidak valid atau sudah kedaluwarsa. Coba minta tautan
          baru.
        </p>
      ) : null}
      {resetSuccess ? (
        <p
          role="status"
          className="mb-4 rounded-jb-md border-2 border-jb-mint-deep bg-jb-mint px-4 py-3 text-sm font-bold text-jb-mint-deep"
        >
          Kata sandi berhasil diperbarui. Silakan masuk dengan kata sandi baru.
        </p>
      ) : null}

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="email"
          className="font-body text-sm font-extrabold leading-none text-jb-cocoa-700"
        >
          Email
        </label>
        <div className="relative">
          <Mail
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 top-[15px] h-[22px] w-[22px] text-jb-cocoa-500"
            strokeWidth={2}
          />
          <input
            id="email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder="nama@email.com"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
            }}
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={errors.email ? "email-error" : undefined}
            className={`h-[52px] w-full rounded-jb-lg border-2 bg-white pl-[46px] pr-4 font-body text-base font-semibold leading-6 text-jb-cocoa-900 placeholder:text-jb-cocoa-500 focus:border-jb-cocoa-900 focus:shadow-[0_0_0_4px_#FFC8D8] focus:outline-none ${
              errors.email ? "border-jb-danger" : "border-jb-line"
            }`}
          />
        </div>
        {errors.email ? (
          <p id="email-error" className="font-body text-sm font-bold text-jb-danger">
            {errors.email}
          </p>
        ) : null}
      </div>

      <div className="mt-4 flex flex-col gap-1.5">
        <label
          htmlFor="sandi"
          className="font-body text-sm font-extrabold leading-none text-jb-cocoa-700"
        >
          Kata sandi
        </label>
        <div className="relative">
          <Lock
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 top-[15px] h-[22px] w-[22px] text-jb-cocoa-500"
            strokeWidth={2}
          />
          <input
            id="sandi"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            placeholder="Kata sandi"
            value={password}
            onChange={(event) => {
              setPassword(event.target.value);
              if (errors.password) {
                setErrors((prev) => ({ ...prev, password: undefined }));
              }
            }}
            aria-invalid={errors.password ? true : undefined}
            aria-describedby={errors.password ? "sandi-error" : undefined}
            className={`h-[52px] w-full rounded-jb-lg border-2 bg-white pl-[46px] pr-[52px] font-body text-base font-semibold leading-6 text-jb-cocoa-900 placeholder:text-jb-cocoa-500 focus:border-jb-cocoa-900 focus:shadow-[0_0_0_4px_#FFC8D8] focus:outline-none ${
              errors.password ? "border-jb-danger" : "border-jb-line"
            }`}
          />
          <button
            type="button"
            onClick={() => setShowPassword((value) => !value)}
            aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
            aria-pressed={showPassword}
            className="absolute right-1 top-1 flex h-11 w-11 items-center justify-center rounded-full text-jb-cocoa-700 hover:bg-jb-blush-50 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-jb-cocoa-900"
          >
            {showPassword ? (
              <EyeOff aria-hidden="true" className="h-[22px] w-[22px]" strokeWidth={2} />
            ) : (
              <Eye aria-hidden="true" className="h-[22px] w-[22px]" strokeWidth={2} />
            )}
          </button>
        </div>
        {errors.password ? (
          <p id="sandi-error" className="font-body text-sm font-bold text-jb-danger">
            {errors.password}
          </p>
        ) : null}
      </div>

      <div className="mt-1 flex justify-end">
        <a
          href="/lupa-sandi"
          className="inline-flex min-h-11 items-center font-body text-sm font-bold leading-none text-jb-rose-700 hover:text-jb-rose-600 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-jb-cocoa-900"
        >
          Lupa kata sandi?
        </a>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="mt-1 flex h-14 w-full items-center justify-center gap-2 rounded-full border-2 border-jb-rose-600 bg-jb-rose-600 font-display text-lg font-semibold leading-none text-white shadow-jb-press hover:border-jb-rose-700 hover:bg-jb-rose-700 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-jb-cocoa-900 disabled:cursor-not-allowed disabled:opacity-70"
      >
        <Heart aria-hidden="true" className="h-[22px] w-[22px]" strokeWidth={2} />
        {submitting ? "Memeriksa…" : "Masuk"}
      </button>

      <p className="mt-5 flex items-center justify-center gap-1.5 font-body text-[13px] font-semibold leading-[18px] text-jb-cocoa-500">
        <Lock aria-hidden="true" className="h-4 w-4 shrink-0" strokeWidth={2} />
        Hanya untuk kita berdua. Pendaftaran ditutup.
      </p>
    </form>
  );
}
