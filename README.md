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

## Fotografie

| Typ | Kam nahrať | Príklad |
|-----|------------|---------|
| Destinácie (trasy) | `assets/locations/{slug}.jpg` | `terchova.jpg` |
| Tipy na výlet | `assets/tips/{slug}.jpg` | `terchova-vratna.jpg` |

Tipy na výlet sa zobrazujú **iba** na `/tipy-na-vylet/`. Kým fotku nenahrajete, zobrazí sa placeholder.

Alternatíva: v admin paneli nastavte URL fotky pri lokalite alebo v `data/trip-tips.json` pole `image`.

## Admin panel

URL: `/admin/` · predvolené heslo: `taxi2026` (zmeňte cez env `ADMIN_PASSWORD` na Verceli)

- správa lokalít a fotiek (URL obrázka)
- tipy na výlet
- kontakty, IČO, Google Maps, Facebook (`sameAs`)

Pre produkčné ukladanie nastavte na Verceli:
- `ADMIN_PASSWORD` – vlastné heslo
- `GITHUB_TOKEN` – token s právom `repo` (uloží zmeny do GitHubu → auto deploy)

## GEO checklist

Po nasadení doplňte v admin paneli alebo `data/config.json`:
- skutočný telefón a e-mail
- IČO / DIČ
- Google Maps URL
- Facebook / Instagram URL do `sameAs`
