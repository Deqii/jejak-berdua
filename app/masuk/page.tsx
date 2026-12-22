import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthCardLayout } from "@/components/auth/auth-card-layout";
import { MasukForm } from "./masuk-form";

export const metadata: Metadata = {
  title: "Masuk — Jejak Berdua",
};

export default function MasukPage() {
  return (
    <AuthCardLayout
      headingId="judul-masuk"
      title="Selamat datang kembali"
      subtitle="peta kenangan kita berdua"
    >
      <Suspense fallback={null}>
        <MasukForm />
      </Suspense>
    </AuthCardLayout>
  );
}
