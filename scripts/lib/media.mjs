import { escapeHtml } from "./utils.mjs";

export const PLACEHOLDER = "/assets/photo-placeholder.svg";

export function getLocationImage(location) {
  if (location?.image) return location.image;
  if (location?.slug) return `/assets/locations/${location.slug}.jpg`;
  return PLACEHOLDER;
}

export function getTipImage(tip) {
  if (tip?.image) return tip.image;
  if (tip?.slug) return `/assets/tips/${tip.slug}.jpg`;
  return PLACEHOLDER;
}

export function imgTag(src, alt, loading = "lazy") {
  return `<img src="${src}" alt="${escapeHtml(alt)}" loading="${loading}" decoding="async" onerror="this.onerror=null;this.src='${PLACEHOLDER}';">`;
}

/** Len pre sekciu Tipy na výlet */
export function photoCard(tip, href, meta) {
  const src = getTipImage(tip);
  return `<a class="photo-card reveal" href="${href}">
    <div class="photo-card__media">${imgTag(src, tip.title)}</div>
    <div class="photo-card__body"><strong>${escapeHtml(tip.title)}</strong><span class="muted">${escapeHtml(meta)}</span></div>
  </a>`;
}

export function routeCardImage(location) {
  return imgTag(getLocationImage(location), location.name);
}
