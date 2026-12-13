# Kundali Pro

[![CI](https://github.com/Arvind0099/kundali-pro/actions/workflows/ci.yml/badge.svg)](https://github.com/Arvind0099/kundali-pro/actions/workflows/ci.yml)
[![License: AGPL v3](https://img.shields.io/badge/license-AGPL--3.0-blue.svg)](LICENSE)

A Vedic birth-chart (Janam Kundali) calculator and reader. It computes the chart from an
astronomical ephemeris, then explains every table in plain language, in English and Hindi.
The calculation engine is plain JavaScript with no DOM dependency: the same code runs in the
browser, in a Cloudflare Worker behind a JSON API, and in the tests.

**Live:** https://kundali.arvind.eu.org

![Kundali Pro landing page](docs/images/landing.png)

| Overview | Divisional charts |
|---|---|
| ![Overview](docs/images/overview.png) | ![Divisional charts](docs/images/charts.png) |

| Dasha | Doshas |
|---|---|
| ![Dasha](docs/images/dasha.png) | ![Doshas](docs/images/doshas.png) |

The screenshots show the built-in sample chart on the live site.

## How it is built

```mermaid
flowchart LR
  subgraph Engine["src/engine (pure JavaScript)"]
    Astro["astro.js<br/>ephemeris, ayanamsa"] --> Chart["chart.js, vargas.js"]
    Chart --> Mods["dasha, doshas, yogas, strength,<br/>panchang, kp, gochar, matching"]
    Mods --> Report["report.js, varshphal.js"]
  end
  Engine -- "esbuild bundle" --> Browser["Browser app<br/>charts, panels, export"]
  Engine --> Worker["Cloudflare Worker<br/>/api/kundali, /api/match"]
  Worker --> AI["Workers AI<br/>Hindi translation, cached"]
  Worker --> Paste["Report sharing<br/>gzip + sandboxed viewer"]
  Engine --> Tests["test/*.mjs"]
```

- **Charts are computed on the visitor's device.** Birth details go to the server only when the
  visitor uses the API, shares a report, or asks for server-side Hindi translation.
- **Planet positions** come from [Astronomy Engine](https://github.com/cosinekitty/astronomy),
  converted to sidereal longitudes with a choice of Lahiri, KP or Raman ayanamsa.
- **Festivals are rules, not a table.** Each one is a lunar month (with Adhik-maas detection), a
  tithi and an observance time, computed from Sun and Moon positions for any year.
- **Shared reports** are packed with gzip, size-bounded on the way in and out, accepted only from
  the site's own origin, rate-limited per IP, and served back under a sandbox
  Content-Security-Policy with scripts disabled.

## What it computes
- Sidereal planets (Astronomy Engine ephemeris, Lahiri / KP / Raman ayanamsa, mean or true Rahu), Lagna, MC, Sripati Bhava Chalit, KP star/sub lords
- 16 divisional charts (D1–D60), Vargottama, D60 deities; North & South Indian charts, zodiac wheel
- Panchang at birth (tithi/nakshatra/yoga/karana with end times, vara by sunrise, hora, Rahu kaal, masa, samvat, ritu, ayana) + Avakhada chakra
- Vimshottari (MD/AD/PD) and Yogini dasha, timelines
- Doshas: Mangal (with cancellations), Kaal Sarp (12 types, full/partial), Sade Sati & Dhaiya lifetime timeline, Pitra, Grahan, Guru Chandal, Shrapit, Angarak, Vish, Gandmool, Kemadruma, Shakata
- 30+ yogas (Pancha Mahapurusha, Gaja Kesari, Raja/Dhana, Vipareeta, Neecha Bhanga, Parivartana, …)
- Ashtakavarga (BAV + SAV), Shadbala, Vimshopaka, avasthas, Jaimini karakas & arudhas, Gochar + upcoming ingress
- Remedies (gemstones, mantras, rudraksha, daan), predictions, Guna Milan (36)
- **Varshphal (Is Saal)**: Tajik Varsha Pravesh chart, Muntha, Varsheshwar, 6 life areas for the year, opportunities & cautions, eclipses, month-by-month forecast (dasha + gochar + Ashtakavarga), any year via `age`
- **Life Report (Jeevan Phal)**: spouse nature/meeting/direction, marriage timing (dasha + Jupiter–Saturn double transit), career fields & peak periods, wealth, health & prakriti, education, children, family, foreign, property, spirituality, Mahadasha life phases, numerology

- **Deep analysis**: KP system (Placidus cusps, star/sub lords, A-B-C-D significators, ruling planets), special lagnas (Bhava/Hora/Ghati/Sree/Indu), upagrahas (Dhuma… Gulika, Mandi), Yogi/Avayogi, Bhrigu Bindu, Deeptadi & Lajjitadi avasthas, Ishta-Kashta, Pushkara/Gandanta, functional nature & Badhaka, Sudarshan Chakra, Tara Bala, 32 Nabhasa yogas, Prastara Ashtakavarga, Ashtottari & Jaimini Chara dasha, Sookshma/Prana dasha, Lal Kitab (pakka ghar, 9 rin, upay)
- **More depth**: 10 Porutham (South Indian) matching with Rajju/Vedha, Gochar Vedha & Kakshya, 5-year transit hits over natal points, 30-day Shubh-din calendar, today's Panchang, Jaimini Argala & Rashi drishti, Bhava Bala, drishti virupa matrix, Dasha chhidra/sandhi, Tajik Patyayini dasha, Navamsha (D9) & Dashamsha (D10) analysis, Prashna (chart for now)
- **Dasha guide** (English + Hindi): for every Mahadasha/Antardasha — what it can bring, risks, do's, don'ts and money advice
- **Hindi mode**: full UI dictionary and hand-written Hindi text; remaining long sentences are translated on demand (Chrome on-device Translator, else `/api/translate` using Workers AI with edge caching)

## API

| Route | Purpose |
|---|---|
| `GET` or `POST /api/kundali` | Full chart for a date, time, latitude, longitude and timezone |
| `GET` or `POST /api/match` | Guna Milan and Porutham for two charts |
| `GET /api/geo` | City search for the birth-place field |
| `/api/translate` | Hindi translation of report sentences (Workers AI, edge-cached) |
| `POST /api/reports`, `GET /reports/:id` | Share a generated report and view a shared one |
| `GET /api/health` | Liveness |

The site has an API page with parameters, cURL samples and response shapes.

## Run it

```bash
npm install
npm run build    # bundles src/engine into public/js/engine.js
npm run dev      # http://localhost:8787
npm test         # 17 scripts
npm run deploy
```

## Tests

`npm test` runs engine smoke tests and assertion-based checks: input validation, the report and
share round trip, Pitru Paksha dates against published 2025 to 2027 dates, festival dates against
published 2026 to 2027 dates (10 of 11 match exactly; Holi 2027 differs by a day because of Bhadra
conventions), and a two-person comparison that proves the output depends on the chart.

## Layout

| Path | Contents |
|---|---|
| `src/engine/` | The calculation engine, one module per topic |
| `src/worker.js` | Worker: API routes; everything else is static files from `public/` |
| `src/reports.js` | Report sharing |
| `public/js/` | UI: `app.js`, `charts.js`, panels, export, Hindi dictionary |
| `public/js/engine.js` | Generated by `npm run build`, not committed |
| `test/` | Test scripts and the runner |

## A note on what this is

This is a calculation and presentation tool for a traditional system. The astronomy (planet
positions, tithi, sunrise) is checked against published sources. The interpretations follow
classical rules and are not claims about anyone's future.

## Credits

- [Astronomy Engine](https://github.com/cosinekitty/astronomy) (MIT) for the ephemeris.
- The Devanagari report font in `public/fonts/` is under the SIL Open Font License (`OFL.txt`).

## License

Copyright © 2026 Prashant Singh.

Released under the [GNU Affero General Public License v3.0](LICENSE). You can read, run and modify
the code. If you run a modified version as a service for other people, you must publish your changes
under the same licence.
