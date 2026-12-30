#!/usr/bin/env node
/**
 * Builds app/src/data/fonts.json by merging:
 *  1. Vercel Geist v1.10.0 (self-hosted OFL 1.1 WOFF2s)
 *  2. laudebugs/uses coding & editorial fonts
 *  3. Scaffold open-licensed families & flagship variable fonts
 *  4. Fontshare catalog (100 families with exact SIL OFL vs ITF FFL licences)
 *  5. All 288 Awwwards Free Fonts collection entries (enriched with Fontsource/Fontshare)
 */
import fs from "node:fs";
import path from "node:path";

const SCRATCH = process.env.SCRATCH_DIR || "/Users/laudebugs/.gemini/antigravity/brain/f0b027e0-8e37-4b2e-8a75-a65c65a72727/scratch";
const OUT_FILE = path.resolve("app/src/data/fonts.json");

const awwwardsRaw = JSON.parse(fs.readFileSync(path.join(SCRATCH, "awwwards-free-fonts-clean.json"), "utf8"));
const fontsourceRaw = JSON.parse(fs.readFileSync(path.join(SCRATCH, "fontsource-index.json"), "utf8"));
const fontshareObj = JSON.parse(fs.readFileSync(path.join(SCRATCH, "fontshare-index.json"), "utf8"));
const fontshareRaw = Array.isArray(fontshareObj) ? fontshareObj : (fontshareObj.fonts || []);

