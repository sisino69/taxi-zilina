import { escapeHtml } from "./utils.mjs";

const STOCK = {
  terchova: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80",
  "rajecka-teplice": "https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=1200&q=80",
  strecno: "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1200&q=80",
  cicmany: "https://images.unsplash.com/photo-1518780669617-497c321c0c34?auto=format&fit=crop&w=1200&q=80",
  martin: "https://images.unsplash.com/photo-1476514525535-07fb3b4d5ee1?auto=format&fit=crop&w=1200&q=80",
  lietava: "https://images.unsplash.com/photo-1590073242678-ac2a4430a8cc?auto=format&fit=crop&w=1200&q=80",
  zilina: "https://images.unsplash.com/photo-1449824913935-59a10b8d2000?auto=format&fit=crop&w=1200&q=80",
  bratislava: "https://images.unsplash.com/photo-1605649487212-47bdab064df7?auto=format&fit=crop&w=1200&q=80",
  default: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=1200&q=80",
};

export function getLocationImage(location) {
  if (location?.image) return location.image;
  if (location?.slug && STOCK[location.slug]) return STOCK[location.slug];
  return STOCK.default;
}

export function getTipImage(tip) {
  if (tip?.image) return tip.image;
  return getLocationImage({ slug: tip?.locationSlug });
}

export function photoCard(item, href, meta) {
  const src = getLocationImage(item.image ? item : { slug: item.locationSlug, image: item.image, name: item.name });
  const name = item.name || item.title;
  return `<a class="photo-card reveal" href="${href}">
    <div class="photo-card__media"><img src="${src}" alt="${escapeHtml(name)}" loading="lazy" decoding="async"></div>
    <div class="photo-card__body"><strong>${escapeHtml(name)}</strong><span class="muted">${escapeHtml(meta)}</span></div>
  </a>`;
}
