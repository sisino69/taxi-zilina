import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { airports, config, dist, locations, pageUrl, root, siteUrl, urls } from "./lib/utils.mjs";
import { generateAirportPage, generateHomepage, generateHubPages, generateRoutePage } from "./lib/pages.mjs";

function generateSeoFiles() {
  const uniqueUrls = [...new Set(urls.map((entry) => (entry === "/" ? "/" : `/${entry.replace(/\/$/, "")}/`)))];
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${uniqueUrls.map((path) => `  <url><loc>${pageUrl(path)}</loc><changefreq>weekly</changefreq><priority>${path === "/" ? "1.0" : "0.8"}</priority></url>`).join("\n")}
</urlset>`;
  writeFileSync(join(dist, "sitemap.xml"), sitemap, "utf8");
  writeFileSync(join(dist, "robots.txt"), `User-agent: *\nAllow: /\nSitemap: ${pageUrl("/sitemap.xml")}\n`, "utf8");
  writeFileSync(join(dist, "llms.txt"), `# ${config.siteName}\n\n> ${config.tagline}\n\nTelefón: ${config.phoneDisplay}\nWeb: ${siteUrl}\n`, "utf8");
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
for (const location of locations) {
  if (location.slug === "zilina") continue;
  generateRoutePage(location, "to");
  generateRoutePage(location, "from");
}
for (const airport of airports) generateAirportPage(airport);

mkdirSync(join(dist, "assets"), { recursive: true });
cpSync(join(root, "assets"), join(dist, "assets"), { recursive: true });
generateSeoFiles();

console.log(`Hotovo: ${countHtml(dist)} HTML stránok v dist/`);
