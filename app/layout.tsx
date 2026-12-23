import type { Metadata } from "next";
import { Caveat, Fredoka, Nunito } from "next/font/google";
import type { ReactNode } from "react";
import { MotionProvider } from "@/components/motion/motion-provider";
import "./globals.css";

const fredoka = Fredoka({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-fredoka",
});

const nunito = Nunito({
  subsets: ["latin"],
  weight: ["400", "600", "700", "800"],
  variable: "--font-nunito",
});

const caveat = Caveat({
  subsets: ["latin"],
  weight: ["500", "700"],
  variable: "--font-caveat",
});

export const metadata: Metadata = {
  title: "Jejak Berdua",
  description: "Peta kenangan perjalanan kita berdua.",
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <html
      lang="id"
      className={`${fredoka.variable} ${nunito.variable} ${caveat.variable}`}
    >
      <body className="bg-jb-cream font-body text-jb-cocoa-900">
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
