import type { ReactNode } from "react";
import {
  HEART_PATH,
  HeartDoodle,
  LogoMark,
  PinGlyph,
  PolaroidScene,
  Sparkle,
} from "@/components/artwork";
import { WavingMascot } from "@/components/motion/waving-mascot";

type AuthCardLayoutProps = {
  headingId: string;
  title: string;
  subtitle: string;
  children: ReactNode;
};

const polaroids = [
  {
    caption: "bangun pagi",
    scene: "bromo" as const,
    tape: "var(--color-jb-butter)",
    tapeRotate: -3,
    style: { left: "calc(50% - 560px)", top: 130, transform: "rotate(-8deg)" },
    float: true,
  },
  {
    caption: "kita berdua",
    scene: "duo" as const,
    tape: "var(--color-jb-blush-200)",
    tapeRotate: 4,
    style: { left: "calc(50% - 520px)", top: 560, transform: "rotate(5deg)" },
    float: false,
  },
  {
    caption: "sunset lagi",
    scene: "uluwatu" as const,
    tape: "var(--color-jb-lavender)",
    tapeRotate: -2,
    style: { left: "calc(50% + 360px)", top: 110, transform: "rotate(7deg)" },
    float: false,
  },
  {
    caption: "naik kapal",
    scene: "labuan" as const,
    tape: "var(--color-jb-butter)",
    tapeRotate: 3,
    style: { left: "calc(50% + 330px)", top: 580, transform: "rotate(-6deg)" },
    float: true,
  },
];

const mobilePins = [
  { label: "Bromo", left: -25, top: 22, labelTop: 0, pinTop: 29, shadowTop: 78 },
  { label: "Ijen", left: 104, top: 62, labelTop: 62, pinTop: 0, shadowTop: 49 },
  { label: "Senggigi", left: 284, top: 78, labelTop: 0, pinTop: 29, shadowTop: 78 },
  { label: "Uluwatu", left: 190, top: 140, labelTop: 62, pinTop: 0, shadowTop: 49 },
];

