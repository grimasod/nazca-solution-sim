# Nazca Solution Simulation Experiment

Interactive Monte Carlo null-hypothesis simulation testing the **Nazca Great Circle Map Hypothesis**, live at [`sim.nazcasolution.com`](https://sim.nazcasolution.com/) (and embedded inside [`nazcasolution.com`](https://nazcasolution.com/)).

## Overview

Using spherical geodesy (`geodesy` n-vector spherical cross-track distance) and Gaussian CDF statistics (`gaussian`), the simulator compares how many target locations (Ancient Sites, Impact Craters, or Volcanoes) fall within a configurable corridor width (km) of the Nazca great circles versus thousands of randomized radial-center / great-circle configurations.

- **Stack:** Vue 3, TypeScript (strict), Pinia, Vite, Tailwind CSS, Vitest, Google Sheets API v4, Google Charts (`vue-google-charts`)
- **Architecture:**
  - `src/simulation/engine.ts` — Pure, deterministic spherical-geodesy hit counting, randomized radial-center generation, and Gaussian statistical aggregation (unit-tested with Vitest)
  - `src/composables/` — Google Sheets data loader, random coordinate/angle generators, and number formatters
  - `src/stores/` — Typed Pinia stores (`simulation`, `locations`, `radial-centers`, `ui`)
  - `src/views/` & `src/components/` — Simulation controls, location/radial inspectors, progress modal, results table, and histogram chart

## Requirements

- Node.js `>= 22` (see `.nvmrc`)
- `pnpm` (`>= 10` / `12.x`)

## Setup

```bash
pnpm install
cp .env.example .env
# Fill in VITE_SHEETS_API_KEY and sheet IDs/names in .env
```

> **Note:** `VITE_SHEETS_API_KEY` is bundled client-side and should be restricted in Google Cloud Console by HTTP referrer (`https://sim.nazcasolution.com/*`, `http://localhost:8012/*`) and scoped strictly to the Google Sheets API.

## Scripts

```bash
pnpm dev        # Start dev server on http://localhost:8012
pnpm test       # Run Vitest unit tests
pnpm typecheck  # Strict TypeScript check via vue-tsc
pnpm lint       # Lint TypeScript and Vue files via ESLint
pnpm build      # Production build into dist/
pnpm preview    # Preview production build on http://localhost:8013
```
