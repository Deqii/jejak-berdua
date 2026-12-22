import type { ReactNode } from "react";
import {
  HeartDoodle,
  LogoMark,
  MascotPair,
  PolaroidScene,
  Sparkle,
} from "@/components/auth/artwork";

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
    tape: "#FFE08A",
    tapeRotate: -3,
    style: { left: "calc(50% - 560px)", top: 130, transform: "rotate(-8deg)" },
    float: true,
  },
  {
    caption: "kita berdua",
    scene: "duo" as const,
    tape: "#FFC8D8",
    tapeRotate: 4,
    style: { left: "calc(50% - 520px)", top: 560, transform: "rotate(5deg)" },
    float: false,
  },
  {
    caption: "sunset lagi",
    scene: "uluwatu" as const,
    tape: "#E6DDFF",
    tapeRotate: -2,
    style: { left: "calc(50% + 360px)", top: 110, transform: "rotate(7deg)" },
    float: false,
  },
  {
    caption: "naik kapal",
    scene: "labuan" as const,
    tape: "#FFE08A",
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
          <Sparkle className="absolute left-[calc(50%-290px)] top-[330px]" fill="#F5C94D" />
          <Sparkle className="absolute left-[calc(50%+290px)] top-[330px]" fill="#F5C94D" />
          <Sparkle
            className="absolute left-[calc(50%+120px)] top-[56px] h-4 w-4"
            fill="#B9A6F5"
          />

          {polaroids.map((polaroid) => (
            <figure
              key={polaroid.caption}
              className={`absolute m-0 w-[200px] rounded-[6px] bg-white p-[10px] pb-[38px] shadow-jb-lg ${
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
                stroke="#E0457A"
                strokeWidth="4"
                strokeLinecap="round"
                strokeDasharray="0.1 10"
              />
              <svg x="255.1" y="522.4" width="13" height="13" viewBox="0 0 24 24">
                <path
                  d="M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5"
                  fill="#F27A9E"
                  stroke="#F27A9E"
                  strokeWidth="1.5"
                />
              </svg>
              <svg x="373.1" y="574.1" width="13" height="13" viewBox="0 0 24 24">
                <path
                  d="M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5"
                  fill="#F27A9E"
                  stroke="#F27A9E"
                  strokeWidth="1.5"
                />
              </svg>
              <svg x="445.1" y="594.9" width="13" height="13" viewBox="0 0 24 24">
                <path
                  d="M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5"
                  fill="#F27A9E"
                  stroke="#F27A9E"
                  strokeWidth="1.5"
                />
              </svg>
            </g>
          </svg>

          {mobilePins.map((pin) => (
            <div
              key={pin.label}
              className="absolute block w-[120px]"
              style={{ left: pin.left, top: pin.top, height: 88 }}
            >
              <span
                className="absolute left-[49px] h-[7px] w-[22px] rounded-full bg-[rgba(61,34,48,.3)]"
                style={{ top: pin.shadowTop }}
              />
              <svg
                width="42"
                height="58"
                className="absolute left-[39px]"
                style={{ top: pin.pinTop }}
                viewBox="-21 -53 42 58"
              >
                <path
                  d="M0 0C-3 -6 -17 -17 -17 -31A17 17 0 1 1 17 -31C17 -17 3 -6 0 0Z"
                  fill="#E0457A"
                  stroke="#fff"
                  strokeWidth="3.5"
                  strokeLinejoin="round"
                />
                <g transform="translate(-8 -39) scale(.667)">
                  <path
                    d="M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5"
                    fill="#fff"
                    stroke="#fff"
                    strokeWidth="1.4"
                    strokeLinejoin="round"
                  />
                </g>
              </svg>
              <span
                className="absolute left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border-2 border-jb-blush-200 bg-white px-3 font-hand text-[19px] font-bold leading-[22px] text-jb-cocoa-900"
                style={{ top: pin.labelTop, height: 26 }}
              >
                {pin.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      <header className="absolute left-1/2 top-3 z-20 -translate-x-1/2 md:left-4 md:top-4 md:translate-x-0">
        <div className="flex h-12 items-center gap-2 rounded-full border-2 border-white bg-jb-paper px-[18px] pl-3.5 shadow-jb-md md:h-14 md:gap-2.5 md:px-5 md:pl-4">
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
          className="relative flex-1 rounded-t-[32px] border-2 border-b-0 border-white bg-jb-paper px-6 pb-7 pt-14 shadow-[0_-12px_32px_rgba(94,40,66,.18)] md:mx-auto md:mt-[60px] md:w-[440px] md:max-w-full md:flex-none md:rounded-[32px] md:border-b-2 md:px-9 md:pb-8 md:pt-14 md:shadow-jb-lg"
        >
          <MascotPair className="absolute -top-[82px] left-1/2 -ml-[95px] md:-top-20" />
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
