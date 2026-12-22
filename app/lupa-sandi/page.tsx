import type { Metadata } from "next";
import { AuthCardLayout } from "@/components/auth/auth-card-layout";
import { LupaSandiForm } from "./lupa-sandi-form";

export const metadata: Metadata = {
  title: "Lupa Kata Sandi — Jejak Berdua",
};

export default function LupaSandiPage() {
  return (
    <AuthCardLayout
      headingId="judul-lupa-sandi"
      title="Lupa kata sandi?"
      subtitle="kami bantu kamu masuk lagi"
    >
      <LupaSandiForm />
    </AuthCardLayout>
  );
}
