import { flushSync } from "react-dom";
import { prefersReducedMotion } from "./reduced-motion";

export type ViewDirection = "fwd" | "back";

interface BrowserViewTransition {
  finished: Promise<void>;
  skipTransition?: () => void;
}

type DocumentWithViewTransition = Document & {
  startViewTransition?: (
    callback: () => void | Promise<void>,
  ) => BrowserViewTransition;
};

let activeCleanup: (() => void) | null = null;
let activeSkip: (() => void) | null = null;
let transitionToken = 0;

function clearTransitionAttributes() {
  delete document.documentElement.dataset.vtdir;
  delete document.documentElement.dataset.vtLeave;
  delete document.documentElement.dataset.vtEnter;
}

export function runViewTransition(
  from: string,
  to: string,
  direction: ViewDirection,
  update: () => void,
): void {
  if (typeof document === "undefined") {
    update();
    return;
  }

  const browserDocument = document as DocumentWithViewTransition;
  if (
    prefersReducedMotion() ||
    typeof browserDocument.startViewTransition !== "function" ||
    !browserDocument.startViewTransition
  ) {
    update();
    return;
  }

  if (activeCleanup) {
    try {
      activeSkip?.();
    } catch {
      // The previous transition may already be finished.
    }
    activeCleanup();
    activeCleanup = null;
    activeSkip = null;
  }

  const root = document.documentElement;
  const token = ++transitionToken;
  root.dataset.vtdir = direction;
  root.dataset.vtLeave = from;

  let transition: BrowserViewTransition;
  try {
    transition = browserDocument.startViewTransition(() => {
      try {
        flushSync(update);
      } finally {
        delete root.dataset.vtLeave;
        root.dataset.vtEnter = to;
      }
    });
  } catch {
    clearTransitionAttributes();
    update();
    return;
  }

  const cleanup = () => {
    if (transitionToken !== token) return;
    if (activeCleanup === cleanup) {
      activeCleanup = null;
      activeSkip = null;
    }
    clearTransitionAttributes();
  };

  activeCleanup = cleanup;
  activeSkip = transition.skipTransition
    ? () => transition.skipTransition?.()
    : null;
  transition.finished.then(cleanup, cleanup);
}
