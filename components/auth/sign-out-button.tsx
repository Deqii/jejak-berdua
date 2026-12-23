"use client";

import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Mascot } from "@/components/artwork";
import { createClient } from "@/lib/supabase/client";

export function SignOutButton() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);

  async function handleSignOut() {
    setSubmitting(true);
    const supabase = createClient();
    await supabase.auth.signOut();
    router.replace("/masuk");
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={handleSignOut}
      disabled={submitting}
      aria-label="Keluar dari akun"
      title="Keluar"
      className="inline-flex h-12 w-12 items-center justify-center rounded-full border-2 border-jb-white bg-jb-blush-100 shadow-jb-md transition-colors hover:border-jb-cocoa-900 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-jb-cocoa-900 disabled:opacity-70 md:h-11 md:w-auto md:gap-2 md:border-jb-line md:bg-jb-paper md:px-5"
    >
      <Mascot variant="pink" className="h-[42px] w-[42px] md:hidden" />
      <LogOut
        aria-hidden="true"
        className="hidden h-[18px] w-[18px] md:block"
        strokeWidth={2}
      />
      <span className="hidden font-body text-sm font-bold text-jb-cocoa-700 md:inline">
        {submitting ? "Keluar…" : "Keluar"}
      </span>
    </button>
  );
}
