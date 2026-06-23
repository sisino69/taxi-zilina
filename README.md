# Taxi Žilina – SEO web

Statický SEO web pre taxislužbu v Žiline s automaticky generovanými stránkami pre obce, okolie a letiskové transfery.

## Čo obsahuje

- **76+ destinácií** – všetky obce okresu Žilina + okolité mestá (Martin, Bytča, Čadca, Bratislava…)
- **Obojsmerné trasy** – `/taxi-zilina-do-terchova/` aj `/taxi-terchova-zilina/`
- **7 letiskových transferov** – Žilina, Bratislava, Viedeň, Katovice, Poprad, Košice, Ostrava
- **SEO** – canonical, Open Graph, JSON-LD (LocalBusiness, FAQ, Breadcrumb, Service), `sitemap.xml`, `robots.txt`, `llms.txt`

## Rýchly štart

```bash
npm run generate   # vygeneruje dist/
npm run serve      # lokálny náhľad na http://localhost:4321
```

## Úprava obsahu

1. **`data/config.json`** – telefón, e-mail, adresa, doména
2. **`data/locations.json`** – obce a mestá (slug, vzdialenosť, čas)
3. **`data/airports.json`** – letiskové transfery
4. **`assets/styles.css`** – vzhľad

Po úprave spustite znova `npm run generate`.

## Admin panel (úprava miest a obsahu)

URL: `/admin/` · predvolené heslo: `taxi2026` (zmeňte cez env `ADMIN_PASSWORD` na Verceli)

Web je **statický** — obsah sa generuje z JSON súborov v `data/`. Admin panel:

1. upravíte lokality, tipy alebo kontakty
2. kliknete **Uložiť** → zapíše sa `data/locations.json` (alebo `config.json`, `trip-tips.json`)
3. Vercel spustí `npm run generate` a prebuildí HTML (cca 1–2 min)

**Lokality:** každá položka vytvorí 2 stránky — `/taxi-zilina-do-{slug}/` a `/taxi-{slug}-zilina/`.

**Lokálny vývoj** (bez GitHub tokenu): po uložení spustite `npm run generate`.

**Produkcia na Verceli** — nastavte env premenné:
- `ADMIN_PASSWORD` — vlastné heslo
- `GITHUB_TOKEN` — token s právom `repo` (ukladá JSON do GitHubu → auto deploy)

Fotky sú zatiaľ vypnuté; neskôr ich môžeme znova zapnúť.

## GEO checklist

Po nasadení doplňte v admin paneli alebo `data/config.json`:
- skutočný telefón a e-mail
- IČO / DIČ
- Google Maps URL
- Facebook / Instagram URL do `sameAs`
