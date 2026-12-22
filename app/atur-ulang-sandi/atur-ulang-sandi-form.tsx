"use client";

import { Lock } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";

const MIN_PASSWORD_LENGTH = 8;

export function AturUlangSandiForm() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<{
    password?: string;
    confirm?: string;
    form?: string;
  }>({});
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: typeof errors = {};

    if (!password) {
      nextErrors.password = "Kata sandi baru wajib diisi.";
    } else if (password.length < MIN_PASSWORD_LENGTH) {
      nextErrors.password = `Kata sandi minimal ${MIN_PASSWORD_LENGTH} karakter.`;
    }

    if (!confirm) {
      nextErrors.confirm = "Ulangi kata sandi baru.";
    } else if (confirm !== password) {
      nextErrors.confirm = "Kata sandi belum sama.";
    }

    if (nextErrors.password || nextErrors.confirm) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);

    const supabase = createClient();
    const { error } = await supabase.auth.updateUser({ password });

    if (error) {
      const lower = error.message.toLowerCase();
      setErrors({
        form:
          lower.includes("same password") || lower.includes("different from")
            ? "Kata sandi baru harus berbeda dari yang lama."
            : "Gagal memperbarui kata sandi. Coba minta tautan pemulihan baru.",
      });
      setSubmitting(false);
      return;
    }

    await supabase.auth.signOut();
    router.replace("/masuk?reset=berhasil");
    router.refresh();
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="mt-5">
      {errors.form ? (
        <p
          role="alert"
          className="mb-4 rounded-jb-md border-2 border-jb-danger bg-jb-blush-50 px-4 py-3 text-sm font-bold text-jb-danger"
        >
          {errors.form}
        </p>
      ) : null}

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="sandi-baru"
          className="font-body text-sm font-extrabold leading-none text-jb-cocoa-700"
        >
          Kata sandi baru
        </label>
        <div className="relative">
          <Lock
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 top-[15px] h-[22px] w-[22px] text-jb-cocoa-500"
            strokeWidth={2}
          />
          <input
            id="sandi-baru"
            name="new-password"
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(event) => {
              setPassword(event.target.value);
              if (errors.password) setErrors((prev) => ({ ...prev, password: undefined }));
            }}
            aria-invalid={errors.password ? true : undefined}
            aria-describedby={errors.password ? "sandi-baru-error" : undefined}
            className={`h-[52px] w-full rounded-jb-lg border-2 bg-white pl-[46px] pr-4 font-body text-base font-semibold leading-6 text-jb-cocoa-900 focus:border-jb-cocoa-900 focus:shadow-[0_0_0_4px_#FFC8D8] focus:outline-none ${
              errors.password ? "border-jb-danger" : "border-jb-line"
            }`}
          />
        </div>
        {errors.password ? (
          <p id="sandi-baru-error" className="font-body text-sm font-bold text-jb-danger">
            {errors.password}
          </p>
        ) : null}
      </div>

      <div className="mt-4 flex flex-col gap-1.5">
        <label
          htmlFor="sandi-ulang"
          className="font-body text-sm font-extrabold leading-none text-jb-cocoa-700"
        >
          Ulangi kata sandi baru
        </label>
        <div className="relative">
          <Lock
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 top-[15px] h-[22px] w-[22px] text-jb-cocoa-500"
            strokeWidth={2}
          />
          <input
            id="sandi-ulang"
            name="confirm-password"
            type="password"
            autoComplete="new-password"
            value={confirm}
            onChange={(event) => {
              setConfirm(event.target.value);
              if (errors.confirm) setErrors((prev) => ({ ...prev, confirm: undefined }));
            }}
            aria-invalid={errors.confirm ? true : undefined}
            aria-describedby={errors.confirm ? "sandi-ulang-error" : undefined}
            className={`h-[52px] w-full rounded-jb-lg border-2 bg-white pl-[46px] pr-4 font-body text-base font-semibold leading-6 text-jb-cocoa-900 focus:border-jb-cocoa-900 focus:shadow-[0_0_0_4px_#FFC8D8] focus:outline-none ${
              errors.confirm ? "border-jb-danger" : "border-jb-line"
            }`}
          />
        </div>
        {errors.confirm ? (
          <p id="sandi-ulang-error" className="font-body text-sm font-bold text-jb-danger">
            {errors.confirm}
          </p>
        ) : null}
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="mt-5 flex h-14 w-full items-center justify-center gap-2 rounded-full border-2 border-jb-rose-600 bg-jb-rose-600 font-display text-lg font-semibold leading-none text-white shadow-jb-press hover:border-jb-rose-700 hover:bg-jb-rose-700 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-jb-cocoa-900 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {submitting ? "Menyimpan…" : "Simpan kata sandi"}
      </button>
    </form>
  );
}
