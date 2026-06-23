import { config, escapeHtml, findLocation, pageUrl, tripTips, writePage } from "./utils.mjs";
import { breadcrumbSchema, faqSchema, serviceSchema } from "./schema.mjs";
import { breadcrumbs, ctaBand, faqBlock, layout } from "./layout.mjs";

function tipCard(tip, href) {
  const excerpt = tip.summary.length > 140 ? `${tip.summary.slice(0, 140)}…` : tip.summary;
  return `<a class="tip-card panel reveal" href="${href}">
    <h3>${escapeHtml(tip.title)}</h3>
    <p class="muted">${escapeHtml(tip.duration)} · ${escapeHtml(tip.season)}</p>
    <p>${escapeHtml(excerpt)}</p>
  </a>`;
}

export function generateTripTipsHub() {
  const cards = tripTips
    .map((tip) => tipCard(tip, `/tipy-na-vylet/${tip.slug}/`))
    .join("");

  writePage("tipy-na-vylet", layout({
    title: "Tipy na výlet v okolí Žiliny | Taxi + turistika",
    description: "Najlepšie výlety v okolí Žiliny – Terchová, Rajecká dolina, Strečno, Čičmany. Objednajte taxi a vyrazte.",
    canonicalPath: "/tipy-na-vylet/",
    body: `
    <section class="hero hero--with-bg reveal"><div class="container">
      <span class="eyebrow">Turistika · Wellness · História</span>
      <h1>Tipy na výlet v okolí Žiliny</h1>
      <p class="lead">Kam sa vybrať na jeden deň z Žiliny? Pripravili sme overené tipy a rovno aj taxi trasu, aby ste sa nemuseli stresovať parkovaním.</p>
    </div></section>
    <section class="section"><div class="container tip-grid">${cards}</div></section>
    ${ctaBand("Taxi na výlet?", "Dovezieme vás na štart trasy a vyzdvihneme po túre.")}`,
    navCurrent: "tipy",
  }));
}

export function generateTripTipPage(tip) {
  const slug = `tipy-na-vylet/${tip.slug}`;
  const location = findLocation(tip.locationSlug);
  const highlights = tip.highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join("");
  const taxiHref = location && location.slug !== "zilina" ? `/taxi-zilina-do-${location.slug}/` : "/";
  const faqs = [
    { q: `Ako sa dostať do ${tip.title}?`, a: tip.taxiNote },
    { q: "Koľko času si rezervovať?", a: `Odporúčame ${tip.duration}. ${tip.season}.` },
    { q: "Vie taxi počkať pri výlete?", a: "Pri dohode vopred áno, alebo vás vyzdvihneme na dohodnutom mieste po skončení túry." },
  ];

  const body = `
  <section class="hero hero--with-bg reveal">
    <div class="container">
      <nav class="breadcrumb">${breadcrumbs([{ label: "Domov", href: "/" }, { label: "Tipy na výlet", href: "/tipy-na-vylet/" }, { label: tip.title, href: `/${slug}/` }])}</nav>
      <h1>${escapeHtml(tip.title)}</h1>
      <p class="lead">${escapeHtml(tip.summary)}</p>
      <div class="hero-actions">
        <a class="btn btn-primary pulse-cta" href="tel:${config.phone.replace(/\s/g, "")}">Objednať taxi</a>
        ${location ? `<a class="btn btn-secondary" href="${taxiHref}">Taxi do ${escapeHtml(location.name)}</a>` : ""}
      </div>
    </div>
  </section>
  <section class="section"><div class="container grid-3 reveal">
    <article class="panel"><h3>Trvanie</h3><p><strong>${escapeHtml(tip.duration)}</strong></p></article>
    <article class="panel"><h3>Sezóna</h3><p><strong>${escapeHtml(tip.season)}</strong></p></article>
    <article class="panel"><h3>Taxi tip</h3><p>${escapeHtml(tip.taxiNote)}</p></article>
  </div></section>
  <section class="section reveal"><div class="container">
    <h2>Čo nevynechať</h2>
    <ul class="highlight-list">${highlights}</ul>
  </div></section>
  ${faqBlock(faqs)}
  ${ctaBand(`Výlet: ${tip.title}`, "Zavolajte a dohodnite odvoz ešte dnes.")}`;

  writePage(slug, layout({
    title: `${tip.title} | Tip na výlet zo Žiliny`,
    description: tip.summary,
    canonicalPath: `/${slug}/`,
    body,
    schema: [
      breadcrumbSchema([
        { label: "Domov", href: "/", schemaUrl: pageUrl("/") },
        { label: "Tipy na výlet", href: "/tipy-na-vylet/", schemaUrl: pageUrl("/tipy-na-vylet/") },
        { label: tip.title, href: `/${slug}/`, schemaUrl: pageUrl(`/${slug}/`) },
      ]),
      {
        "@context": "https://schema.org",
        "@type": "TouristTrip",
        name: tip.title,
        description: tip.summary,
        touristType: "Family, Couple, Solo",
      },
      faqSchema(faqs),
    ],
    navCurrent: "tipy",
  }));
}
