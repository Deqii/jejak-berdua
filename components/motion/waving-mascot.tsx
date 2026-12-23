"use client";

import gsap from "gsap";
import { useEffect, useRef } from "react";
import { MascotPair } from "@/components/artwork";
import { prefersReducedMotion } from "@/lib/motion/reduced-motion";

export function WavingMascot({ className }: { className?: string }) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const bubble = root.querySelector<SVGGElement>(".jb-mascot-bubble");

    if (prefersReducedMotion()) {
      if (!bubble) return;
      gsap.set(bubble, { opacity: 1 });
      const fade = gsap.to(bubble, {
        opacity: 0,
        duration: 0.35,
        delay: 1.7,
        ease: "power1.out",
      });
      return () => {
        fade.kill();
      };
    }

    const pink = root.querySelector<SVGSVGElement>(".jb-mascot-pink");
    const arm = root.querySelector<SVGGElement>(".jb-mascot-pink .jb-mascot-arm");
    if (!pink || !arm || !bubble) return;

    const ctx = gsap.context(() => {
      const timeline = gsap.timeline();

      timeline
        .to(
          pink,
          {
            scaleX: 1.08,
            scaleY: 0.88,
            duration: 0.2,
            svgOrigin: "50 92",
            ease: "power1.out",
          },
          0,
        )
        .to(
          pink,
          {
            scaleX: 1,
            scaleY: 1,
            duration: 0.6,
            svgOrigin: "50 92",
            ease: "elastic.out(1, 0.4)",
          },
          0.2,
        )
        .to(
          arm,
          {
            rotation: -42,
            duration: 0.2,
            svgOrigin: "88 56",
            ease: "power2.out",
          },
          0,
        );

      for (let index = 0; index < 5; index += 1) {
        timeline
          .to(arm, {
            rotation: -12,
            duration: 0.16,
            svgOrigin: "88 56",
            ease: "sine.inOut",
          })
          .to(arm, {
            rotation: -42,
            duration: 0.16,
            svgOrigin: "88 56",
            ease: "sine.inOut",
          });
      }

      timeline
        .to(arm, {
          rotation: 0,
          duration: 0.2,
          svgOrigin: "88 56",
          ease: "power2.inOut",
        })
        .fromTo(
          bubble,
          { opacity: 0, scale: 0.4, svgOrigin: "133 -4" },
          {
            opacity: 1,
            scale: 1,
            duration: 0.4,
            ease: "back.out(2.4)",
            svgOrigin: "133 -4",
          },
          0.4,
        )
        .to(
          bubble,
          {
            opacity: 0,
            duration: 0.35,
            ease: "power1.out",
          },
          1.7,
        );
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={rootRef} className="contents">
      <MascotPair className={className} waving />
    </div>
  );
}
