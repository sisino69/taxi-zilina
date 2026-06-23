import { config, escapeHtml, pageUrl, phoneTel, siteUrl, trackUrl } from "./utils.mjs";
import { localBusinessSchema, websiteSchema } from "./schema.mjs";
import { getLocationImage } from "./media.mjs";

export function layout({ title, description, canonicalPath, body, schema = [], navCurrent = "", ogImage = "" }) {
  const canonical = pageUrl(canonicalPath);
  const schemas = [localBusinessSchema(), websiteSchema(), ...schema];
  trackUrl(canonicalPath);
  const image = ogImage || `${siteUrl}/assets/og-default.svg`;

  return `<!DOCTYPE html>
<html lang="sk">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}">
  <link rel="canonical" href="${canonical}">
  <meta name="robots" content="index,follow">
  <meta property="og:type" content="website">
  <meta property="og:locale" content="sk_SK">
  <meta property="og:site_name" content="${escapeHtml(config.siteName)}">
  <meta property="og:title" content="${escapeHtml(title)}">
  <meta property="og:description" content="${escapeHtml(description)}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:image" content="${escapeHtml(image)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:image" content="${escapeHtml(image)}">
  <link rel="stylesheet" href="/assets/styles.css">
  <link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
  ${schemas.map((entry) => `<script type="application/ld+json">${JSON.stringify(entry)}</script>`).join("\n  ")}
</head>
<body>
  <header class="site-header">
    <div class="container">
      <a class="logo" href="/"><span class="logo-mark">T</span><span>${escapeHtml(config.siteName)}</span></a>
      <nav class="nav" aria-label="Hlavná navigácia">
        <a href="/" ${navCurrent === "home" ? 'aria-current="page"' : ""}>Domov</a>
        <a href="/destinacie/" ${navCurrent === "destinacie" ? 'aria-current="page"' : ""}>Destinácie</a>
        <a href="/tipy-na-vylet/" ${navCurrent === "tipy" ? 'aria-current="page"' : ""}>Tipy na výlet</a>
        <a href="/letiskove-transfery/" ${navCurrent === "letisko" ? 'aria-current="page"' : ""}>Letiská</a>
        <a href="/cennik/" ${navCurrent === "cennik" ? 'aria-current="page"' : ""}>Cenník</a>
        <a href="/kontakt/" ${navCurrent === "kontakt" ? 'aria-current="page"' : ""}>Kontakt</a>
      </nav>
      <a class="btn btn-primary pulse-cta" href="tel:${phoneTel}">Volajte ${escapeHtml(config.phoneDisplay)}</a>
    </div>
  </header>
  <main>${body}</main>
  <footer class="site-footer">
    <div class="container footer-grid">
      <div>
        <strong>${escapeHtml(config.siteName)}</strong>
        <p>${escapeHtml(config.tagline)}. Nonstop preprava po Žiline, okrese aj na letiská.</p>
        <p><a href="tel:${phoneTel}">${escapeHtml(config.phoneDisplay)}</a> · <a href="mailto:${escapeHtml(config.email)}">${escapeHtml(config.email)}</a></p>
      </div>
      <div>
        <strong>Rýchle odkazy</strong>
        <ul>
          <li><a href="/tipy-na-vylet/terchova-vratna/">Výlet Terchová</a></li>
          <li><a href="/taxi-zilina-do-martin/">Taxi Žilina – Martin</a></li>
          <li><a href="/letiskovy-transfer-zilina/">Transfer letisko Žilina</a></li>
          <li><a href="/admin/">Admin</a></li>
        </ul>
      </div>
      <div>
        <strong>Adresa</strong>
        <p>${escapeHtml(config.address.street)}<br>${escapeHtml(config.address.postalCode)} ${escapeHtml(config.address.city)}</p>
      </div>
    </div>
  </footer>
  <script src="/assets/site.js" defer></script>
</body>
</html>`;
}

export function breadcrumbs(items) {
  return items
    .map((item, index) =>
      index === items.length - 1
        ? `<span>${escapeHtml(item.label)}</span>`
        : `<a href="${item.href}">${escapeHtml(item.label)}</a> /`
    )
    .join(" ");
}

export function faqBlock(faqs) {
  return `<section class="section reveal"><div class="container"><h2>Často kladené otázky</h2><div class="faq-list">${faqs
    .map((faq) => `<article class="faq-item"><h3>${escapeHtml(faq.q)}</h3><p>${escapeHtml(faq.a)}</p></article>`)
    .join("")}</div></div></section>`;
}

export function ctaBand(title, text) {
  return `<section class="container reveal"><div class="cta-band"><div><h2>${escapeHtml(title)}</h2><p class="muted">${escapeHtml(text)}</p></div><a class="btn btn-primary pulse-cta" href="tel:${phoneTel}">Objednať · ${escapeHtml(config.phoneDisplay)}</a></div></section>`;
}

export function routeCards(items, prefix, suffix = "") {
  return items
    .map(
      (item) =>
        `<a class="route-card reveal" href="/${prefix}${item.slug}${suffix}/">
          <div class="route-card__thumb"><img src="${getLocationImage(item)}" alt="${escapeHtml(item.name)}" loading="lazy" decoding="async"></div>
          <div class="route-card__content"><strong>${escapeHtml(item.name)}</strong><small>${item.distanceKm} km · cca ${item.durationMin} min</small></div>
        </a>`
    )
    .join("");
}
