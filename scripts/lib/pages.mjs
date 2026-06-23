import { airports, config, escapeHtml, locations, pageUrl, tripTips, writePage } from "./utils.mjs";
import { breadcrumbSchema, faqSchema, serviceSchema } from "./schema.mjs";
import { breadcrumbs, ctaBand, faqBlock, layout, routeCards } from "./layout.mjs";
import { getLocationImage, getTipImage, photoCard } from "./media.mjs";

function tipsForLocation(slug) {
  return tripTips.filter((t) => t.locationSlug === slug).slice(0, 2);
}

export function generateHomepage() {
  const okres = locations.filter((l) => l.region === "okres" && l.slug !== "zilina").slice(0, 8);
  const okolie = locations.filter((l) => l.region === "okolie").slice(0, 6);
  const featuredTips = tripTips.slice(0, 4);
  const faqs = [
    { q: "Ako rýchlo príde taxi v Žiline?", a: "Pri objednávke v meste je priemerný príchod do 10–15 minút." },
    { q: "Robíte aj nočné jazdy?", a: "Áno, taxislužba funguje nonstop 24/7 vrátane sviatkov." },
    { q: "Viezete na letisko Žilina?", a: "Áno, transfery na letisko Žilina (ILZ) aj diaľkové letiská." },
  ];

  const body = `
  <section class="hero hero--with-bg">
    <div class="hero-bg" aria-hidden="true"></div>
    <div class="container hero-grid">
      <div class="reveal">
        <span class="eyebrow">Nonstop taxislužba · Žilina a okolie</span>
        <h1 class="hero-title">Taxi Žilina – rýchla preprava po meste, okrese aj na letiská</h1>
        <p class="lead">Taxi z Žiliny do Terchovej, Rajeckej doliny, Martina, Bytče, na letisko Dolný Hričov alebo diaľkový transfer do Bratislavy a Viedne.</p>
        <div class="hero-actions">
          <a class="btn btn-primary pulse-cta" href="tel:${config.phone.replace(/\s/g, "")}">Objednať hneď</a>
          <a class="btn btn-secondary" href="/tipy-na-vylet/">Tipy na výlet</a>
        </div>
      </div>
      <aside class="hero-card reveal float-card">
        <dl>
          <div><dt>Dostupnosť</dt><dd>24/7</dd></div>
          <div><dt>Príchod v meste</dt><dd>10–15 min</dd></div>
          <div><dt>Cena od</dt><dd>${config.priceFrom} ${config.priceUnit}</dd></div>
          <div><dt>Platba</dt><dd>Hotovosť / karta</dd></div>
        </dl>
      </aside>
    </div>
  </section>
  <section class="section"><div class="container stats">
    <div class="stat reveal"><strong>${locations.length - 1}+</strong><span class="muted">destinácií</span></div>
    <div class="stat reveal"><strong>${tripTips.length}</strong><span class="muted">tipov na výlet</span></div>
    <div class="stat reveal"><strong>${airports.length}</strong><span class="muted">letiskových transferov</span></div>
    <div class="stat reveal"><strong>24/7</strong><span class="muted">nonstop prevádzka</span></div>
  </div></section>
  <section class="section"><div class="container">
    <div class="section-head reveal"><h2>Tipy na výlet v okolí</h2><a href="/tipy-na-vylet/">Všetky tipy</a></div>
    <div class="photo-grid">${featuredTips.map((t) => photoCard(t, `/tipy-na-vylet/${t.slug}/`, t.duration)).join("")}</div>
  </div></section>
  <section class="section"><div class="container">
    <div class="section-head reveal"><h2>Obľúbené trasy z Žiliny</h2><a href="/destinacie/">Zobraziť všetky</a></div>
    <div class="routes-grid">${routeCards(okres, "taxi-zilina-do-")}</div>
  </div></section>
  <section class="section"><div class="container">
    <div class="section-head reveal"><h2>Letiskové transfery</h2><a href="/letiskove-transfery/">Všetky letiská</a></div>
    <div class="grid-4">${airports.map((a) => `<a class="panel reveal" href="/letiskovy-transfer-${a.slug}/"><h3>${a.name}</h3><p class="muted">${a.iata} · ${a.distanceKm} km</p></a>`).join("")}</div>
  </div></section>
  <section class="section"><div class="container">
    <div class="section-head reveal"><h2>Okolie Žiliny</h2></div>
    <div class="routes-grid">${routeCards(okolie, "taxi-zilina-do-")}</div>
  </div></section>
  ${faqBlock(faqs)}
  ${ctaBand("Potrebujete taxi ešte dnes?", "Zavolajte a dostanete cenu aj čas príchodu.")}`;

  writePage("index.html", layout({
    title: "Taxi Žilina | Nonstop taxislužba a letiskové transfery",
    description: "Taxi Žilina nonstop 24/7. Preprava do Terchovej, Martina, Bytče, na letisko Dolný Hričov, Bratislava, Viedeň.",
    canonicalPath: "/",
    body,
    schema: [faqSchema(faqs)],
    navCurrent: "home",
  }));
}

