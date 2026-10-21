# AgriSense Dashboard

Web dashboard for **AgriSense**, a satellite-based sugarcane monitoring platform for smallholder farms in Western Kenya, built by Geo-Spear. It turns Sentinel-2 vegetation indices into field-level views, alerts and recommendations for sugar mills and the farmers who supply them.

> **Status:** prototype front end. It talks to the AgriSense back-end services (accounts, GIS data, database, AI models and Earth-observation processing) deployed on Render.

## Two portals

**Institution portal** (desktop-first, for mills and extension teams)
- Dashboard with KPIs across farmers and parcels
- Land management: farmers and parcels
- Maps: parcel layers, basemaps and vegetation-index layers on OpenLayers
- Alerts, recommendations and harvest planning
- Reports, users and settings

**Farmer portal** (mobile-first)
- Dashboard and field list
- Field maps
- Alerts, inputs and reports

Access is role-based: farmers are routed to the farmer portal; admins and agronomists to the institution portal.

## Stack

React 18 · TypeScript · Vite · Tailwind CSS · shadcn/ui · OpenLayers 10 · TanStack Query · Zustand · Recharts · Vitest

## Project structure

```
src/
  pages/          institution/ and farmer/ portals, login
  components/     layout, maps (map container, layer panel, basemap switcher), shared UI
  services/       API clients: auth, farmers, parcels, maps, indices, alerts, analytics
  stores/         Zustand state stores
  hooks/, lib/, types/
```

## Run locally

```sh
npm install
cp .env.example .env   # set the back-end service URLs
npm run dev
```

Other scripts: `npm run build`, `npm run lint`, `npm test`.

### Environment variables

| Variable | Service |
|---|---|
| `VITE_ACCOUNTS_API_URL` | Authentication and users |
| `VITE_GIS_API_URL` | GIS data manager (parcels, layers) |
| `VITE_DB_API_URL` | Database service |
| `VITE_AI_API_URL` | AI models (anomalies, predictions) |
| `VITE_EO_PROCESSOR_API_URL` | Earth-observation processing (vegetation indices) |

## Author

Paul Wainaina Kimani, co-founder, Geo-Spear. [GitHub](https://github.com/PAUL-WK) · [Portfolio](https://paul-wk.github.io/Paul.W.Kimani)

The UI was scaffolded with Lovable and developed from there.