export function AuthCardLayout({
  headingId,
  title,
  subtitle,
  children,
}: AuthCardLayoutProps) {
  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden bg-jb-cream text-jb-cocoa-900 md:block md:bg-jb-sea">
      <div className="hidden md:block">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/masuk-bg-desktop.svg"
            alt=""
            width={1440}
            height={900}
            className="absolute left-1/2 top-0 h-[900px] w-[1440px] max-w-none -translate-x-1/2"
          />
        </div>

        <div aria-hidden="true" className="hidden min-[1100px]:block">
          <HeartDoodle className="absolute left-[calc(50%-342px)] top-[132px] h-7 w-7 -rotate-12" />
          <HeartDoodle className="absolute left-[calc(50%+300px)] top-[70px] h-5 w-5 rotate-[14deg]" />
          <HeartDoodle className="absolute left-[calc(50%-390px)] top-[430px] h-[22px] w-[22px]" />
          <HeartDoodle
            variant="rose"
            className="absolute left-[calc(50%+350px)] top-[470px] h-[30px] w-[30px] rotate-[10deg]"
          />
          <HeartDoodle className="absolute left-[calc(50%-250px)] top-[790px] h-5 w-5" />
          <HeartDoodle
            variant="rose"
            className="absolute left-[calc(50%+260px)] top-[800px] h-6 w-6"
          />
          <Sparkle className="absolute left-[calc(50%-290px)] top-[330px]" />
          <Sparkle className="absolute left-[calc(50%+290px)] top-[330px]" />
          <Sparkle
            className="absolute left-[calc(50%+120px)] top-[56px] h-4 w-4"
            tone="lavender"
          />

          {polaroids.map((polaroid) => (
            <figure
              key={polaroid.caption}
              className={`absolute m-0 w-[200px] rounded-[6px] bg-jb-white p-[10px] pb-[38px] shadow-jb-lg ${
                polaroid.float ? "animate-jb-float" : ""
              }`}
              style={polaroid.style}
            >
              <PolaroidScene variant={polaroid.scene} />
              <figcaption className="absolute inset-x-2 bottom-[9px] whitespace-nowrap text-center font-hand text-[22px] font-bold leading-none text-jb-cocoa-700">
                {polaroid.caption}
              </figcaption>
              <span
                className="absolute -top-[11px] left-1/2 -ml-[35px] h-[22px] w-[70px] rounded-[3px] opacity-90 shadow-jb-sm"
                style={{
                  backgroundColor: polaroid.tape,
                  transform: `rotate(${polaroid.tapeRotate}deg)`,
                  backgroundImage:
                    "repeating-linear-gradient(45deg,rgba(255,255,255,.5) 0 5px,transparent 5px 10px)",
                }}
              />
            </figure>
          ))}
        </div>
      </div>

      <div
        aria-hidden="true"
        className="relative h-[360px] shrink-0 overflow-hidden bg-jb-sea md:hidden"
      >
        <div className="relative mx-auto h-full w-[390px]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/masuk-bg-mobile.svg"
            alt=""
            width={390}
            height={844}
            className="absolute left-0 top-[-290px] block h-[844px] w-[390px] max-w-none"
          />
          <svg width="390" height="340" className="absolute left-0 top-0">
            <g transform="translate(-160 -440)">
              <path
                d="M-50.9 524.4Q78.4 455.3 195.3 543.7M195.3 543.7Q263.5 508.3 324.2 555.4M324.2 555.4Q392.0 566.9 410 633.3M410 633.3Q446.2 586.3 504 599.5M504 599.5Q696.4 509.6 888.8 599.6"
                fill="none"
                stroke="var(--color-jb-rose-500)"
                strokeWidth="4"
                strokeLinecap="round"
                strokeDasharray="0.1 10"
              />
              {[
                [255.1, 522.4],
                [373.1, 574.1],
                [445.1, 594.9],
              ].map(([x, y]) => (
                <svg
                  key={`${x}-${y}`}
                  x={x}
                  y={y}
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                >
                  <path
                    d={HEART_PATH}
                    fill="var(--color-jb-rose-400)"
                    stroke="var(--color-jb-rose-400)"
                    strokeWidth="1.5"
                  />
                </svg>
              ))}
            </g>
          </svg>

          {mobilePins.map((pin) => (
            <div
              key={pin.label}
              className="absolute block w-[120px]"
              style={{ left: pin.left, top: pin.top, height: 88 }}
            >
              <span
                className="absolute left-[49px] h-[7px] w-[22px] rounded-full bg-jb-pin-shadow"
                style={{ top: pin.shadowTop }}
              />
              <span
                className="absolute left-[39px] block"
                style={{ top: pin.pinTop }}
              >
                <PinGlyph variant="normal" width={42} height={58} />
              </span>
              <span
                className="absolute left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border-2 border-jb-blush-200 bg-jb-white px-3 font-hand text-[19px] font-bold leading-[22px] text-jb-cocoa-900"
                style={{ top: pin.labelTop, height: 26 }}
              >
                {pin.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      <header className="absolute left-1/2 top-3 z-20 -translate-x-1/2 md:left-4 md:top-4 md:translate-x-0">
        <div className="flex h-12 items-center gap-2 rounded-full border-2 border-jb-white bg-jb-paper px-[18px] pl-3.5 shadow-jb-md md:h-14 md:gap-2.5 md:px-5 md:pl-4">
          <LogoMark width={21} height={29} className="md:hidden" />
          <LogoMark width={25} height={34} className="hidden md:block" />
          <span className="whitespace-nowrap font-display text-[19px] font-bold leading-none text-jb-cocoa-900 md:text-[22px]">
            Jejak <span className="text-jb-rose-600">Berdua</span>
          </span>
        </div>
      </header>

      <main className="relative z-10 -mt-[10px] flex flex-1 flex-col md:mt-0 md:min-h-dvh md:flex-row md:items-center md:justify-center md:p-4">
        <section
          aria-labelledby={headingId}
          className="relative flex-1 rounded-t-[32px] border-2 border-b-0 border-jb-white bg-jb-paper px-6 pb-7 pt-14 shadow-jb-sheet md:mx-auto md:mt-[60px] md:w-[440px] md:max-w-full md:flex-none md:rounded-[32px] md:border-b-2 md:px-9 md:pb-8 md:pt-14 md:shadow-jb-lg"
        >
          <WavingMascot className="absolute -top-[112px] left-1/2 -ml-[95px] h-[138px] w-[190px] md:-top-[110px]" />
          <h1
            id={headingId}
            className="m-0 text-center font-display text-[26px] font-semibold leading-8 text-jb-cocoa-900 md:text-[30px] md:leading-9"
          >
            {title}
          </h1>
          <p className="mt-0.5 text-center font-hand text-[22px] font-bold leading-[26px] text-jb-rose-700 md:text-[24px] md:leading-7">
            {subtitle}
          </p>
          {children}
        </section>
      </main>
    </div>
  );
}
