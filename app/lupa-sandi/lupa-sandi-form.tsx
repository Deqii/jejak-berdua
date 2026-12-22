"use client";

import { ArrowLeft, Mail } from "lucide-react";
import { useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function LupaSandiForm() {
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState<string | undefined>();
  const [formError, setFormError] = useState<string | undefined>();
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = email.trim();

    if (!trimmed) {
      setEmailError("Email wajib diisi.");
      return;
    }
    if (!EMAIL_PATTERN.test(trimmed)) {
      setEmailError("Format email belum benar.");
      return;
    }

    setEmailError(undefined);
    setFormError(undefined);
    setSubmitting(true);

    const supabase = createClient();
    const redirectTo = `${window.location.origin}/auth/confirm?type=recovery&next=/atur-ulang-sandi`;
    const { error } = await supabase.auth.resetPasswordForEmail(trimmed, {
      redirectTo,
    });

    setSubmitting(false);

    if (error) {
      const lower = error.message.toLowerCase();
      if (lower.includes("rate limit") || lower.includes("too many")) {
        setFormError("Terlalu banyak percobaan. Coba lagi beberapa saat lagi.");
      } else {
        setFormError("Gagal mengirim email pemulihan. Coba lagi sebentar lagi.");
      }
      return;
    }

    setSent(true);
  }

  if (sent) {
    return (
      <div className="mt-5">
        <p
          role="status"
          className="rounded-jb-md border-2 border-jb-mint-deep bg-jb-mint px-4 py-3 text-center font-body text-sm font-bold text-jb-mint-deep"
        >
          Kalau email itu terdaftar, tautan untuk mengatur ulang kata sandi sudah
          dikirim. Periksa kotak masuk atau folder spam kamu.
        </p>
        <a
          href="/masuk"
          className="mt-5 flex h-14 w-full items-center justify-center gap-2 rounded-full border-2 border-jb-rose-600 bg-jb-rose-600 font-display text-lg font-semibold leading-none text-white shadow-jb-press hover:border-jb-rose-700 hover:bg-jb-rose-700 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-jb-cocoa-900"
        >
          <ArrowLeft aria-hidden="true" className="h-[22px] w-[22px]" strokeWidth={2} />
          Kembali ke masuk
        </a>
      </div>
    );
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="mt-5">
      <p className="mb-5 font-body text-sm font-semibold leading-5 text-jb-cocoa-700">
        Masukkan email akunmu. Kami akan mengirim tautan untuk membuat kata sandi
        baru.
      </p>

      {formError ? (
        <p
          role="alert"
          className="mb-4 rounded-jb-md border-2 border-jb-danger bg-jb-blush-50 px-4 py-3 text-sm font-bold text-jb-danger"
        >
          {formError}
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
              if (emailError) setEmailError(undefined);
            }}
            aria-invalid={emailError ? true : undefined}
            aria-describedby={emailError ? "email-error" : undefined}
            className={`h-[52px] w-full rounded-jb-lg border-2 bg-white pl-[46px] pr-4 font-body text-base font-semibold leading-6 text-jb-cocoa-900 placeholder:text-jb-cocoa-500 focus:border-jb-cocoa-900 focus:shadow-[0_0_0_4px_#FFC8D8] focus:outline-none ${
              emailError ? "border-jb-danger" : "border-jb-line"
            }`}
          />
        </div>
        {emailError ? (
          <p id="email-error" className="font-body text-sm font-bold text-jb-danger">
            {emailError}
          </p>
        ) : null}
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="mt-5 flex h-14 w-full items-center justify-center gap-2 rounded-full border-2 border-jb-rose-600 bg-jb-rose-600 font-display text-lg font-semibold leading-none text-white shadow-jb-press hover:border-jb-rose-700 hover:bg-jb-rose-700 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-jb-cocoa-900 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {submitting ? "Mengirim…" : "Kirim tautan pemulihan"}
      </button>

      <a
        href="/masuk"
        className="mt-2 flex min-h-11 items-center justify-center gap-2 font-body text-sm font-bold leading-none text-jb-rose-700 hover:text-jb-rose-600 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-jb-cocoa-900"
      >
        <ArrowLeft aria-hidden="true" className="h-4 w-4" strokeWidth={2} />
        Kembali ke masuk
      </a>
    </form>
  );
}
