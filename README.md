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

## Nasadenie

Nahrajte obsah priečinka `dist/` na hosting (Netlify, Cloudflare Pages, VPS). Nastavte doménu v `data/config.json` pred generovaním.
