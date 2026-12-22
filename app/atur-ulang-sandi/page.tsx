import type { Metadata } from "next";
import { AuthCardLayout } from "@/components/auth/auth-card-layout";
import { AturUlangSandiForm } from "./atur-ulang-sandi-form";

export const metadata: Metadata = {
  title: "Atur Ulang Kata Sandi — Jejak Berdua",
};

export default function AturUlangSandiPage() {
  return (
    <AuthCardLayout
      headingId="judul-atur-ulang-sandi"
      title="Kata sandi baru"
      subtitle="biar kenangan tetap aman"
    >
      <AturUlangSandiForm />
    </AuthCardLayout>
  );
}
