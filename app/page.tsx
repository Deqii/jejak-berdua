import { LogoMark } from "@/components/auth/artwork";
import { SignOutButton } from "@/components/auth/sign-out-button";

export default function Home() {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-jb-cream p-6">
      <section className="w-full max-w-md rounded-[32px] border-2 border-white bg-jb-paper p-8 text-center shadow-jb-lg">
        <div className="flex justify-center">
          <LogoMark width={30} height={41} />
        </div>
        <h1 className="mt-4 font-display text-4xl font-bold text-jb-cocoa-900">
          Jejak Berdua
        </h1>
        <p className="mt-1 font-hand text-2xl font-bold text-jb-rose-700">
          peta kenangan kita berdua
        </p>
        <div className="mt-6 flex justify-center">
          <SignOutButton />
        </div>
      </section>
    </main>
  );
}
