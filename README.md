# Foundable Business Intelligence

An independent prototype exploring a business intelligence workspace that turns customer feedback and market context into useful business insights.

> This is an independent concept prototype. It is not affiliated with, endorsed by, or integrated with Foundable. It does not access Foundable's private systems.

## Features

- Business overview dashboard with customer sentiment and recurring feedback themes.
- CSV import for customer reviews, survey responses, or feedback exports.
- Lightweight keyword-based sentiment estimates and topic grouping.
- Competitor comparison workspace with clearly labeled illustrative sample data.
- Website review workflow that saves a URL but does not crawl it.
- Executive report preview and Markdown export.
- Editable business profile for the current browser session.

## Run locally

Requires Node.js 20.9+.

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Important prototype limitations

- Initial metrics, customer feedback, competitor names, competitor prices, and fit scores are illustrative sample data.
- Imported CSV feedback is analyzed locally in the browser using simple keyword matching. This is not a trained sentiment model and can misclassify nuanced feedback.
- The website page currently saves a URL only. It does not crawl pages, run performance checks, or assess accessibility.
- Competitor information is not fetched from the internet and must not be treated as verified market research.
- Business profile changes are held in component state and are not yet synced to a database.
- No external business, analytics, or Foundable API is connected.

## Production roadmap

1. Add authenticated workspaces and persistent business profiles.
2. Build source-backed competitor research with citations, timestamps, and confidence indicators.
3. Add a secure website crawler and browser-based performance/accessibility checks.
4. Replace keyword sentiment with a tested NLP pipeline and human review controls.
5. Add scheduled refreshes, report history, and team collaboration.
6. Connect to Foundable only through an authorized API, MCP server, or partner integration.

## Privacy

CSV analysis runs in the browser in this prototype. The uploaded file is not sent to a server by this application. Do not upload sensitive customer information unless you have permission and an appropriate privacy process.
