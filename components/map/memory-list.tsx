"use client";

import {
  ArrowRight,
  CalendarHeart,
  Heart,
  Images,
  MapPin,
  MapPinPlus,
} from "lucide-react";
import { useEffect, useMemo, useRef } from "react";
import { HeartDoodle, Mascot, Sparkle } from "@/components/artwork";
import { formatTanggal } from "@/lib/map/date";
import { sortByVisitDate } from "@/lib/map/trail";
import type { JourneyMark, JourneySummary } from "@/lib/map/types";

interface MemoryListViewProps {
  marks: readonly JourneyMark[];
  summary: JourneySummary;
  onSeeOnMap: (mark: JourneyMark) => void;
  onCreate: () => void;
}

type CardSide = "left" | "right";

interface ListItem {
  mark: JourneyMark;
  visualIndex: number;
  side: CardSide;
  isNewest: boolean;
  isOldest: boolean;
}

interface YearGroup {
  year: string;
  items: ListItem[];
}

const TAPE_COLORS = [
  "var(--color-jb-butter)",
  "var(--color-jb-blush-200)",
  "var(--color-jb-lavender)",
];

function yearOf(isoDate: string): string {
  const year = isoDate.slice(0, 4);
  return /^\d{4}$/.test(year) ? year : "Lainnya";
}

function MemoryCard({
  item,
  onSeeOnMap,
}: {
  item: ListItem;
  onSeeOnMap: (mark: JourneyMark) => void;
}) {
  const { mark, visualIndex, side, isNewest, isOldest } = item;
  const photo = mark.photos[0];
  const caption = photo?.caption?.trim() || mark.nama_lokasi;
  const tilt = visualIndex % 2 === 0 ? "rotate(-3deg)" : "rotate(3deg)";
  const tapeTilt = visualIndex % 2 === 0 ? "rotate(-3deg)" : "rotate(3deg)";
  const tapeColor = TAPE_COLORS[visualIndex % TAPE_COLORS.length];

  return (
    <article
      data-list-card
      data-side={side}
      className={`relative flex items-center gap-3 rounded-jb-xl border-2 border-jb-white bg-jb-paper p-3 shadow-jb-md md:min-h-[216px] md:gap-4 md:p-4 ${
        side === "left"
          ? "md:col-start-1 md:row-start-1"
          : "md:col-start-3 md:row-start-1"
      }`}
    >
      {isNewest ? (
        <span
          aria-hidden="true"
          className="absolute -top-3.5 right-5 z-10 rotate-3 rounded-full border-2 border-jb-white bg-jb-butter px-3 py-0.5 font-hand text-lg leading-6 font-bold text-jb-cocoa-900 shadow-jb-sm"
        >
          terbaru
        </span>
      ) : null}
      {isOldest ? (
        <span
          aria-hidden="true"
          className="absolute -top-3.5 right-5 z-10 -rotate-3 rounded-full border-2 border-jb-white bg-jb-lavender px-3 py-0.5 font-hand text-lg leading-6 font-bold text-jb-cocoa-900 shadow-jb-sm"
        >
          yang pertama
        </span>
      ) : null}

      <figure
        style={{ transform: tilt }}
        className="relative m-0 w-[108px] flex-none rounded-jb-sm bg-jb-white p-2 pb-7 shadow-jb-md md:w-[168px] md:p-[10px] md:pb-[34px]"
      >
        {photo?.url ? (
          <img
            src={photo.url}
            alt={`Foto ${mark.nama_lokasi}`}
            loading="lazy"
            decoding="async"
            className="block aspect-[5/4] w-full rounded-[3px] bg-jb-blush-100 object-cover"
          />
        ) : (
          <span
            role="img"
            aria-label={`Belum ada foto untuk ${mark.nama_lokasi}`}
            className="flex aspect-[5/4] w-full items-center justify-center rounded-[3px] bg-jb-blush-100 text-jb-cocoa-500"
          >
            <Images aria-hidden="true" className="h-6 w-6" strokeWidth={2} />
          </span>
        )}
        <figcaption className="absolute right-1.5 bottom-[7px] left-1.5 truncate text-center font-hand text-[18px] leading-none font-bold text-jb-cocoa-700 md:text-[20px]">
          {caption}
        </figcaption>
        <span
          aria-hidden="true"
          style={{
            backgroundColor: tapeColor,
            backgroundImage:
              "repeating-linear-gradient(45deg, rgba(255,255,255,0.5) 0 5px, transparent 5px 10px)",
            transform: tapeTilt,
          }}
          className="absolute -top-[9px] left-1/2 -ml-[28px] h-[18px] w-[56px] rounded-[3px] opacity-90"
        />
      </figure>

      <div className="flex min-w-0 flex-1 flex-col self-stretch">
        <div className="flex flex-wrap gap-1.5 md:gap-2">
          <span className="inline-flex h-7 items-center gap-1.5 rounded-full bg-jb-butter px-2.5 font-body text-[13px] leading-none font-bold whitespace-nowrap text-jb-cocoa-900">
            <CalendarHeart
              aria-hidden="true"
              className="h-3.5 w-3.5"
              strokeWidth={2.2}
            />
            {formatTanggal(mark.tanggal_kunjungan)}
          </span>
          <span className="inline-flex h-7 items-center gap-1.5 rounded-full bg-jb-lavender px-2.5 font-body text-[13px] leading-none font-bold whitespace-nowrap text-jb-cocoa-900">
            <Images
              aria-hidden="true"
              className="h-3.5 w-3.5"
              strokeWidth={2.2}
            />
            {mark.photo_count} foto
          </span>
        </div>

        <h3 className="mt-1.5 font-display text-[21px] leading-[26px] font-semibold text-jb-cocoa-900 md:mt-2 md:text-[24px] md:leading-[30px]">
          {mark.nama_lokasi}
        </h3>
        <p className="mt-1 font-body text-sm leading-[21px] font-semibold text-jb-cocoa-900 md:text-[15px] md:leading-[22px]">
          {mark.cerita.trim() || "Belum ada cerita untuk kenangan ini."}
        </p>

        <a
          href="#peta"
          onClick={(event) => {
            event.preventDefault();
            onSeeOnMap(mark);
          }}
          className="mt-auto inline-flex h-11 flex-none items-center gap-2 self-start rounded-full border-2 border-jb-line bg-jb-white px-4 pt-0 font-display text-[15px] leading-none font-semibold text-jb-cocoa-900 shadow-jb-secondary transition-colors hover:bg-jb-blush-50 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-jb-cocoa-900"
        >
          Lihat di peta
          <ArrowRight
            aria-hidden="true"
            className="h-[18px] w-[18px]"
            strokeWidth={2}
          />
        </a>
      </div>
    </article>
  );
}

