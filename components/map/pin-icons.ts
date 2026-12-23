import L from "leaflet";
import { HEART_PATH, PIN_PATH, SPARKLE_PATH } from "@/components/artwork";
import type { PinVariant } from "@/lib/map/types";

export function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function pinSvg(variant: PinVariant): string {
  const isDraft = variant === "draft";
  const isNormal = variant === "normal";
  const fill = isDraft
    ? "var(--color-jb-butter-deep)"
    : "var(--color-jb-rose-500)";
  const stroke = isDraft
    ? "var(--color-jb-cocoa-900)"
    : "var(--color-jb-white)";
  const width = isNormal ? 42 : 54;
  const height = isNormal ? 58 : 74;
  const heartTransform = isNormal
    ? "translate(-8 -39) scale(.667)"
    : "translate(-10.5 -50) scale(.875)";
  const draftRing = isDraft
    ? '<circle cx="0" cy="-31" r="20.5" fill="none" stroke="var(--color-jb-cocoa-900)" stroke-width="2" stroke-dasharray="4 5" />'
    : "";

  return `<svg class="jb-map-pin__svg" width="${width}" height="${height}" viewBox="-21 -53 42 58" aria-hidden="true">${draftRing}<path d="${PIN_PATH}" fill="${fill}" stroke="${stroke}" stroke-width="3.5" stroke-linejoin="round"/><g transform="${heartTransform}"><path d="${HEART_PATH}" fill="var(--color-jb-white)" stroke="var(--color-jb-white)" stroke-width="1.4" stroke-linejoin="round"/></g></svg>`;
}

export function createPinIcon(
  label: string,
  variant: PinVariant = "normal",
  markId?: string,
): L.DivIcon {
  const isLarge = variant !== "normal";
  const safeLabel = escapeHtml(label);
  const markAttribute = markId
    ? ` data-mark-id="${escapeHtml(markId)}"`
    : "";
  const labelHtml =
    variant === "draft"
      ? '<span class="jb-map-pin__label jb-map-pin__label--draft">seret aku ya</span>'
      : `<span class="jb-map-pin__label">${safeLabel}</span>`;
  const ringHtml =
    variant === "draft"
      ? '<span class="jb-map-pin__draft-ring" aria-hidden="true"></span>'
      : variant === "selected"
        ? '<span class="jb-map-pin__ring" aria-hidden="true"></span>'
        : "";
  const sparkleHtml =
    variant === "selected"
      ? `<svg class="jb-map-pin__sparkle" viewBox="0 0 24 24" aria-hidden="true"><path d="${SPARKLE_PATH}" fill="var(--color-jb-butter)" stroke="var(--color-jb-cocoa-900)" stroke-width="1.6" /></svg>`
      : "";

  const html = `<div class="jb-map-pin jb-map-pin--${variant}"${markAttribute}>${labelHtml}${ringHtml}${sparkleHtml}<span class="jb-map-pin__ground" aria-hidden="true"></span>${pinSvg(variant)}</div>`;

  return L.divIcon({
    html,
    className: "jb-map-pin-icon",
    iconSize: [140, isLarge ? 112 : 96],
    iconAnchor: [70, isLarge ? 104 : 88],
  });
}

export function createHeartIcon(): L.DivIcon {
  return L.divIcon({
    html: `<svg width="13" height="13" viewBox="0 0 24 24" aria-hidden="true"><path d="${HEART_PATH}" fill="var(--color-jb-rose-400)" stroke="var(--color-jb-rose-400)" stroke-width="1.5" stroke-linejoin="round" /></svg>`,
    className: "jb-map-heart-icon",
    iconSize: [13, 13],
    iconAnchor: [6.5, 6.5],
  });
}
