import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { dist, writePage } from "./utils.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const ADMIN_JS = readFileSync(join(here, "admin-client.js"), "utf8");

function writeRaw(relativePath, content) {
  const filePath = join(dist, relativePath);
  mkdirSync(dirname(filePath), { recursive: true });
  writeFileSync(filePath, content, "utf8");
}

export function generateAdminPage() {
  writePage(
    "admin/index.html",
    `<!DOCTYPE html>
<html lang="sk">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex,nofollow">
  <title>Admin | Taxi Žilina</title>
  <link rel="stylesheet" href="/assets/styles.css">
  <link rel="stylesheet" href="/admin/admin.css">
</head>
<body class="admin-body">
  <main class="admin-shell">
    <section id="login-view" class="admin-card">
      <h1>Admin panel</h1>
      <p class="muted">Úprava lokalít, tipov a kontaktov pre statický web.</p>
      <label>Heslo<input id="admin-password" type="password" autocomplete="current-password"></label>
      <button id="login-btn" class="btn btn-primary">Prihlásiť</button>
      <p id="login-error" class="admin-error" hidden></p>
    </section>
    <section id="app-view" hidden>
      <header class="admin-top">
        <div>
          <h1>Admin panel</h1>
          <p class="muted">Úpravy sa uložia do <code>data/*.json</code> a Vercel pregeneruje statické HTML (1–2 min).</p>
        </div>
        <button id="logout-btn" class="btn btn-secondary">Odhlásiť</button>
      </header>
      <div class="admin-tabs">
        <button class="admin-tab is-active" data-tab="locations">Lokality</button>
        <button class="admin-tab" data-tab="tips">Tipy na výlet</button>
        <button class="admin-tab" data-tab="config">Nastavenia</button>
      </div>
      <div id="tab-locations" class="admin-panel">
        <p class="muted admin-note">Každá lokalita = 2 SEO stránky (Žilina → destinácia a späť). Po uložení počkajte na deploy.</p>
        <div class="admin-toolbar">
          <span id="locations-count" class="muted"></span>
          <button id="add-location" class="btn btn-secondary">+ Pridať lokalitu</button>
          <button id="save-locations" class="btn btn-primary">Uložiť lokality</button>
        </div>
        <div id="locations-list" class="admin-list"></div>
      </div>
      <div id="tab-tips" class="admin-panel" hidden>
        <div class="admin-toolbar">
          <button id="add-tip" class="btn btn-secondary">+ Pridať tip</button>
          <button id="save-tips" class="btn btn-primary">Uložiť tipy</button>
        </div>
        <div id="tips-list" class="admin-list"></div>
      </div>
      <div id="tab-config" class="admin-panel" hidden>
        <div class="admin-grid" id="config-form"></div>
        <button id="save-config" class="btn btn-primary">Uložiť nastavenia</button>
      </div>
      <p id="admin-status" class="admin-status" role="status"></p>
    </section>
  </main>
  <script src="/admin/admin.js" type="module"></script>
</body>
</html>`
  );

  writeRaw("admin/admin.css", ADMIN_CSS);
  writeRaw("admin/admin.js", ADMIN_JS);
}

const ADMIN_CSS = `body.admin-body{background:#0b1220}.admin-shell{width:min(960px,calc(100% - 2rem));margin:2rem auto}.admin-card,.admin-panel{background:#17233a;border:1px solid rgba(255,255,255,.08);border-radius:14px;padding:1.25rem}.admin-card{display:grid;gap:.75rem}label{display:grid;gap:.35rem;color:#9aa8bd}input,textarea,select{width:100%;padding:.75rem;border-radius:10px;border:1px solid rgba(255,255,255,.12);background:#0b1220;color:#eef2f7}textarea{min-height:90px}.admin-top{display:flex;justify-content:space-between;gap:1rem;align-items:center;margin-bottom:1rem}.admin-tabs{display:flex;gap:.5rem;margin-bottom:1rem;flex-wrap:wrap}.admin-tab{padding:.55rem .9rem;border-radius:999px;border:1px solid rgba(255,255,255,.12);background:transparent;color:#eef2f7;cursor:pointer}.admin-tab.is-active{background:rgba(245,185,66,.16);border-color:rgba(245,185,66,.35)}.admin-toolbar{display:flex;gap:.75rem;flex-wrap:wrap;align-items:center;margin-bottom:1rem}.admin-list{display:grid;gap:1rem}.admin-item{border:1px solid rgba(255,255,255,.08);border-radius:12px;padding:1rem;display:grid;gap:.65rem}.admin-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1rem;margin-bottom:1rem}.admin-error,.admin-status{color:#ffd978}.admin-status.is-error{color:#ffb4b4}.admin-hint,.admin-note{font-size:.9rem;margin:0}code{color:#f5b942}@media(max-width:800px){.admin-grid{grid-template-columns:1fr}}`;