export function generateRoutePage(location, direction) {
  const isTo = direction === "to";
  const slug = isTo ? `taxi-zilina-do-${location.slug}` : `taxi-${location.slug}-zilina`;
  const h1 = isTo ? `Taxi Žilina – ${location.name}` : `Taxi ${location.name} – Žilina`;
  const title = isTo ? `Taxi Žilina – ${location.name} | Nonstop preprava` : `Taxi ${location.name} – Žilina | Rýchly odvoz`;
  const description = isTo
    ? `Taxi z Žiliny do ${location.name}. ${location.distanceKm} km, cca ${location.durationMin} min. Nonstop dostupnosť.`
    : `Taxi z ${location.name} do Žiliny. Nonstop odvoz do centra, na stanicu alebo letisko.`;
  const reverseSlug = isTo ? `taxi-${location.slug}-zilina` : `taxi-zilina-do-${location.slug}`;
  const reverseLabel = isTo ? `${location.name} → Žilina` : `Žilina → ${location.name}`;
  const nearby = locations.filter((l) => l.slug !== location.slug && l.slug !== "zilina" && l.region === location.region).slice(0, 6);
  const tips = tipsForLocation(location.slug);
  const image = getLocationImage(location);
  const faqs = [
    { q: `Koľko stojí taxi do ${location.name}?`, a: `Orientačne ${location.distanceKm} km × ${config.priceFrom} ${config.priceUnit}. Presnú cenu potvrdí dispečing.` },
    { q: "Ako dlho trvá jazda?", a: `Typicky cca ${location.durationMin} minút (${location.distanceKm} km).` },
    { q: "Viezete aj v noci?", a: "Áno, nonstop vrátane víkendov a sviatkov." },
  ];

  const tipsBlock = tips.length
    ? `<section class="section reveal"><div class="container"><h2>Tipy na výlet v ${escapeHtml(location.name)}</h2><div class="photo-grid">${tips.map((t) => photoCard(t, `/tipy-na-vylet/${t.slug}/`, t.duration)).join("")}</div></div></section>`
    : "";

  const body = `
  <section class="hero hero--photo reveal">
    <div class="photo-hero"><img src="${image}" alt="${escapeHtml(location.name)}" loading="eager"><div class="photo-hero__overlay"></div></div>
    <div class="container hero--photo__content">
      <nav class="breadcrumb">${breadcrumbs([{ label: "Domov", href: "/" }, { label: "Destinácie", href: "/destinacie/" }, { label: h1, href: `/${slug}/` }])}</nav>
      <h1>${escapeHtml(h1)}</h1><p class="lead">${escapeHtml(description)}</p>
      <div class="hero-actions">
        <a class="btn btn-primary pulse-cta" href="tel:${config.phone.replace(/\s/g, "")}">Objednať trasu</a>
        <a class="btn btn-secondary" href="/${reverseSlug}/">${escapeHtml(reverseLabel)}</a>
      </div>
    </div>
  </section>
  <section class="section"><div class="container grid-3 reveal">
    <article class="panel"><h3>Vzdialenosť</h3><p><strong>${location.distanceKm} km</strong></p></article>
    <article class="panel"><h3>Čas jazdy</h3><p><strong>cca ${location.durationMin} min</strong></p></article>
    <article class="panel"><h3>Región</h3><p><strong>${escapeHtml(location.district)}</strong></p></article>
  </div></section>
  ${tipsBlock}
  <section class="section reveal"><div class="container"><h2>Ďalšie trasy v okolí</h2><div class="routes-grid">${routeCards(nearby, "taxi-zilina-do-")}</div></div></section>
  ${faqBlock(faqs)}${ctaBand(`Taxi ${location.name}`, config.phoneDisplay)}`;

  writePage(slug, layout({
    title, description, canonicalPath: `/${slug}/`, ogImage: image, body,
    schema: [
      breadcrumbSchema([
        { label: "Domov", href: "/", schemaUrl: pageUrl("/") },
        { label: "Destinácie", href: "/destinacie/", schemaUrl: pageUrl("/destinacie/") },
        { label: h1, href: `/${slug}/`, schemaUrl: pageUrl(`/${slug}/`) },
      ]),
      serviceSchema(h1, description),
      faqSchema(faqs),
    ],
    navCurrent: "destinacie",
  }));
}