function slugify(name) {
  return String(name)
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function normKey(name) {
  return String(name)
    .toLowerCase()
    .replace(/\b(free|font|typeface|family|display|variable|pro|regular|sans-serif)\b/g, " ")
    .replace(/[^a-z0-9]+/g, "")
    .trim();
}

function exactKey(name) {
  return String(name).toLowerCase().replace(/[^a-z0-9]+/g, "").trim();
}

// Build lookup maps for Fontsource (3,359 open-licensed families)
const fsByExact = new Map();
const fsByNorm = new Map();
for (const f of fontsourceRaw) {
  fsByExact.set(exactKey(f.family), f);
  fsByExact.set(exactKey(f.id), f);
  const nk = normKey(f.family);
  if (nk.length >= 4 && !fsByNorm.has(nk)) fsByNorm.set(nk, f);
}

// Known multi-axis variable metadata for flagship variable fonts
const KNOWN_AXES = {
  "geist": [
    { tag: "wght", name: "Weight", min: 100, max: 900, def: 400, step: 1 }
  ],
  "geist-mono": [
    { tag: "wght", name: "Weight", min: 100, max: 900, def: 400, step: 1 }
  ],
  "geist-pixel": [
    {
      tag: "ELSH",
      name: "Element Shape",
      min: 0,
      max: 100,
      def: 1,
      step: 1,
      stops: [
        { label: "Square", value: 1 },
        { label: "Circle", value: 20 },
        { label: "Grid", value: 40 },
        { label: "Triangle", value: 60 },
        { label: "Line", value: 80 }
      ]
    }
  ],
  "geist-serif": [
    {
      tag: "ELSH",
      name: "Element Shape",
      min: 0,
      max: 100,
      def: 0,
      step: 1,
      stops: [
        { label: "Regular", value: 0 },
        { label: "Square", value: 25 },
        { label: "Triangle", value: 50 },
        { label: "Heart", value: 100 }
      ]
    }
  ],
  "inter": [
    { tag: "wght", name: "Weight", min: 100, max: 900, def: 400, step: 1 },
    { tag: "opsz", name: "Optical Size", min: 14, max: 32, def: 24, step: 1, unit: "pt" }
  ],
  "roboto-flex": [
    { tag: "wght", name: "Weight", min: 100, max: 1000, def: 400, step: 1 },
    { tag: "wdth", name: "Width", min: 25, max: 151, def: 100, step: 1, unit: "%" },
    { tag: "GRAD", name: "Grade / Thickness", min: -200, max: 150, def: 0, step: 1 },
    { tag: "opsz", name: "Optical Size", min: 8, max: 144, def: 48, step: 1, unit: "pt" },
    { tag: "slnt", name: "Slant", min: -10, max: 0, def: 0, step: 0.5, unit: "°" }
  ],
  "fraunces": [
    { tag: "wght", name: "Weight", min: 100, max: 900, def: 400, step: 1 },
    { tag: "opsz", name: "Optical Size", min: 9, max: 144, def: 48, step: 1, unit: "pt" },
    { tag: "SOFT", name: "Softness", min: 0, max: 100, def: 0, step: 1 },
    { tag: "WONK", name: "Wonky", min: 0, max: 1, def: 1, step: 1 }
  ],
  "recursive": [
    { tag: "wght", name: "Weight", min: 300, max: 1000, def: 400, step: 1 },
    { tag: "CASL", name: "Casual", min: 0, max: 1, def: 0, step: 0.01 },
    { tag: "MONO", name: "Monospace", min: 0, max: 1, def: 1, step: 0.01 },
    { tag: "slnt", name: "Slant", min: -15, max: 0, def: 0, step: 0.5, unit: "°" },
    { tag: "CRSV", name: "Cursive", min: 0, max: 1, def: 0.5, step: 0.5 }
  ],
  "bricolage-grotesque": [
    { tag: "wght", name: "Weight", min: 200, max: 800, def: 400, step: 1 },
    { tag: "wdth", name: "Width", min: 75, max: 100, def: 100, step: 1, unit: "%" },
    { tag: "opsz", name: "Optical Size", min: 12, max: 96, def: 48, step: 1, unit: "pt" }
  ],
  "newsreader": [
    { tag: "wght", name: "Weight", min: 200, max: 800, def: 400, step: 1 },
    { tag: "opsz", name: "Optical Size", min: 6, max: 72, def: 36, step: 1, unit: "pt" }
  ],
  "dm-sans": [
    { tag: "wght", name: "Weight", min: 100, max: 1000, def: 400, step: 1 },
    { tag: "opsz", name: "Optical Size", min: 9, max: 40, def: 24, step: 1, unit: "pt" }
  ],
  "archivo": [
    { tag: "wght", name: "Weight", min: 100, max: 900, def: 400, step: 1 },
    { tag: "wdth", name: "Width", min: 62, max: 125, def: 100, step: 1, unit: "%" }
  ],
  "anybody": [
    { tag: "wght", name: "Weight", min: 100, max: 900, def: 500, step: 1 },
    { tag: "wdth", name: "Width", min: 50, max: 150, def: 100, step: 1, unit: "%" }
  ],
  "inconsolata": [
    { tag: "wght", name: "Weight", min: 200, max: 900, def: 400, step: 1 },
    { tag: "wdth", name: "Width", min: 50, max: 200, def: 100, step: 1, unit: "%" }
  ],
  "doto": [
    { tag: "wght", name: "Weight", min: 100, max: 900, def: 600, step: 1 },
    { tag: "ROND", name: "Roundness", min: 0, max: 100, def: 50, step: 1 }
  ]
};

function mapCategory(raw, name = "") {
  const n = name.toLowerCase();
  const r = String(raw || "").toLowerCase();
  if (/(pixel|bitmap|dot|8-bit|retro|doto|silkscreen|vt323|press start|jacquard)/.test(n)) return "pixel";
  if (r.includes("mono") || /(mono|code|plex mono|fira code|cascadia|inconsolata|jetbrains)/.test(n)) return "mono";
  if (r.includes("serif") && !r.includes("sans")) return "serif";
  if (r.includes("script") || r.includes("handwriting") || /(script|brush|callig|cursive|hand)/.test(n)) return "script";
  if (r.includes("display") || r.includes("slab") || /(display|condensed|extended|wide|black|poster|stencil|gothic|heavy|ultra|brutal)/.test(n)) return "display";
  if (r.includes("sans") || r.includes("grotesk") || /(sans|grotesk|grotesque|helvetica|inter|satoshi|geist|switzer)/.test(n)) return "sans";
  return "display";
}

function defaultWeightAxis(weights) {
  const valid = (weights || []).filter((w) => w >= 100 && w <= 1000);
  const min = valid.length ? Math.min(...valid) : 100;
  const max = valid.length ? Math.max(...valid) : 900;
  if (min === max) return [];
  return [{ tag: "wght", name: "Weight", min, max, def: Math.min(max, Math.max(min, 400)), step: 1 }];
}

const bySlug = new Map();

function upsertFont(entry) {
  const slug = entry.slug || slugify(entry.name);
  const existing = bySlug.get(slug);
  if (!existing) {
    bySlug.set(slug, { ...entry, slug });
    return;
  }
  // Merge sources & enrich missing fields without downgrading self-hosted/live providers
  const providerRank = { "self-hosted": 5, "google": 4, "fontsource": 3, "fontshare": 2, "external": 1 };
  const mergedSources = Array.from(new Set([...(existing.sources || []), ...(entry.sources || [])]));
  const mergedTags = Array.from(new Set([...(existing.tags || []), ...(entry.tags || [])]));
  const keepNewProvider = (providerRank[entry.provider] || 0) > (providerRank[existing.provider] || 0);

  bySlug.set(slug, {
    ...existing,
    ...(keepNewProvider ? {
      provider: entry.provider,
      cssFamily: entry.cssFamily,
      license: entry.license,
      licenseNote: entry.licenseNote,
      variable: entry.variable || existing.variable,
      axes: entry.axes?.length ? entry.axes : existing.axes,
      weights: entry.weights?.length ? entry.weights : existing.weights,
      hasItalic: entry.hasItalic || existing.hasItalic,
      selfHostedFiles: entry.selfHostedFiles || existing.selfHostedFiles
    } : {}),
    sources: mergedSources,
    tags: mergedTags,
    fontsourceId: existing.fontsourceId || entry.fontsourceId,
    googleFamily: existing.googleFamily || entry.googleFamily,
    fontshareSlug: existing.fontshareSlug || entry.fontshareSlug,
    homebrewCask: existing.homebrewCask || entry.homebrewCask,
    githubRepo: existing.githubRepo || entry.githubRepo,
    awwwardsUrl: existing.awwwardsUrl || entry.awwwardsUrl,
    featuredRank: Math.min(existing.featuredRank ?? 9999, entry.featuredRank ?? 9999),
    description: existing.description || entry.description
  });
}

// ---- 1. VERCEL GEIST (SELF-HOSTED OFL 1.1) ----
const geistFonts = [
  {
    slug: "geist-pixel",
    name: "Geist Pixel",
    cssFamily: "Geist Pixel",
    designer: "Vercel & Basement Studio",
    category: "pixel",
    sources: ["vercel", "scaffold"],
    license: "OFL-1.1",
    licenseNote: "SIL Open Font License 1.1. Self-hosted on fonts.laudebugs.me from vercel/geist-font v1.10.0.",
    variable: true,
    axes: KNOWN_AXES["geist-pixel"],
    weights: [400],
    hasItalic: false,
    openType: ["tnum", "zero", "case"],
    provider: "self-hosted",
    selfHostedFiles: [
      { file: "/fonts/geist/GeistPixelVF.woff2", weight: "400", label: "Variable (ELSH)" },
      { file: "/fonts/geist/GeistPixel-Square.woff2", weight: "400", label: "Square" },
      { file: "/fonts/geist/GeistPixel-Grid.woff2", weight: "400", label: "Grid" },
      { file: "/fonts/geist/GeistPixel-Circle.woff2", weight: "400", label: "Circle" },
      { file: "/fonts/geist/GeistPixel-Triangle.woff2", weight: "400", label: "Triangle" },
      { file: "/fonts/geist/GeistPixel-Line.woff2", weight: "400", label: "Line" }
    ],
    githubRepo: "vercel/geist-font",
    foundryUrl: "https://vercel.com/font?type=pixel",
    tags: ["pixel", "variable", "elsh-axis", "self-hosted", "retro", "display"],
    description: "Bitmap-inspired pixel family built on Geist Mono's grid with a continuous ELSH (Element Shape) variable axis spanning Square, Circle, Grid, Triangle, and Line.",
    featuredRank: 1
  },
  {
    slug: "geist",
    name: "Geist",
    cssFamily: "Geist",
    designer: "Vercel & Basement Studio",
    category: "sans",
    sources: ["vercel", "scaffold"],
    license: "OFL-1.1",
    licenseNote: "SIL Open Font License 1.1. Self-hosted variable WOFF2 on fonts.laudebugs.me.",
    variable: true,
    axes: KNOWN_AXES["geist"],
    weights: [100, 200, 300, 400, 500, 600, 700, 800, 900],
    hasItalic: true,
    openType: ["liga", "kern", "tnum", "zero", "ss01", "ss03"],
    provider: "self-hosted",
    selfHostedFiles: [
      { file: "/fonts/geist/Geist[wght].woff2", weight: "100 900", style: "normal", label: "Variable Roman" },
      { file: "/fonts/geist/Geist-Italic[wght].woff2", weight: "100 900", style: "italic", label: "Variable Italic" }
    ],
    fontsourceId: "geist",
    googleFamily: "Geist",
    homebrewCask: "font-geist",
    githubRepo: "vercel/geist-font",
    foundryUrl: "https://vercel.com/font",
    tags: ["ui", "neo-grotesque", "variable", "self-hosted"],
    description: "Swiss-inspired neo-grotesque sans engineered for developer interfaces, documentation, and high-density web apps.",
    featuredRank: 2
  },
  {
    slug: "geist-mono",
    name: "Geist Mono",
    cssFamily: "Geist Mono",
    designer: "Vercel & Basement Studio",
    category: "mono",
    sources: ["vercel", "uses", "scaffold"],
    license: "OFL-1.1",
    licenseNote: "SIL Open Font License 1.1. Self-hosted variable WOFF2; Nerd Font edition also available.",
    variable: true,
    axes: KNOWN_AXES["geist-mono"],
    weights: [100, 200, 300, 400, 500, 600, 700, 800, 900],
    hasItalic: true,
    openType: ["liga", "calt", "tnum", "zero", "ss01"],
    provider: "self-hosted",
    selfHostedFiles: [
      { file: "/fonts/geist/GeistMono[wght].woff2", weight: "100 900", style: "normal", label: "Variable Roman" },
      { file: "/fonts/geist/GeistMono-Italic[wght].woff2", weight: "100 900", style: "italic", label: "Variable Italic" }
    ],
    fontsourceId: "geist-mono",
    googleFamily: "Geist Mono",
    homebrewCask: "font-geist-mono-nerd-font",
    githubRepo: "vercel/geist-font",
    foundryUrl: "https://vercel.com/font",
    tags: ["coding", "terminal", "nerd-font", "variable", "self-hosted"],
    description: "Monospaced companion to Geist built for code editors, terminals, and tabular interfaces. Also installed as Geist Mono Nerd Font in laudebugs/uses.",
    featuredRank: 3
  },
  {
    slug: "geist-serif",
    name: "Geist Serif",
    cssFamily: "Geist Serif",
    designer: "Vercel & Basement Studio",
    category: "serif",
    sources: ["vercel", "scaffold"],
    license: "OFL-1.1",
    licenseNote: "SIL Open Font License 1.1. Self-hosted variable ELSH WOFF2 from vercel/geist-font v1.10.0.",
    variable: true,
    axes: KNOWN_AXES["geist-serif"],
    weights: [400],
    hasItalic: false,
    openType: ["liga", "kern", "onum"],
    provider: "self-hosted",
    selfHostedFiles: [
      { file: "/fonts/geist/GeistSerifVF.woff2", weight: "400", label: "Variable (ELSH)" },
      { file: "/fonts/geist/GeistSerif-Regular.woff2", weight: "400", label: "Regular" },
      { file: "/fonts/geist/GeistSerif-Square.woff2", weight: "400", label: "Square" },
      { file: "/fonts/geist/GeistSerif-Triangle.woff2", weight: "400", label: "Triangle" },
      { file: "/fonts/geist/GeistSerif-Heart.woff2", weight: "400", label: "Heart" }
    ],
    githubRepo: "vercel/geist-font",
    foundryUrl: "https://vercel.com/font",
    tags: ["serif", "variable", "elsh-axis", "self-hosted", "editorial"],
    description: "Editorial serif in the Geist system with an ELSH axis morphing decorative terminal geometry across Regular, Square, Triangle, and Heart.",
    featuredRank: 4
  }
];
for (const f of geistFonts) upsertFont(f);

// ---- 2. SCAFFOLD CORE & FLAGSHIP VARIABLE FAMILIES ----
const scaffoldCurated = [
  { name: "Inter", designer: "Rasmus Andersson", googleFamily: "Inter", fontsourceId: "inter", githubRepo: "rsms/inter", homebrewCask: "font-inter", foundryUrl: "https://rsms.me/inter/", rank: 5, desc: "Screen-first UI sans-serif with continuous Weight and Optical Size variable axes." },
  { name: "Roboto Flex", designer: "Font Bureau / Google", googleFamily: "Roboto Flex", fontsourceId: "roboto-flex", githubRepo: "googlefonts/roboto-flex", foundryUrl: "https://fonts.google.com/specimen/Roboto+Flex", rank: 6, desc: "Flagship multi-axis variable sans with Weight, Width, Grade (thickness), Optical Size, and Slant." },
  { name: "Fraunces", designer: "Undercase Type", googleFamily: "Fraunces", fontsourceId: "fraunces", githubRepo: "undercasetype/Fraunces", foundryUrl: "https://fraunces.undercase.xyz/", rank: 7, desc: "Old-style soft serif with four expressive variable axes: Weight, Optical Size, Softness, and Wonk." },
  { name: "Recursive", designer: "Arrow Type", googleFamily: "Recursive", fontsourceId: "recursive", githubRepo: "arrowtype/recursive", homebrewCask: "font-recursive", foundryUrl: "https://www.recursive.design/", rank: 8, desc: "5-axis variable superfamily morphing between Sans and Mono, Linear and Casual, Upright and Slanted." },
  { name: "Bricolage Grotesque", designer: "Mathieu Triay", googleFamily: "Bricolage Grotesque", fontsourceId: "bricolage-grotesque", githubRepo: "ateliertriay/bricolage", foundryUrl: "https://ateliertriay.github.io/bricolage/", rank: 9, desc: "Expressive grotesque blending French and British signage with Weight, Width, and Optical Size axes." },
  { name: "Newsreader", designer: "Production Type", googleFamily: "Newsreader", fontsourceId: "newsreader", githubRepo: "productiontype/Newsreader", foundryUrl: "https://fonts.google.com/specimen/Newsreader", rank: 10, desc: "Editorial serif tuned for long-form screen reading with continuous Weight and Optical Size." },
  { name: "Doto", designer: "Óliver Lalan", googleFamily: "Doto", fontsourceId: "doto", foundryUrl: "https://fonts.google.com/specimen/Doto", rank: 11, desc: "Dot-matrix pixel display family with Weight and Roundness (ROND) variable axes." },
  { name: "IBM Plex Sans", designer: "Mike Abbink / Bold Monday", googleFamily: "IBM Plex Sans", fontsourceId: "ibm-plex-sans", githubRepo: "IBM/plex", homebrewCask: "font-ibm-plex-sans", foundryUrl: "https://www.ibm.com/plex/", sources: ["scaffold", "uses"], rank: 12, desc: "IBM's open-source corporate grotesque engineered for clarity at technical and editorial scales." },
  { name: "IBM Plex Serif", designer: "Mike Abbink / Bold Monday", googleFamily: "IBM Plex Serif", fontsourceId: "ibm-plex-serif", githubRepo: "IBM/plex", homebrewCask: "font-ibm-plex-serif", foundryUrl: "https://www.ibm.com/plex/", sources: ["scaffold", "uses"], rank: 13, desc: "Warm editorial companion to IBM Plex Sans with sturdy serifs and crisp screen hinting." },
  { name: "IBM Plex Mono", designer: "Mike Abbink / Bold Monday", googleFamily: "IBM Plex Mono", fontsourceId: "ibm-plex-mono", githubRepo: "IBM/plex", homebrewCask: "font-blex-mono-nerd-font", foundryUrl: "https://www.ibm.com/plex/", sources: ["scaffold", "uses"], rank: 14, desc: "Monospaced workhorse from IBM Plex (also used as BlexMono Nerd Font in laudebugs/uses)." },
  { name: "JetBrains Mono", designer: "JetBrains", googleFamily: "JetBrains Mono", fontsourceId: "jetbrains-mono", githubRepo: "JetBrains/JetBrainsMono", homebrewCask: "font-jetbrains-mono-nerd-font", foundryUrl: "https://www.jetbrains.com/lp/mono/", rank: 15, desc: "Developer monospace with tall x-height, clear symbol distinctions, and optional code ligatures." },
  { name: "Source Sans 3", designer: "Paul D. Hunt / Adobe", googleFamily: "Source Sans 3", fontsourceId: "source-sans-3", githubRepo: "adobe-fonts/source-sans", foundryUrl: "https://adobe-fonts.github.io/source-sans/", rank: 16, desc: "Adobe's open-source humanist sans-serif variable family for interfaces and long reading." },
  { name: "Source Serif 4", designer: "Frank Grießhammer / Adobe", googleFamily: "Source Serif 4", fontsourceId: "source-serif-4", githubRepo: "adobe-fonts/source-serif", foundryUrl: "https://adobe-fonts.github.io/source-serif/", rank: 17, desc: "Optical-size editorial serif by Adobe with generous readability and crisp italics." },
  { name: "Space Grotesk", designer: "Florian Karsten", googleFamily: "Space Grotesk", fontsourceId: "space-grotesk", githubRepo: "floriankarsten/space-grotesk", foundryUrl: "https://floriankarsten.com/space-grotesk", rank: 18, desc: "Proportional geometric grotesque derived from Colophon's Space Mono." },
  { name: "Space Mono", designer: "Colophon Foundry", googleFamily: "Space Mono", fontsourceId: "space-mono", foundryUrl: "https://fonts.google.com/specimen/Space+Mono", rank: 19, desc: "Retro-futuristic fixed-width typeface for editorial headlines and data indices." },
  { name: "Plus Jakarta Sans", designer: "Tokotype", googleFamily: "Plus Jakarta Sans", fontsourceId: "plus-jakarta-sans", githubRepo: "tokotype/PlusJakartaSans", foundryUrl: "https://fonts.google.com/specimen/Plus+Jakarta+Sans", rank: 20 },
  { name: "DM Sans", designer: "Colophon Foundry", googleFamily: "DM Sans", fontsourceId: "dm-sans", foundryUrl: "https://fonts.google.com/specimen/DM+Sans", rank: 21 },
  { name: "Syne", designer: "Bonjour Monde", googleFamily: "Syne", fontsourceId: "syne", foundryUrl: "https://fonts.google.com/specimen/Syne", rank: 22 },
  { name: "Unbounded", designer: "Studio Koto / Polkadot", googleFamily: "Unbounded", fontsourceId: "unbounded", foundryUrl: "https://fonts.google.com/specimen/Unbounded", rank: 23 },
  { name: "Instrument Serif", designer: "Rodrigo Fuenzalida", googleFamily: "Instrument Serif", fontsourceId: "instrument-serif", foundryUrl: "https://fonts.google.com/specimen/Instrument+Serif", rank: 24 },
  { name: "Playfair Display", designer: "Claus Eggers Sørensen", googleFamily: "Playfair Display", fontsourceId: "playfair-display", foundryUrl: "https://fonts.google.com/specimen/Playfair+Display", rank: 25 },
  { name: "Archivo", designer: "Omnibus-Type", googleFamily: "Archivo", fontsourceId: "archivo", foundryUrl: "https://fonts.google.com/specimen/Archivo", rank: 26 },
  { name: "Anybody", designer: "Etcetera Type Co", googleFamily: "Anybody", fontsourceId: "anybody", foundryUrl: "https://fonts.google.com/specimen/Anybody", rank: 27 },
  { name: "Inconsolata", designer: "Raph Levien", googleFamily: "Inconsolata", fontsourceId: "inconsolata", foundryUrl: "https://fonts.google.com/specimen/Inconsolata", rank: 28 },
  { name: "Silkscreen", designer: "Jason Kottke", googleFamily: "Silkscreen", fontsourceId: "silkscreen", foundryUrl: "https://fonts.google.com/specimen/Silkscreen", rank: 29, desc: "Classic bitmap pixel font designed for tiny crisp UI labels and retro display headers." },
  { name: "VT323", designer: "Peter Hull", googleFamily: "VT323", fontsourceId: "vt323", foundryUrl: "https://fonts.google.com/specimen/VT323", rank: 30, desc: "DEC VT320 CRT terminal pixel typeface." },
  { name: "League Spartan", designer: "The League of Moveable Type", googleFamily: "League Spartan", fontsourceId: "league-spartan", foundryUrl: "https://www.theleagueofmoveabletype.com/league-spartan", rank: 31 },
  { name: "League Gothic", designer: "The League of Moveable Type", googleFamily: "League Gothic", fontsourceId: "league-gothic", foundryUrl: "https://www.theleagueofmoveabletype.com/league-gothic", rank: 32 },
  { name: "Manrope", designer: "Mikhail Sharanda", googleFamily: "Manrope", fontsourceId: "manrope", foundryUrl: "https://fonts.google.com/specimen/Manrope", rank: 33 },
  { name: "Outfit", designer: "Rodrigo Fuenzalida", googleFamily: "Outfit", fontsourceId: "outfit", foundryUrl: "https://fonts.google.com/specimen/Outfit", rank: 34 },
  { name: "Lora", designer: "Cyreal", googleFamily: "Lora", fontsourceId: "lora", foundryUrl: "https://fonts.google.com/specimen/Lora", rank: 35 }
];

for (const item of scaffoldCurated) {
  const fsHit = fsByExact.get(exactKey(item.fontsourceId)) || fsByExact.get(exactKey(item.name));
  const slug = slugify(item.name);
  const weights = fsHit?.weights?.length ? fsHit.weights : [400, 500, 600, 700];
  const isVar = Boolean(KNOWN_AXES[slug] || fsHit?.variable);
  const axes = KNOWN_AXES[slug] || (isVar ? defaultWeightAxis(weights) : []);
  upsertFont({
    slug,
    name: item.name,
    cssFamily: item.googleFamily || item.name,
    designer: item.designer,
    category: mapCategory(fsHit?.category, item.name),
    sources: item.sources || ["scaffold"],
    license: "OFL-1.1",
    licenseNote: "SIL Open Font License 1.1. Free for commercial use, subsetting, and self-hosting via Fontsource or Google/Bunny Fonts.",
    variable: isVar,
    axes,
    weights,
    hasItalic: fsHit?.styles?.includes("italic") ?? true,
    openType: ["liga", "kern", "tnum", "zero"],
    provider: "google",
    fontsourceId: item.fontsourceId,
    googleFamily: item.googleFamily,
    githubRepo: item.githubRepo,
    homebrewCask: item.homebrewCask,
    foundryUrl: item.foundryUrl,
    tags: [isVar ? "variable" : "static", "ofl", "scaffold"],
    description: item.desc,
    featuredRank: item.rank
  });
}

// ---- 3. LAUDEBUGS/USES REPO FONTS ----
const usesOpenFonts = [
  {
    name: "Cascadia Code",
    designer: "Aaron Bell / Microsoft",
    category: "mono",
    googleFamily: "Cascadia Code",
    fontsourceId: "cascadia-code",
    githubRepo: "microsoft/cascadia-code",
    homebrewCask: "font-caskaydia-cove-nerd-font",
    foundryUrl: "https://github.com/microsoft/cascadia-code",
    variable: true,
    weights: [200, 300, 400, 500, 600, 700],
    desc: "Microsoft's modern monospaced programming font with ligatures and Nerd Font (CaskaydiaCove) support. Featured in laudebugs/uses.",
    rank: 11
  },
  {
    name: "Fira Code",
    designer: "Nikita Prokopov (tonsky)",
    category: "mono",
    googleFamily: "Fira Code",
    fontsourceId: "fira-code",
    githubRepo: "tonsky/FiraCode",
    homebrewCask: "font-fira-code-nerd-font",
    foundryUrl: "https://github.com/tonsky/FiraCode",
    variable: true,
    weights: [300, 400, 500, 600, 700],
    desc: "Free monospaced font with extensive programming ligatures. Daily driver in laudebugs/uses.",
    rank: 12
  },
  {
    name: "Source Code Pro",
    designer: "Paul D. Hunt / Adobe",
    category: "mono",
    googleFamily: "Source Code Pro",
    fontsourceId: "source-code-pro",
    githubRepo: "adobe-fonts/source-code-pro",
    homebrewCask: "font-sauce-code-pro-nerd-font",
    foundryUrl: "https://adobe-fonts.github.io/source-code-pro/",
    variable: true,
    weights: [200, 300, 400, 500, 600, 700, 800, 900],
    desc: "Adobe's open-source monospaced font family (also used as SauceCodePro Nerd Font in laudebugs/uses).",
    rank: 13
  },
  {
    name: "Cardo",
    designer: "David Perry",
    category: "serif",
    googleFamily: "Cardo",
    fontsourceId: "cardo",
    foundryUrl: "https://fonts.google.com/specimen/Cardo",
    variable: false,
    weights: [400, 700],
    desc: "Classical scholarly Unicode serif inspired by Aldus Manutius, included in laudebugs/uses.",
    rank: 36
  },
  {
    name: "Zed Mono",
    designer: "Zed Industries (Iosevka)",
    category: "mono",
    githubRepo: "zed-industries/zed-fonts",
    homebrewCask: "font-zed-mono-nerd-font",
    foundryUrl: "https://github.com/zed-industries/zed-fonts",
    provider: "external",
    variable: false,
    weights: [100, 200, 300, 400, 500, 600, 700, 800, 900],
    desc: "Custom-built Iosevka monospace packaged for the Zed code editor. Open-licensed under SIL OFL 1.1.",
    rank: 37
  },
  {
    name: "Zed Sans",
    designer: "Zed Industries (Iosevka Aile)",
    category: "sans",
    githubRepo: "zed-industries/zed-fonts",
    foundryUrl: "https://github.com/zed-industries/zed-fonts",
    provider: "external",
    variable: false,
    weights: [100, 200, 300, 400, 500, 600, 700, 800, 900],
    desc: "Quasi-proportional UI sans built for Zed editor chrome under SIL OFL 1.1.",
    rank: 38
  }
];

for (const u of usesOpenFonts) {
  const slug = slugify(u.name);
  const axes = u.variable ? defaultWeightAxis(u.weights) : [];
  upsertFont({
    slug,
    name: u.name,
    cssFamily: u.googleFamily || u.name,
    designer: u.designer,
    category: u.category,
    sources: ["uses", "scaffold"],
    license: "OFL-1.1",
    licenseNote: "SIL Open Font License 1.1. Free for commercial use, editors, terminals, and self-hosting.",
    variable: u.variable,
    axes,
    weights: u.weights,
    hasItalic: true,
    openType: ["liga", "calt", "zero", "tnum"],
    provider: u.provider || "google",
    fontsourceId: u.fontsourceId,
    googleFamily: u.googleFamily,
    githubRepo: u.githubRepo,
    homebrewCask: u.homebrewCask,
    foundryUrl: u.foundryUrl,
    tags: ["uses", "coding", "ofl"],
    description: u.desc,
    featuredRank: u.rank
  });
}

// Commercial / Single-User fonts catalogued in laudebugs/uses (NOT redistributed publicly; linked to official foundries)
const usesCommercialFonts = [
  { name: "Operator Mono", designer: "Hoefler&Co", category: "mono", foundryUrl: "https://www.typography.com/fonts/operator/overview", desc: "Typewriter-inspired coding monospace famous for its cursive italic script comments. Listed in laudebugs/uses README." },
  { name: "Dank Mono", designer: "Phil Plückthun", category: "mono", foundryUrl: "https://philpl.gumroad.com/l/dank-mono", desc: "Aesthetic coding font designed for retina displays with italic cursive accents and ligatures." },
  { name: "MonoLisa", designer: "FaceType / Marcus Sterz", category: "mono", foundryUrl: "https://www.monolisa.dev/", desc: "Developer monospace designed to reduce fatigue with wider glyph proportions and optional script italics." },
  { name: "Gintronic", designer: "Mark Frömberg", category: "mono", foundryUrl: "https://markfromberg.com/projects/gintronic", desc: "Relaxed coding monospace breaking rigid technical geometry with humanist warmth." },
  { name: "SF Mono", designer: "Apple", category: "mono", foundryUrl: "https://developer.apple.com/fonts/", desc: "Apple's monospaced variant of San Francisco used across Xcode and macOS Terminal." },
  { name: "Moderat", designer: "Tightype", category: "sans", foundryUrl: "https://tightype.com/typefaces/moderat", desc: "Versatile grotesque superfamily balancing geometric construction with expressive editorial personality." },
  { name: "Agrandir", designer: "Alex Slobzheninov / Pangram Pangram", category: "display", foundryUrl: "https://pangrampangram.com/products/agrandir", desc: "Contemporary quirky sans with 74 styles spanning Narrow, Tight, Regular, Wide, and Grand." },
  { name: "Baron Neue", designer: "Frank Hemmekam / Fontfabric", category: "display", foundryUrl: "https://www.fontfabric.com/fonts/baron/", desc: "Free uppercase display typeface inspired by classic sans-serif architectural lettering." },
  { name: "Whirlybats", designer: "Alex Tomlinson / Oh No Type", category: "display", foundryUrl: "https://www.whirlybats.com/", desc: "Animated variable dingbat icon font with a motion axis (commercial single-user font in laudebugs/uses)." },
  { name: "Etoile", designer: "laudebugs/uses Archive", category: "serif", foundryUrl: "https://github.com/laudebugs/uses/tree/master/assets/Etoile", desc: "Editorial serif with matching italic catalogued in laudebugs/uses." },
  { name: "Crafter", designer: "laudebugs/uses Archive", category: "display", foundryUrl: "https://github.com/laudebugs/uses/tree/master/assets/fonts/opentype/Crafter", desc: "Hand-crafted vintage display font (Regular & Rough) catalogued in laudebugs/uses." },
  { name: "High Tide", designer: "laudebugs/uses Archive", category: "display", foundryUrl: "https://github.com/laudebugs/uses/tree/master/assets/fonts/truetype/high-tide", desc: "Geometric display lettering catalogued in laudebugs/uses." }
];

for (const c of usesCommercialFonts) {
  upsertFont({
    slug: slugify(c.name),
    name: c.name,
    cssFamily: c.name,
    designer: c.designer,
    category: c.category,
    sources: ["uses"],
    license: "Commercial",
    licenseNote: "Commercial or single-user licensed font from laudebugs/uses. Linked to the official foundry — binaries are not redistributed publicly.",
    variable: false,
    axes: [],
    weights: [400, 700],
    hasItalic: true,
    openType: ["liga", "calt"],
    provider: "external",
    foundryUrl: c.foundryUrl,
    tags: ["uses", "commercial", "foundry-link"],
    description: c.desc,
    featuredRank: 60
  });
}

// Pixel Surplus "The Unique Display Font Bundle" entries from laudebugs/uses (single-user bundle — catalogued, not redistributed)
const pixelSurplusNames = [
  "Bagerich", "Black Bison", "Blackpast", "Boldine", "Brasika Display", "Briar Display",
  "Diamond Display", "Ekland", "Eyyye", "Flatface Sours", "Glendale", "Harga", "Hochland",
  "Kinsale", "Lexington", "Modern Society", "Personify", "Pink Coast", "Remah Pro",
  "Rigeko", "Robuck", "Rocket Wildness", "Seageus", "Stretch Pro", "Taurian", "The Mezirane", "Tobelord"
];
for (const name of pixelSurplusNames) {
  upsertFont({
    slug: slugify(name),
    name,
    cssFamily: name,
    designer: "Pixel Surplus Bundle",
    category: "display",
    sources: ["uses"],
    license: "Commercial",
    licenseNote: "Part of The Unique Display Font Bundle (Pixel Surplus single-user license in laudebugs/uses). Not redistributed publicly.",
    variable: false,
    axes: [],
    weights: [400],
    hasItalic: false,
    openType: ["liga"],
    provider: "external",
    foundryUrl: "https://www.pixelsurplus.com/",
    tags: ["uses", "display", "pixel-surplus-bundle"],
    description: `Display font from The Unique Display Font Bundle catalogued in laudebugs/uses.`,
    featuredRank: 180
  });
}

// ---- 4. ALL 100 FONTSHARE FAMILIES ----
for (const f of fontshareRaw) {
  const slug = slugify(f.slug || f.name);
  const isOfl = f.license_type === "sil_ofl";
  const styles = f.styles || [];
  const weights = Array.from(new Set(
    styles.map((s) => s.weight?.weight || s.weight?.number).filter((w) => w >= 100 && w <= 950)
  )).sort((a, b) => a - b);
  if (!weights.length) weights.push(400);
  const isVar = styles.some((s) => s.is_variable);
  const hasItalic = styles.some((s) => s.is_italic);
  const designer = (f.designers || []).map((d) => d.name).filter(Boolean).join(", ") || "Indian Type Foundry";
  const features = Array.from(new Set((f.features || []).map((ft) => ft.tag).filter(Boolean))).slice(0, 8);
  const tags = Array.from(new Set(["fontshare", isOfl ? "ofl" : "itf-ffl", ...(f.font_tags || []).map((t) => slugify(t.name)).filter(Boolean)]));

  const fsSlug = f.slug || slug;
  const axes = isVar ? defaultWeightAxis(weights.length > 1 ? weights : [100, 900]) : [];
  const topFontshare = new Set(["satoshi", "clash-display", "general-sans", "cabinet-grotesk", "switzer", "zodiak", "sentient", "boska", "panchang", "chillax", "ranade", "gambetta", "erode", "tanker", "nippo", "excon", "synonym", "supreme", "stardom", "telma"]);

  upsertFont({
    slug,
    name: f.name,
    cssFamily: f.name,
    designer,
    category: mapCategory(f.category, f.name),
    sources: ["fontshare"],
    license: isOfl ? "OFL-1.1" : "ITF-FFL",
    licenseNote: isOfl
      ? "SIL Open Font License 1.1 on Fontshare. Safe to self-host, subset, and commit to public repos."
      : "ITF Free Font License 2.0. Free for personal & commercial sites via Fontshare API or private kit; forbids subsetting and committing files to public repos.",
    variable: isVar,
    axes,
    weights,
    hasItalic,
    openType: features.length ? features : ["liga", "kern"],
    provider: "fontshare",
    fontshareSlug: fsSlug,
    foundryUrl: `https://www.fontshare.com/fonts/${fsSlug}`,
    tags,
    description: `${f.category || "Editorial"} typeface by ${designer}, available live via Fontshare (${isOfl ? "SIL OFL 1.1" : "ITF Free Font License"}).`,
    featuredRank: topFontshare.has(fsSlug) ? 25 : 90
  });
}

const LICENSE_TAG_MAP = {
  "OFL-1.1": "SIL OFL 1.1",
  "Apache-2.0": "Apache 2.0",
  "MIT": "MIT License",
  "ITF-FFL": "ITF Free Font License",
  "Personal-Free": "Free for Personal Use",
  "Commercial": "Commercial License",
  "Check-License": "Check License"
};

const PERSONAL_FREE_HOSTS = new Set([
  "pangrampangram.com",
  "dirtylinestudio.com",
  "atipofoundry.com",
  "losttype.com",
  "fontfabric.com",
  "blazetype.eu",
  "pixelsurplus.com",
  "pixelbuddha.net",
  "graphicpear.com"
]);

const COMMERCIAL_FOUNDRY_HOSTS = new Set([
  "myfonts.com",
  "fontspring.com"
]);

const OPEN_FOUNDRY_HOSTS = new Set([
  "collletttivo.it",
  "theleagueofmoveabletype.com",
  "velvetyne.fr"
]);

// ---- 5. ALL 288 AWWWARDS FREE FONTS (ENRICHED WITH FONTSOURCE / FONTSHARE) ----
let awwwardsLiveMatched = 0;
for (const a of awwwardsRaw) {
  const cleanName = a.name
    .replace(/\s*\(free[^)]*\)/gi, "")
    .replace(/\s*[-–|]\s*free.*$/i, "")
    .trim();
  const urlStr = a.url || "";
  const fsUrlMatch = /fontshare\.com\/fonts\/([a-z0-9-]+)/i.exec(urlStr);
  const gfUrlMatch = /fonts\.google\.com\/specimen\/([^/?#]+)/i.exec(urlStr);
  const slug = fsUrlMatch ? slugify(fsUrlMatch[1]) : slugify(cleanName || a.name);

  // Check if Fontshare already has it or Fontsource matches it
  const existing = bySlug.get(slug);
  const gfName = gfUrlMatch ? decodeURIComponent(gfUrlMatch[1]).replace(/\+/g, " ") : "";
  const fsMatch =
    (gfName ? fsByExact.get(exactKey(gfName)) : null) ||
    fsByExact.get(exactKey(cleanName)) ||
    fsByNorm.get(normKey(cleanName));

  if (existing) {
    awwwardsLiveMatched++;
    upsertFont({
      slug,
      name: existing.name,
      sources: ["awwwards"],
      awwwardsUrl: a.awwwardsUrl,
      foundryUrl: existing.foundryUrl || a.url,
      tags: ["awwwards"]
    });
    continue;
  }

  if (fsMatch) {
    awwwardsLiveMatched++;
    const weights = fsMatch.weights?.length ? fsMatch.weights : [400];
    const isVar = Boolean(KNOWN_AXES[slug] || fsMatch.variable);
    const axes = KNOWN_AXES[slug] || (isVar ? defaultWeightAxis(weights) : []);
    const isGoogle = fsMatch.type === "google";
    const lic = fsMatch.license === "Apache-2.0" ? "Apache-2.0" : fsMatch.license === "MIT" ? "MIT" : "OFL-1.1";

    upsertFont({
      slug,
      name: cleanName,
      cssFamily: fsMatch.family,
      designer: a.designer && a.designer !== a.host ? a.designer : (a.host || "Independent Foundry"),
      category: mapCategory(fsMatch.category, cleanName),
      sources: ["awwwards"],
      license: lic,
      licenseNote: `${fsMatch.license || "OFL-1.1"} via Fontsource. Live preview enabled and safe to self-host via @fontsource/${fsMatch.id}.`,
      variable: isVar,
      axes,
      weights,
      hasItalic: fsMatch.styles?.includes("italic") ?? false,
      openType: ["liga", "kern"],
      provider: isGoogle ? "google" : "fontsource",
      fontsourceId: fsMatch.id,
      googleFamily: isGoogle ? fsMatch.family : undefined,
      foundryUrl: a.url || a.awwwardsUrl,
      awwwardsUrl: a.awwwardsUrl,
      tags: ["awwwards", isVar ? "variable" : "static", "live-preview"],
      description: `Featured in Awwwards Free Fonts collection (${a.host || "foundry"}). Live webfont matched via Fontsource.`,
      featuredRank: 45
    });
    continue;
  }

  // Indie Awwwards font — classify license accurately by verified foundry host policy
  const hostClean = String(a.host || "").toLowerCase().replace(/^www\./, "");
  const isLikelyVar = /variable/i.test(a.name) || /variable/i.test(urlStr);
  let inferredLicense = "Check-License";
  let inferredNote = `Listed in Awwwards Free Fonts (${hostClean || "foundry"}). Check the foundry's licence file before commercial production use.`;

  if (OPEN_FOUNDRY_HOSTS.has(hostClean) || /open-foundry\.com\/fonts\/junicode/i.test(urlStr)) {
    inferredLicense = "OFL-1.1";
    inferredNote = `Published by an open-licensed foundry (${hostClean}). Verify the included OFL 1.1 licence file in the download package.`;
  } else if (PERSONAL_FREE_HOSTS.has(hostClean)) {
    inferredLicense = "Personal-Free";
    inferredNote = `Free personal or trial download from ${hostClean}. Commercial projects require purchasing a commercial licence from the foundry.`;
  } else if (COMMERCIAL_FOUNDRY_HOSTS.has(hostClean)) {
    inferredLicense = "Commercial";
    inferredNote = `Listed via commercial foundry marketplace (${hostClean}). Verify commercial licensing terms before embedding.`;
  }

  upsertFont({
    slug,
    name: cleanName || a.name,
    cssFamily: cleanName || a.name,
    designer: a.designer && a.designer !== a.host ? a.designer : (a.host || "Independent Foundry"),
    category: mapCategory("", cleanName || a.name),
    sources: ["awwwards"],
    license: inferredLicense,
    licenseNote: inferredNote,
    variable: isLikelyVar,
    axes: isLikelyVar ? [{ tag: "wght", name: "Weight", min: 100, max: 900, def: 400, step: 1 }] : [],
    weights: [400],
    hasItalic: false,
    openType: ["liga", "kern"],
    provider: "external",
    foundryUrl: a.url || a.awwwardsUrl,
    awwwardsUrl: a.awwwardsUrl,
    tags: ["awwwards", ...(hostClean ? [hostClean] : [])],
    description: `Curated in the Awwwards Free Fonts collection. Visit ${hostClean || "the foundry page"} to download and verify licence terms.`,
    featuredRank: 120
  });
}

const catalog = Array.from(bySlug.values())
  .map((f) => {
    const licenseTag = LICENSE_TAG_MAP[f.license] || "Check License";
    const licSlugTag = `license:${String(f.license).toLowerCase()}`;
    const tags = Array.from(new Set([licSlugTag, ...(f.tags || [])]));
    return { ...f, licenseTag, tags };
  })
  .sort((a, b) => {
    const rankDiff = (a.featuredRank ?? 9999) - (b.featuredRank ?? 9999);
    if (rankDiff !== 0) return rankDiff;
    return a.name.localeCompare(b.name);
  });

fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
fs.writeFileSync(OUT_FILE, JSON.stringify(catalog, null, 2) + "\n", "utf8");

// Print summary stats
const bySource = {};
const byProvider = {};
const byLicense = {};
for (const f of catalog) {
  for (const s of f.sources) bySource[s] = (bySource[s] || 0) + 1;
  byProvider[f.provider] = (byProvider[f.provider] || 0) + 1;
  byLicense[f.license] = (byLicense[f.license] || 0) + 1;
}
console.log(`Wrote ${catalog.length} unique fonts to ${OUT_FILE}`);
console.log("By source:", bySource);
console.log("By provider:", byProvider);
console.log("By license:", byLicense);
console.log("Variable fonts:", catalog.filter((f) => f.variable).length);
console.log("Awwwards matched to live webfont:", awwwardsLiveMatched);
