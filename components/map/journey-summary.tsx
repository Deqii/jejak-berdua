import { CalendarHeart, Images, MapPin } from "lucide-react";
import { MascotPair } from "@/components/artwork";
import type { JourneySummary } from "@/lib/map/types";

interface JourneySummaryCardProps {
  summary: JourneySummary;
}

export function JourneySummaryCard({ summary }: JourneySummaryCardProps) {
  return (
    <section
      aria-label="Ringkasan perjalanan"
      className="pointer-events-auto relative w-full rounded-jb-24 border-2 border-jb-white bg-jb-paper p-3 pr-4 shadow-jb-md md:w-[312px] md:p-[18px] md:pb-4"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-[46px] left-[22px] hidden md:flex"
      >
        <MascotPair className="h-[62px] w-[112px]" />
      </div>

      <div className="flex items-center gap-2.5">
        <MascotPair className="h-14 w-[98px] flex-none md:hidden" />

        <div className="min-w-0 flex-1">
          <h2 className="font-display text-[17px] leading-[22px] font-semibold text-jb-cocoa-900 md:text-[19px] md:leading-6">
            Perjalanan kita
          </h2>

          <div className="mt-1 flex flex-wrap gap-2 md:mt-2.5">
            <span className="inline-flex h-7 items-center gap-1.5 rounded-full bg-jb-blush-100 px-2.5 font-body text-[13px] font-bold whitespace-nowrap text-jb-cocoa-900 md:h-8 md:px-3 md:text-sm">
              <MapPin
                aria-hidden="true"
                className="h-3.5 w-3.5 md:h-4 md:w-4"
                strokeWidth={2.2}
              />
              {summary.placeCount} tempat
            </span>
            <span className="inline-flex h-7 items-center gap-1.5 rounded-full bg-jb-lavender px-2.5 font-body text-[13px] font-bold whitespace-nowrap text-jb-cocoa-900 md:h-8 md:px-3 md:text-sm">
              <Images
                aria-hidden="true"
                className="h-3.5 w-3.5 md:h-4 md:w-4"
                strokeWidth={2.2}
              />
              {summary.photoCount} foto
            </span>
            {summary.firstMonthLabel ? (
              <span className="hidden h-8 items-center gap-1.5 rounded-full bg-jb-butter px-3 font-body text-sm font-bold whitespace-nowrap text-jb-cocoa-900 md:inline-flex">
                <CalendarHeart
                  aria-hidden="true"
                  className="h-4 w-4"
                  strokeWidth={2.2}
                />
                sejak {summary.firstMonthLabel}
              </span>
            ) : null}
          </div>

          {summary.latestPlace ? (
            <p className="mt-1 font-hand text-xl leading-[20px] font-bold text-jb-cocoa-700 md:mt-2.5 md:text-[21px] md:leading-6">
              terakhir: {summary.latestPlace}
              {summary.latestMonthLabel ? `, ${summary.latestMonthLabel}` : ""}
            </p>
          ) : null}
        </div>
      </div>
    </section>
  );
}
