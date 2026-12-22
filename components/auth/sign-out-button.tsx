"use client";

import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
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
      className="inline-flex h-11 items-center justify-center gap-2 rounded-full border-2 border-jb-line bg-jb-paper px-5 font-body text-sm font-bold text-jb-cocoa-700 hover:border-jb-cocoa-900 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-jb-cocoa-900 disabled:opacity-70"
    >
      <LogOut aria-hidden="true" className="h-[18px] w-[18px]" strokeWidth={2} />
      {submitting ? "Keluar…" : "Keluar"}
    </button>
  );
}