export function generateAirportPage(airport) {
  const slug = `letiskovy-transfer-${airport.slug}`;
  const title = `Letiskový transfer ${airport.name} | Taxi Žilina`;
  const description = `Transfer medzi Žilinou a letiskom ${airport.name} (${airport.iata}). ${airport.distanceKm} km, cca ${airport.durationMin} min.`;
  const faqs = [
    { q: `Ako objednať transfer na ${airport.name}?`, a: `Zavolajte ${config.phoneDisplay} s dátumom, časom letu a počtom osôb.` },
    { q: "Vyzdvihnete ma pri prílete?", a: "Áno, transfery na letisko aj spätné transfery z letiska." },
    { q: "Je možná fixná cena?", a: "Pri diaľkových transferoch ponúkame vopred dohodnutú fixnú cenu." },
  ];

  const body = `
  <section class="hero hero--with-bg reveal"><div class="container">
    <nav class="breadcrumb">${breadcrumbs([{ label: "Domov", href: "/" }, { label: "Letiskové transfery", href: "/letiskove-transfery/" }, { label: airport.name, href: `/${slug}/` }])}</nav>
    <h1>Letiskový transfer ${escapeHtml(airport.name)}</h1><p class="lead">${escapeHtml(description)}</p>
    <a class="btn btn-primary pulse-cta" href="tel:${config.phone.replace(/\s/g, "")}">Rezervovať transfer</a>
  </div></section>
  <section class="section"><div class="container grid-3 reveal">
    <article class="panel"><h3>Letisko</h3><p><strong>${escapeHtml(airport.name)} (${airport.iata})</strong><br><span class="muted">${escapeHtml(airport.location)}</span></p></article>
    <article class="panel"><h3>Vzdialenosť</h3><p><strong>${airport.distanceKm} km</strong></p></article>
    <article class="panel"><h3>Čas jazdy</h3><p><strong>cca ${airport.durationMin} min</strong></p></article>
  </div></section>
  ${faqBlock(faqs)}${ctaBand(`Transfer ${airport.shortName}`, config.phoneDisplay)}`;

  writePage(slug, layout({
    title, description, canonicalPath: `/${slug}/`, body,
    schema: [
      breadcrumbSchema([
        { label: "Domov", href: "/", schemaUrl: pageUrl("/") },
        { label: "Letiskové transfery", href: "/letiskove-transfery/", schemaUrl: pageUrl("/letiskove-transfery/") },
        { label: airport.name, href: `/${slug}/`, schemaUrl: pageUrl(`/${slug}/`) },
      ]),
      serviceSchema(`Letiskový transfer ${airport.name}`, description),
      faqSchema(faqs),
    ],
    navCurrent: "letisko",
  }));
}

