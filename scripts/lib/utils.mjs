import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
export const root = join(__dirname, "..", "..");
export const dist = join(root, "dist");

export const config = JSON.parse(readFileSync(join(root, "data", "config.json"), "utf8"));
export const locations = JSON.parse(readFileSync(join(root, "data", "locations.json"), "utf8"));
export const airports = JSON.parse(readFileSync(join(root, "data", "airports.json"), "utf8"));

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
  return `${siteUrl}${clean === "/" ? "/" : clean.endsWith("/") ? clean : `${clean}/`}`;
}

export function trackUrl(canonicalPath) {
  urls.push(canonicalPath === "/" ? "/" : canonicalPath.replace(/^\//, ""));
}
