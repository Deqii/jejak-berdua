import { io } from "next/cache";
import { Suspense } from "react";
import { HomeMap } from "@/components/map/home-map";
import { getJourneyMarks } from "@/lib/map/queries";
import { createClient } from "@/lib/supabase/server";

async function MapSection() {
  await io();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const marks = await getJourneyMarks(supabase);

  return <HomeMap marks={marks} currentUserId={user?.id ?? null} />;
}

function MapFallback() {
  return (
    <div
      className="flex h-full w-full items-center justify-center bg-jb-sea"
      role="status"
      aria-live="polite"
    >
      <p className="font-display text-lg font-semibold text-jb-cocoa-700">
        Memuat kenangan...
      </p>
    </div>
  );
}

export default function Home() {
  return (
    <main className="relative h-dvh w-full overflow-hidden bg-jb-sea">
      <Suspense fallback={<MapFallback />}>
        <MapSection />
      </Suspense>
    </main>
  );
}