export function generateHubPages() {
  const okres = locations.filter((l) => l.region === "okres" && l.slug !== "zilina");
  const okolie = locations.filter((l) => l.region === "okolie");

  writePage("destinacie", layout({
    title: "Taxi destinácie zo Žiliny | Všetky obce a mestá",
    description: "Kompletný zoznam taxi trás zo Žiliny do obcí okresu Žilina a okolia.",
    canonicalPath: "/destinacie/",
    body: `<section class="hero hero--with-bg reveal"><div class="container"><h1>Všetky taxi destinácie zo Žiliny</h1><p class="lead">Každá destinácia má vlastnú SEO stránku s fotkou a tipmi na výlet.</p></div></section>
    <section class="section"><div class="container reveal"><h2>Okres Žilina (${okres.length})</h2><div class="dest-grid">${okres.map((l) => `<a class="chip" href="/taxi-zilina-do-${l.slug}/">${escapeHtml(l.name)}</a>`).join("")}</div></div></section>
    <section class="section"><div class="container reveal"><h2>Okolie (${okolie.length})</h2><div class="dest-grid">${okolie.map((l) => `<a class="chip" href="/taxi-zilina-do-${l.slug}/">${escapeHtml(l.name)}</a>`).join("")}</div></div></section>`,
    navCurrent: "destinacie",
  }));

  writePage("letiskove-transfery", layout({
    title: "Letiskové transfery Žilina | Bratislava, Viedeň, Katovice",
    description: "Letiskové transfery z a do Žiliny na všetky hlavné letiská.",
    canonicalPath: "/letiskove-transfery/",
    body: `<section class="hero hero--with-bg reveal"><div class="container"><h1>Letiskové transfery zo Žiliny</h1></div></section>
    <section class="section"><div class="container routes-grid">${airports.map((a) => `<a class="route-card reveal" href="/letiskovy-transfer-${a.slug}/"><div class="route-card__content"><strong>${escapeHtml(a.name)}</strong><small>${a.iata} · ${a.distanceKm} km</small></div></a>`).join("")}</div></section>`,
    navCurrent: "letisko",
  }));

  writePage("cennik", layout({
    title: "Cenník taxi Žilina",
    description: `Cenník od ${config.priceFrom} ${config.priceUnit}. Mestské, diaľkové a letiskové jazdy.`,
    canonicalPath: "/cennik/",
    body: `<section class="hero hero--with-bg reveal"><div class="container"><h1>Cenník taxi Žilina</h1><p class="lead">Presnú sumu potvrdí dispečing pred jazdou.</p></div></section>
    <section class="section"><div class="container grid-3 reveal">
      <article class="panel"><h3>Mestské jazdy</h3><p>Od ${config.priceFrom} ${config.priceUnit}</p></article>
      <article class="panel"><h3>Diaľkové trasy</h3><p>Fixná cena na vyžiadanie</p></article>
      <article class="panel"><h3>Letiskové transfery</h3><p>Individuálna ponuka</p></article>
    </div></section>${ctaBand("Chcete presnú cenu?", config.phoneDisplay)}`,
    navCurrent: "cennik",
  }));

  writePage("kontakt", layout({
    title: "Kontakt | Taxi Žilina nonstop",
    description: `Objednávka na ${config.phoneDisplay}.`,
    canonicalPath: "/kontakt/",
    body: `<section class="hero hero--with-bg reveal"><div class="container"><h1>Kontakt</h1><p class="lead">Nonstop dispečing.</p>
    <a class="btn btn-primary pulse-cta" href="tel:${config.phone.replace(/\s/g, "")}">${config.phoneDisplay}</a></div></section>
    <section class="section"><div class="container grid-3 reveal">
      <article class="panel"><h3>Adresa</h3><p>${config.address.street}<br>${config.address.postalCode} ${config.address.city}</p></article>
      <article class="panel"><h3>E-mail</h3><p>${config.email}</p></article>
      <article class="panel"><h3>Prevádzka</h3><p>Nonstop 24/7</p></article>
    </div></section>`,
    navCurrent: "kontakt",
  }));
}
