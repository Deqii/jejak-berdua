import { LogoMark } from "@/components/auth/artwork";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { HomeMap } from "@/components/map/home-map";

export default function Home() {
  return (
    <main className="relative h-dvh w-full overflow-hidden bg-jb-sea">
      <div className="absolute inset-0">
        <HomeMap />
      </div>

      <div className="pointer-events-none absolute inset-x-4 top-4 z-[1100] flex items-start justify-between gap-3">
        <div className="pointer-events-auto flex h-14 items-center gap-2.5 rounded-full border-2 border-white bg-jb-paper px-5 pl-4 shadow-jb-md">
          <LogoMark width={25} height={34} />
          <h1 className="font-display text-[22px] leading-none font-bold whitespace-nowrap text-jb-cocoa-900">
            Jejak <span className="text-jb-rose-600">Berdua</span>
          </h1>
        </div>
        <div className="pointer-events-auto">
          <SignOutButton />
        </div>
      </div>
    </main>
  );
}
