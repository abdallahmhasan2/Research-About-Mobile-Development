# DevAtlas

DevAtlas is a responsive, installable mobile app market explorer built with React, TypeScript, Vite, and Tailwind CSS. It compares app development languages and frameworks across 10 major hiring markets, including demand indexes, salary ranges, learning difficulty, and category-specific recommendations.

**Live website:** https://abdallahmhasan2.github.io/Research-About-Mobile-Development/

## Features

- Interactive demand and salary comparison chart
- Country-by-country hiring market explorer
- Language search and category filtering
- Side-by-side comparison for up to three languages
- CSV export for market and language data
- Installable PWA with offline asset caching
- Mobile bottom navigation and accessible keyboard controls

## Run locally

Requires Node.js 20 or newer.

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Production build

```bash
npm run lint
npm run build
npm run preview
```

The generated `dist` directory can be hosted by any static web server.

## Deployment

The repository includes a GitHub Actions workflow that builds and publishes the site to GitHub Pages:

1. Push changes to `main`.
2. In GitHub, open **Settings > Pages**.
3. Under **Build and deployment**, select **GitHub Actions** as the source.
4. Use the deployment URL shown in the Pages settings.

## Data notice

The figures in this application are illustrative market benchmarks intended for educational research. Demand indexes and salary ranges vary significantly by employer, role, experience, currency, and reporting source. They should not be treated as official employment statistics or guaranteed compensation.
