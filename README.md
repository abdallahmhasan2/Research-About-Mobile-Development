# DevAtlas

DevAtlas is a responsive, installable mobile app market explorer built with React, TypeScript, Vite, and Tailwind CSS. It compares app development languages and frameworks across 10 major hiring markets, including demand indexes, salary ranges, learning difficulty, and category-specific recommendations.

**Live website:** https://abdallahmhasan2.github.io/Research-About-Mobile-Development/

[Releases](https://github.com/abdallahmhasan2/Research-About-Mobile-Development/releases) · [Source code](https://github.com/abdallahmhasan2/Research-About-Mobile-Development) · [Report an issue](https://github.com/abdallahmhasan2/Research-About-Mobile-Development/issues)

## Features

- Interactive demand and salary comparison chart
- Country-by-country hiring market explorer
- Language search and category filtering
- Side-by-side comparison for up to three languages
- CSV export for market and language data
- Developer workspace with tasks, Pomodoro focus sessions, notes, code snippets, goals, and journal tools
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

Use `npm run check` to run both type checking and the production build.

## Project structure

```text
.github/workflows/  GitHub Pages and release automation
public/             PWA icons and static public assets
app/                Native Android application module
src/
  components/       User interface views and panels
  data/             Language and country benchmark data
  hooks/            PWA installation and connectivity hooks
  utils/            Utility generators
  App.tsx           Application state and navigation
  main.tsx          React entry point
README.md           Project overview and setup
CHANGELOG.md        Release history
```

## Deployment

The repository includes a GitHub Actions workflow that builds and publishes the site to GitHub Pages:

1. Push changes to `main`.
2. In GitHub, open **Settings > Pages**.
3. Under **Build and deployment**, select **GitHub Actions** as the source.
4. Use the deployment URL shown in the Pages settings.

## Data notice

The figures in this application are illustrative market benchmarks intended for educational research. Demand indexes and salary ranges vary significantly by employer, role, experience, currency, and reporting source. They should not be treated as official employment statistics or guaranteed compensation.