export function MemoryListView({
  marks,
  summary,
  onSeeOnMap,
  onCreate,
}: MemoryListViewProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  const ordered = useMemo(
    () => sortByVisitDate(marks).reverse(),
    [marks],
  );

  const groups = useMemo(() => {
    const next: YearGroup[] = [];
    ordered.forEach((mark, index) => {
      const year = yearOf(mark.tanggal_kunjungan);
      let group = next[next.length - 1];
      if (!group || group.year !== year) {
        group = { year, items: [] };
        next.push(group);
      }
      group.items.push({
        mark,
        visualIndex: index,
        side: index % 2 === 0 ? "right" : "left",
        isNewest: index === 0,
        isOldest: ordered.length > 1 && index === ordered.length - 1,
      });
    });
    return next;
  }, [ordered]);

  const latest = ordered[0];
  const oldest = ordered[ordered.length - 1];
  const subtitle =
    latest && oldest
      ? latest.nama_lokasi === oldest.nama_lokasi
        ? `di ${latest.nama_lokasi}`
        : `dari ${oldest.nama_lokasi} sampai ${latest.nama_lokasi}`
      : null;

  useEffect(() => {
    const scroller = scrollRef.current;
    const content = contentRef.current;
    if (!scroller || !content || marks.length === 0) return;

    let cancelled = false;
    let revertMatchMedia: (() => void) | null = null;

    async function setup() {
      const [gsapModule, scrollTriggerModule] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      if (cancelled) return;

      const gsap = gsapModule.default;
      const { ScrollTrigger } = scrollTriggerModule;
      gsap.registerPlugin(ScrollTrigger);

      const media = gsap.matchMedia();
      revertMatchMedia = () => media.revert();

      media.add("(prefers-reduced-motion: no-preference)", () => {
        const cards = content!.querySelectorAll<HTMLElement>(
          "[data-list-card]",
        );
        cards.forEach((card) => {
          const offset = card.dataset.side === "left" ? -40 : 40;
          gsap.from(card, {
            x: offset,
            opacity: 0,
            duration: 0.6,
            ease: "power3.out",
            scrollTrigger: {
              trigger: card,
              scroller,
              start: "top 92%",
              toggleActions: "play none none reverse",
            },
          });
        });

        const timeline = content!.querySelector<HTMLElement>(
          "[data-timeline]",
        );
        const fill = content!.querySelector<HTMLElement>(
          "[data-timeline-fill]",
        );
        const heart = content!.querySelector<HTMLElement>(
          "[data-timeline-heart]",
        );
        if (!timeline || !fill || !heart) return;

        gsap.set(fill, { transformOrigin: "top center", scaleY: 0.12 });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: timeline,
            scroller,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.6,
            invalidateOnRefresh: true,
          },
        });
        tl.to(fill, { scaleY: 1, ease: "none" }, 0);
        tl.to(
          heart,
          { y: () => timeline.offsetHeight, ease: "none" },
          0,
        );
      });

      if (document.fonts?.ready) {
        document.fonts.ready
          .then(() => {
            if (!cancelled) ScrollTrigger.refresh();
          })
          .catch(() => {});
      }
    }

    void setup();

    return () => {
      cancelled = true;
      revertMatchMedia?.();
    };
  }, [marks]);

  return (
    <div
      ref={scrollRef}
      className="jb-memory-list h-full overflow-y-auto overscroll-contain bg-jb-cream"
    >
      <div
        ref={contentRef}
        className="relative mx-auto w-full max-w-[1200px] px-3 pt-[84px] pb-[128px] md:px-8 md:pt-[112px] md:pb-24"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div className="absolute -left-28 top-24 h-72 w-72 rounded-full bg-jb-blush-100/60" />
          <div className="absolute top-[46%] -right-24 h-80 w-80 rounded-full bg-jb-lavender/45" />
          <div className="absolute -left-24 bottom-24 h-72 w-72 rounded-full bg-jb-butter/30" />
          <HeartDoodle
            variant="rose"
            className="absolute top-[34%] left-[10%] hidden h-5 w-5 -rotate-12 opacity-80 md:block"
          />
          <Sparkle
            tone="butter"
            className="absolute top-[20%] right-[10%] hidden h-5 w-5 md:block"
          />
          <HeartDoodle
            variant="light"
            className="absolute top-[62%] right-[14%] hidden h-5 w-5 rotate-12 opacity-80 md:block"
          />
        </div>

        <header className="relative z-10 text-center">
          <h1 className="font-display text-4xl leading-[44px] font-bold text-jb-cocoa-900 md:text-[48px] md:leading-[56px]">
            Jejak kita
          </h1>
          {subtitle ? (
            <p className="mt-1 font-hand text-2xl leading-8 font-bold text-jb-rose-700 md:text-3xl md:leading-[34px]">
              {subtitle}
            </p>
          ) : null}

          <div className="mt-3 flex flex-wrap justify-center gap-2">
            <span className="inline-flex h-8 items-center gap-1.5 rounded-full bg-jb-blush-100 px-3 font-body text-sm leading-none font-bold whitespace-nowrap text-jb-cocoa-900">
              <MapPin
                aria-hidden="true"
                className="h-4 w-4"
                strokeWidth={2.2}
              />
              {summary.placeCount} tempat
            </span>
            <span className="inline-flex h-8 items-center gap-1.5 rounded-full bg-jb-lavender px-3 font-body text-sm leading-none font-bold whitespace-nowrap text-jb-cocoa-900">
              <Images
                aria-hidden="true"
                className="h-4 w-4"
                strokeWidth={2.2}
              />
              {summary.photoCount} foto
            </span>
            {summary.firstMonthLabel ? (
              <span className="inline-flex h-8 items-center gap-1.5 rounded-full bg-jb-butter px-3 font-body text-sm leading-none font-bold whitespace-nowrap text-jb-cocoa-900">
                <CalendarHeart
                  aria-hidden="true"
                  className="h-4 w-4"
                  strokeWidth={2.2}
                />
                sejak {summary.firstMonthLabel}
              </span>
            ) : null}
          </div>
        </header>

        {marks.length === 0 ? (
          <section
            aria-label="Belum ada kenangan"
            className="relative z-10 mx-auto mt-10 flex max-w-[440px] flex-col items-center rounded-jb-xl border-2 border-jb-white bg-jb-paper px-5 py-7 text-center shadow-jb-md"
          >
            <div aria-hidden="true" className="flex items-end">
              <Mascot variant="pink" width={64} height={64} />
              <Mascot
                variant="butter"
                width={64}
                height={64}
                className="-ml-3"
              />
            </div>
            <p className="mt-3 font-hand text-2xl leading-8 font-bold text-jb-cocoa-700">
              belum ada kenangan di sini
            </p>
            <button
              type="button"
              onClick={onCreate}
              className="mt-4 inline-flex h-12 items-center justify-center gap-2 rounded-full border-2 border-jb-rose-600 bg-jb-rose-600 px-5 font-display text-base leading-none font-semibold whitespace-nowrap text-jb-white shadow-jb-press transition-colors hover:border-jb-rose-700 hover:bg-jb-rose-700 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-jb-cocoa-900 active:translate-y-1 active:shadow-none"
            >
              <MapPinPlus
                aria-hidden="true"
                className="h-5 w-5"
                strokeWidth={2}
              />
              Tambah Kenangan Pertama
            </button>
          </section>
        ) : (
          <div
            data-timeline
            className="relative z-10 mt-10 flex flex-col gap-10 md:mt-14 md:gap-12"
          >
            <div
              aria-hidden="true"
              className="jb-timeline-track pointer-events-none absolute inset-y-0 left-[32px] -ml-0.5 w-1 md:left-1/2"
            />
            <div
              aria-hidden="true"
              data-timeline-fill
              className="jb-timeline-fill pointer-events-none absolute inset-y-0 left-[32px] -ml-0.5 w-1 md:left-1/2"
            />
            <div
              aria-hidden="true"
              data-timeline-heart
              className="pointer-events-none absolute top-0 left-[32px] z-20 -mt-[22px] -ml-[22px] flex h-11 w-11 items-center justify-center rounded-full border-[3px] border-jb-white bg-jb-rose-500 shadow-jb-sm md:left-1/2"
            >
              <Heart
                aria-hidden="true"
                className="h-5 w-5 text-jb-white"
                fill="currentColor"
                strokeWidth={0}
              />
            </div>

            {groups.map((group) => (
              <section
                key={group.year}
                aria-labelledby={`kenangan-tahun-${group.year}`}
              >
                <div className="relative z-10 mb-5 flex h-11 items-center md:mb-7 md:justify-center">
                  <h2
                    id={`kenangan-tahun-${group.year}`}
                    className="inline-flex h-11 items-center rounded-full border-[3px] border-jb-white bg-jb-rose-600 px-5 font-display text-xl leading-none font-bold text-jb-white shadow-jb-press md:px-6 md:text-[22px]"
                  >
                    {group.year}
                  </h2>
                </div>

                <div className="flex flex-col gap-5 md:gap-8">
                  {group.items.map((item) => (
                    <div
                      key={item.mark.id}
                      className="relative pl-[60px] md:grid md:grid-cols-[minmax(0,1fr)_72px_minmax(0,1fr)] md:items-center md:pl-0"
                    >
                      <span
                        aria-hidden="true"
                        className="absolute top-6 left-[32px] z-10 flex h-11 w-11 -translate-x-1/2 items-center justify-center rounded-full border-[3px] border-jb-white bg-jb-rose-500 shadow-jb-sm md:top-1/2 md:left-1/2 md:-translate-y-1/2"
                      >
                        <Heart
                          aria-hidden="true"
                          className="h-5 w-5 text-jb-white"
                          fill="currentColor"
                          strokeWidth={0}
                        />
                      </span>
                      <MemoryCard item={item} onSeeOnMap={onSeeOnMap} />
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}

        {marks.length > 0 ? (
          <section
            aria-label="Tambah kenangan baru"
            className="relative z-10 mt-12 flex flex-col items-center gap-4 text-center md:mt-16 md:flex-row md:justify-center md:gap-5"
          >
            <div aria-hidden="true" className="flex flex-none items-end">
              <Mascot variant="pink" width={60} height={60} />
              <Mascot
                variant="butter"
                width={60}
                height={60}
                className="-ml-3"
              />
            </div>
            <p className="font-hand text-2xl leading-8 font-bold text-jb-cocoa-700 md:text-[30px] md:leading-[34px] md:whitespace-nowrap">
              masih ada tempat yang belum kita tandai
            </p>
            <button
              type="button"
              onClick={onCreate}
              className="inline-flex h-14 flex-none items-center justify-center gap-2 rounded-full border-2 border-jb-rose-600 bg-jb-rose-600 px-6 font-display text-[17px] leading-none font-semibold whitespace-nowrap text-jb-white shadow-jb-press transition-colors hover:border-jb-rose-700 hover:bg-jb-rose-700 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-jb-cocoa-900 active:translate-y-1 active:shadow-none"
            >
              <MapPinPlus
                aria-hidden="true"
                className="h-[22px] w-[22px]"
                strokeWidth={2}
              />
              Tambah Kenangan
            </button>
          </section>
        ) : null}
      </div>
    </div>
  );
}
