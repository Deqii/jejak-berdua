import { prefersReducedMotion } from "./reduced-motion";

const HEART_PATH =
  "M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z";

const CONFETTI_COLORS = ["#E0457A", "#FF8FB0", "#F5C94D", "#B9A6F5"];

type Confetti = typeof import("canvas-confetti");

let confettiPromise: Promise<Confetti> | null = null;

async function loadConfetti(): Promise<Confetti> {
  if (!confettiPromise) {
    confettiPromise = import("canvas-confetti").then((mod) => {
      const loaded = mod as unknown as { default?: Confetti } & Confetti;
      return loaded.default ?? loaded;
    });
  }
  return confettiPromise;
}

export async function fireHeartRain(): Promise<void> {
  if (typeof window === "undefined" || prefersReducedMotion()) return;

  const confetti = await loadConfetti();
  if (prefersReducedMotion()) return;

  const heart = confetti.shapeFromPath({ path: HEART_PATH });

  const common = {
    shapes: [heart],
    ticks: 170,
    gravity: 0.9,
    colors: CONFETTI_COLORS,
    zIndex: 9999,
    disableForReducedMotion: true,
  };

  confetti({
    ...common,
    particleCount: 26,
    spread: 70,
    startVelocity: 38,
    scalar: 2.4,
  });

  window.setTimeout(() => {
    if (prefersReducedMotion()) return;
    confetti({
      ...common,
      particleCount: 16,
      spread: 120,
      startVelocity: 24,
      scalar: 1.8,
    });
  }, 180);
}
