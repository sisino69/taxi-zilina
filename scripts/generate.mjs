import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { airports, config, dist, locations, pageUrl, root, siteUrl, tripTips, urls } from "./lib/utils.mjs";
import { generateAirportPage, generateHomepage, generateHubPages, generateRoutePage } from "./lib/pages.mjs";
import { generateTripTipPage, generateTripTipsHub } from "./lib/trip-pages.mjs";
import { generateAdminPage } from "./lib/admin.mjs";

function generateSeoFiles() {
  const uniqueUrls = [...new Set(urls.map((entry) => (entry === "/" ? "/" : `/${entry.replace(/\/$/, "")}/`)))];
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${uniqueUrls.map((path) => `  <url><loc>${pageUrl(path)}</loc><changefreq>weekly</changefreq><priority>${path === "/" ? "1.0" : "0.8"}</priority></url>`).join("\n")}
</urlset>`;
  writeFileSync(join(dist, "sitemap.xml"), sitemap, "utf8");
  writeFileSync(
    join(dist, "robots.txt"),
    `User-agent: *\nAllow: /\nSitemap: ${pageUrl("/sitemap.xml")}\n`,
    "utf8"
  );

  const llms = `# ${config.siteName}

> ${config.tagline}

## Kontakt
- Telefón: ${config.phoneDisplay}
- E-mail: ${config.email}
- Web: ${siteUrl}
- Adresa: ${config.address.street}, ${config.address.postalCode} ${config.address.city}

## Služby
- Nonstop taxi v Žiline a okolí (24/7)
- Preprava do ${locations.length - 1}+ obcí a miest
- Letiskové transfery: ${airports.map((a) => a.name).join(", ")}
- ${tripTips.length} tipov na výlet v okolí Žiliny

## Hlavné stránky
- ${pageUrl("/")}
- ${pageUrl("/destinacie/")}
- ${pageUrl("/tipy-na-vylet/")}
- ${pageUrl("/letiskove-transfery/")}
- ${pageUrl("/cennik/")}
- ${pageUrl("/kontakt/")}

## Príklady trás
${locations
  .filter((l) => ["terchova", "martin", "rajecka-teplice", "strecno"].includes(l.slug))
  .map((l) => `- ${pageUrl(`/taxi-zilina-do-${l.slug}/`)}`)
  .join("\n")}

Úplný index: ${pageUrl("/llms-full.txt")}
`;
  writeFileSync(join(dist, "llms.txt"), llms, "utf8");

  const full = `${llms}\n\n## Všetky destinácie\n${locations
    .filter((l) => l.slug !== "zilina")
    .map((l) => `- ${l.name}: ${pageUrl(`/taxi-zilina-do-${l.slug}/`)}`)
    .join("\n")}\n\n## Tipy na výlet\n${tripTips
    .map((t) => `- ${t.title}: ${pageUrl(`/tipy-na-vylet/${t.slug}/`)}`)
    .join("\n")}\n\n## Letiskové transfery\n${airports
    .map((a) => `- ${a.name}: ${pageUrl(`/letiskovy-transfer-${a.slug}/`)}`)
    .join("\n")}\n`;
  writeFileSync(join(dist, "llms-full.txt"), full, "utf8");
}

function countHtml(dir) {
  let count = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory() && entry.name !== "assets") count += countHtml(join(dir, entry.name));
    if (entry.isFile() && entry.name.endsWith(".html")) count += 1;
  }
  return count;
}

if (existsSync(dist)) rmSync(dist, { recursive: true, force: true });
mkdirSync(dist, { recursive: true });

generateHomepage();
generateHubPages();
generateTripTipsHub();
for (const tip of tripTips) generateTripTipPage(tip);
for (const location of locations) {
  if (location.slug === "zilina") continue;
  generateRoutePage(location, "to");
  generateRoutePage(location, "from");
}
for (const airport of airports) generateAirportPage(airport);
generateAdminPage();

mkdirSync(join(dist, "assets", "locations"), { recursive: true });
mkdirSync(join(dist, "assets", "tips"), { recursive: true });
cpSync(join(root, "assets"), join(dist, "assets"), { recursive: true });
generateSeoFiles();

console.log(`Hotovo: ${countHtml(dist)} HTML stránok v dist/`);
