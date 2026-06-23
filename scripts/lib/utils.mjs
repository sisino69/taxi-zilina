import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
export const root = join(__dirname, "..", "..");
export const dist = join(root, "dist");
export const dataDir = join(root, "data");

export const config = JSON.parse(readFileSync(join(dataDir, "config.json"), "utf8"));
export const locations = JSON.parse(readFileSync(join(dataDir, "locations.json"), "utf8"));
export const airports = JSON.parse(readFileSync(join(dataDir, "airports.json"), "utf8"));
export const tripTips = JSON.parse(readFileSync(join(dataDir, "trip-tips.json"), "utf8"));

export const siteUrl = config.siteUrl.replace(/\/$/, "");
export const phoneTel = config.phone.replace(/\s/g, "");
export const urls = [];

export function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function writePage(relativePath, html) {
  const isFile = relativePath.endsWith(".html");
  const filePath = isFile ? join(dist, relativePath) : join(dist, relativePath, "index.html");
  mkdirSync(dirname(filePath), { recursive: true });
  writeFileSync(filePath, html, "utf8");
}

export function pageUrl(path = "/") {
  const clean = path.startsWith("/") ? path : `/${path}`;
  if (clean === "/") return `${siteUrl}/`;
  if (/\.[a-z0-9]+$/i.test(clean)) return `${siteUrl}${clean}`;
  return `${siteUrl}${clean.endsWith("/") ? clean : `${clean}/`}`;
}

export function trackUrl(canonicalPath) {
  urls.push(canonicalPath === "/" ? "/" : canonicalPath.replace(/^\//, ""));
}

export function findLocation(slug) {
  return locations.find((l) => l.slug === slug);
}
