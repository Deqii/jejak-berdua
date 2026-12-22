import L from "leaflet";
import type { PinVariant } from "@/lib/map/types";

const HEART_PATH =
  "M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5";

const SPARKLE_PATH =
  "M12 2c.7 5.2 4.8 9.3 10 10-5.2.7-9.3 4.8-10 10-.7-5.2-4.8-9.3-10-10 5.2-.7 9.3-4.8 10-10z";

export function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function pinSvg(variant: PinVariant): string {
  const fill = variant === "draft" ? "#F5C94D" : "#E0457A";
  const stroke = variant === "draft" ? "#3D2230" : "#fff";
  const width = variant === "normal" ? 42 : 54;
  const height = variant === "normal" ? 58 : 74;
  const heartTransform =
    variant === "normal"
      ? "translate(-8 -39) scale(.667)"
      : "translate(-10.5 -50) scale(.875)";
  const draftRing =
    variant === "draft"
      ? '<circle cx="0" cy="-31" r="20.5" fill="none" stroke="#3D2230" stroke-width="2" stroke-dasharray="4 5" />'
      : "";

  return `<svg class="jb-map-pin__svg" width="${width}" height="${height}" viewBox="-21 -53 42 58" aria-hidden="true">${draftRing}<path d="M0 0C-3 -6 -17 -17 -17 -31A17 17 0 1 1 17 -31C17 -17 3 -6 0 0Z" fill="${fill}" stroke="${stroke}" stroke-width="3.5" stroke-linejoin="round"/><g transform="${heartTransform}"><path d="${HEART_PATH}" fill="#fff" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/></g></svg>`;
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
      ? `<svg class="jb-map-pin__sparkle" viewBox="0 0 24 24" aria-hidden="true"><path d="${SPARKLE_PATH}" fill="#FFE08A" stroke="#3D2230" stroke-width="1.6" /></svg>`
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
    html: `<svg width="13" height="13" viewBox="0 0 24 24" aria-hidden="true"><path d="${HEART_PATH}" fill="#F27A9E" stroke="#F27A9E" stroke-width="1.5" stroke-linejoin="round" /></svg>`,
    className: "jb-map-heart-icon",
    iconSize: [13, 13],
    iconAnchor: [6.5, 6.5],
  });
}
