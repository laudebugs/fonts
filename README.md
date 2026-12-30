# Fonts to use in projects

Public font directory, variable-font studio, and pairing workbench hosted at [fonts.laudebugs.me](https://fonts.laudebugs.me). It indexes 535 typefaces across self-hosted Vercel Geist releases, global open-source foundries, Fontshare, Fontsource, Awwwards Free Fonts, and `laudebugs/uses`.

## How to use the site

1. **Preview live on `/`:** Enter custom specimen text and drag the Size, Weight, and Tracking sliders to compare families side by side in Grid or Editorial List view.
2. **Combine multi-select filters:** Stack choices inside **Style**, **Region**, **Source**, and **Licence** (`OR` within each row, `AND` across rows), or toggle **Variable Only** and **Live Preview Only**.
3. **Check licence rights:** Hover or focus any licence tag to read what each licence permits and restricts. Click a font's licence tag or country badge to filter the index.
4. **Inspect a single font at `/font/:slug`:** Adjust real OpenType variable axes (`wght`, `wdth`, `GRAD`, `opsz`, `slnt`, `ELSH`, `SOFT`, `WONK`, `CASL`, `YOPQ`), stroke thickness, and OpenType features. Review the waterfall, glyph anatomy loupe, and multi-source install snippets (`Self-Host`, `npm`, `Google Fonts`, `Bunny Fonts`, `Fontshare`, `Homebrew`, and upstream foundry links).
5. **Test external fonts locally:** For commercial or indie fonts hosted off-site, drop a local `.woff2`, `.ttf`, or `.otf` file into the detail stage. The browser loads it in memory only and parses its `fvar` variable axes without uploading files.
6. **Group fonts at `/lab`:** Open **Pairing Lab** to test a Heading, Body, and Mono trio across Editorial, Product UI, and Poster layouts. Browse curated live pairings, and filter suggestions or the live font mixer by vibe, style, region, and licence.

## Sources and licence boundaries

| Source | Hosting method | Licence policy |
|---|---|---|
| **Vercel Geist v1.10.0** (`Geist`, `Geist Mono`, `Geist Pixel`, `Geist Serif`) | Self-hosted WOFF2 in `app/public/fonts/geist/` | SIL OFL 1.1 (see `app/public/fonts/geist/OFL.txt`) |
| **Open-source foundries & Fontsource** (Velvetyne, Collletttivo, Warsaw Types, Republish, DOT COLON, SIL, Omnibus-Type, ETC, Google Fonts) | Live CSS via Google Fonts or Fontsource CDN | SIL OFL 1.1, CC0 1.0, Apache 2.0, or MIT |
| **Fontshare** (100 families) | Live CSS via `api.fontshare.com/v2/css` | Mix of SIL OFL 1.1 and ITF Free Font License (ITF binaries are never committed here) |
| **Awwwards Free Fonts & `laudebugs/uses`** | Live preview where matched in Fontsource/Fontshare; foundry links otherwise | Tagged per entry (`Free for Personal Use`, `Commercial License`, or `Check License`); commercial binaries are never redistributed |

## Repository layout

```
app/                        Vite + Cloudflare Workers web app (cf CLI + cloudflare.config.ts)
  public/fonts/geist/       Self-hosted SIL OFL 1.1 Vercel Geist WOFF2 files and OFL.txt
  src/components/           Header, logo, index view, /font/:slug studio, and /lab pairing workbench
  src/data/fonts.json       Generated 535-font catalog with region, country, axes, and licence metadata
  src/lib/                  Font loader, licence metadata, multi-select filter, install guides, local fvar parser
  tests/                    Catalog integrity, licence boundary, and /lab pairing tests
scripts/                    Catalog builder (build-font-catalog.mjs, report-fonts-data.mjs) and scaffold checks
docs/                       Standards, references, and workflow guides
```

## Develop and verify locally

```sh
cd app && npm ci
npm run dev       # Local Cloudflare Workers dev server via cf CLI
cd .. && make ci  # Docs, boundaries, TypeScript, and unit test gates
cd app && npm run build
```

Production deploys run through Cloudflare Workers Builds on pushes to `main` (`root: /app`, build `npm run build`, deploy `npm run deploy`).

## Licence

Application code is MIT-licensed; see [LICENSE](LICENSE). Bundled Vercel Geist webfonts are licensed under SIL OFL 1.1; see [app/public/fonts/geist/OFL.txt](app/public/fonts/geist/OFL.txt). Every catalogued typeface carries its own licence tag and upstream reference in `app/src/data/fonts.json`.
