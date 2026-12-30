import type { FontCategory, FontEntry, FontRegion, LicenseFilterValue } from "../types";
import type { LabState, LabVibe } from "../lib/state";
import { esc } from "../lib/dom";
import { ensureFontLoaded, getSpecimenFontFamily, isLiveFont } from "../lib/font-loader";
import { matchesLicenseFilter } from "../lib/filter";
import { renderLicenseTag } from "../lib/licenses";

export interface CuratedPairing {
  id: string;
  title: string;
  vibe: LabVibe;
  vibeLabel: string;
  headingSlug: string;
  bodySlug: string;
  monoSlug: string;
  note: string;
  sampleHeading: string;
  sampleBody: string;
}

export const CURATED_PAIRINGS: CuratedPairing[] = [
  {
    id: "geist-pixel-system",
    title: "Geist Pixel + Geist",
    vibe: "pixel",
    vibeLabel: "Pixel & Tech",
    headingSlug: "geist-pixel",
    bodySlug: "geist",
    monoSlug: "geist-mono",
    note: "Self-hosted Vercel Geist trio: crisp bitmap display headers paired with Swiss UI prose and tabular code.",
    sampleHeading: "SYSTEM ARCHITECTURE 01",
    sampleBody: "Sharp pixel geometry at headline scale contrasts effortlessly with neo-grotesque body copy.",
  },
  {
    id: "fraunces-inter",
    title: "Fraunces + Inter",
    vibe: "editorial",
    vibeLabel: "Editorial",
    headingSlug: "fraunces",
    bodySlug: "inter",
    monoSlug: "jetbrains-mono",
    note: "Warm soft-serif display with optical size and wonk paired against screen-first UI sans.",
    sampleHeading: "Crafted for long reading",
    sampleBody: "Expressive old-style curves bring editorial warmth without sacrificing legibility in dense interfaces.",
  },
  {
    id: "clash-satoshi",
    title: "Clash Display + Satoshi",
    vibe: "expressive",
    vibeLabel: "Expressive Display",
    headingSlug: "clash-display",
    bodySlug: "satoshi",
    monoSlug: "geist-mono",
    note: "Fontshare's signature agency pairing — bold neo-grotesque impact anchored by crisp industrial sans.",
    sampleHeading: "Modern Studio Identity",
    sampleBody: "Tight apertures in the display cut pair with wide, open counters in Satoshi for scannable case studies.",
  },
  {
    id: "bricolage-newsreader",
    title: "Bricolage + Newsreader",
    vibe: "editorial",
    vibeLabel: "Editorial",
    headingSlug: "bricolage-grotesque",
    bodySlug: "newsreader",
    monoSlug: "fira-code",
    note: "French signage personality in headings paired with Production Type's optical-size reading serif.",
    sampleHeading: "Essays on Digital Craft",
    sampleBody: "Quirky grotesque headlines set the tone while Newsreader holds steady rhythm across long essays.",
  },
  {
    id: "sankofa-andika",
    title: "Sankofa Display + Andika",
    vibe: "cultural",
    vibeLabel: "Cultural & Regional",
    headingSlug: "sankofa-display",
    bodySlug: "andika",
    monoSlug: "ibm-plex-mono",
    note: "Zimbabwean geometric cultural display paired with SIL's Swahili-named Pan-African literacy sans.",
    sampleHeading: "Nairobi to Harare Archive",
    sampleBody: "Indigenous geometric rhythm meets unmistakable character clarity across Pan-African Latin orthographies.",
  },
  {
    id: "matemasie-source",
    title: "Matemasie + Source Sans 3",
    vibe: "cultural",
    vibeLabel: "Cultural & Regional",
    headingSlug: "matemasie",
    bodySlug: "source-sans-3",
    monoSlug: "source-code-pro",
    note: "Ivorian Adinkra-inspired heavy display grounded by Adobe's open humanist sans superfamily.",
    sampleHeading: "WHAT I HEAR, I KEEP",
    sampleBody: "Sculptural brass-weight letterforms shine above calm, neutral humanist paragraphs.",
  },
  {
    id: "cairo-zain",
    title: "Cairo + Zain",
    vibe: "cultural",
    vibeLabel: "Cultural & Regional",
    headingSlug: "cairo",
    bodySlug: "zain",
    monoSlug: "ibm-plex-mono",
    note: "Dual-script Middle Eastern pairing harmonizing Egyptian geometric sans with Boutros calligraphic curves.",
    sampleHeading: "Bilingual Interface Systems",
    sampleBody: "Designed from the ground up to keep Arabic and Latin proportions balanced side by side.",
  },
  {
    id: "mona-hubot",
    title: "Mona Sans + Hubot Sans",
    vibe: "developer",
    vibeLabel: "Developer & UI",
    headingSlug: "mona-sans",
    bodySlug: "hubot-sans",
    monoSlug: "intel-one-mono",
    note: "GitHub's paired variable grotesques with Intel's low-vision-friendly coding monospace.",
    sampleHeading: "Ship faster with clarity",
    sampleBody: "Variable width and weight axes adapt seamlessly from hero marketing banners to dense documentation.",
  },
  {
    id: "imbue-atkinson",
    title: "Imbue + Atkinson Hyperlegible",
    vibe: "editorial",
    vibeLabel: "Editorial",
    headingSlug: "imbue",
    bodySlug: "atkinson-hyperlegible",
    monoSlug: "intel-one-mono",
    note: "Dramatic tall condensed serif paired with the Braille Institute's accessibility-first body sans.",
    sampleHeading: "ACCESSIBLE BY DESIGN",
    sampleBody: "High-impact magazine titles meet unambiguous glyphs engineered for effortless low-vision reading.",
  },
  {
    id: "doto-space-grotesk",
    title: "Doto + Space Grotesk",
    vibe: "pixel",
    vibeLabel: "Pixel & Tech",
    headingSlug: "doto",
    bodySlug: "space-grotesk",
    monoSlug: "space-mono",
    note: "Variable dot-matrix display paired with Colophon/Karsten geometric tech grotesques.",
    sampleHeading: "SIGNAL MATRIX 2026",
    sampleBody: "Rounded dot-matrix headings give dashboards and creative tools an unmistakable hardware feel.",
  },
  {
    id: "cabinet-general",
    title: "Cabinet Grotesk + General Sans",
    vibe: "minimal",
    vibeLabel: "Minimal SaaS",
    headingSlug: "cabinet-grotesk",
    bodySlug: "general-sans",
    monoSlug: "geist-mono",
    note: "Clean modernist Fontshare pairing tailored for product landing pages and design systems.",
    sampleHeading: "Precision Product Systems",
    sampleBody: "Crisp grotesque headings paired with rational body geometry keep interfaces calm and direct.",
  },
  {
    id: "syne-jakarta",
    title: "Syne + Plus Jakarta Sans",
    vibe: "expressive",
    vibeLabel: "Expressive Display",
    headingSlug: "syne",
    bodySlug: "plus-jakarta-sans",
    monoSlug: "space-mono",
    note: "Parisian avant-garde wide display balanced by Indonesian geometric warmth.",
    sampleHeading: "CULTURAL EXHIBITION",
    sampleBody: "Architectural display proportions grab attention while Plus Jakarta Sans keeps UI copy friendly.",
  },
  {
    id: "instrument-dm",
    title: "Instrument Serif + DM Sans",
    vibe: "minimal",
    vibeLabel: "Minimal SaaS",
    headingSlug: "instrument-serif",
    bodySlug: "dm-sans",
    monoSlug: "geist-mono",
    note: "Condensed editorial serif elegance paired with Colophon's clean geometric sans.",
    sampleHeading: "Quiet Editorial Contrast",
    sampleBody: "High-contrast condensed serifs elevate minimalist product pages without adding visual noise.",
  },
  {
    id: "archivo-lora",
    title: "Archivo + Lora",
    vibe: "editorial",
    vibeLabel: "Editorial",
    headingSlug: "archivo",
    bodySlug: "lora",
    monoSlug: "cascadia-code",
    note: "Buenos Aires variable grotesque headlines paired with contemporary literary serif body text.",
    sampleHeading: "Global Newsroom Grid",
    sampleBody: "Built for publication decks where sturdy condensed headlines introduce brushed literary prose.",
  },
  {
    id: "biz-ud-japan",
    title: "BIZ UDMincho + BIZ UDGothic",
    vibe: "minimal",
    vibeLabel: "Minimal SaaS",
    headingSlug: "biz-udmincho",
    bodySlug: "biz-udgothic",
    monoSlug: "inconsolata",
    note: "Morisawa's Japanese universal-design serif and sans pair engineered for clarity at every size.",
    sampleHeading: "Universal Clarity at Scale",
    sampleBody: "Balanced stroke weights and open counters keep both Latin and Japanese documentation effortless.",
  },
  {
    id: "zodiak-switzer",
    title: "Zodiak + Switzer",
    vibe: "expressive",
    vibeLabel: "Expressive Display",
    headingSlug: "zodiak",
    bodySlug: "switzer",
    monoSlug: "fira-mono",
    note: "Sculpted Fontshare editorial serif paired with neo-grotesque Swiss discipline.",
    sampleHeading: "Independent Print Revival",
    sampleBody: "Razor-sharp serif cuts deliver book-cover authority alongside crisp neutral UI navigation.",
  },
  {
    id: "ibm-plex-trilogy",
    title: "IBM Plex Serif + IBM Plex Sans",
    vibe: "developer",
    vibeLabel: "Developer & UI",
    headingSlug: "ibm-plex-serif",
    bodySlug: "ibm-plex-sans",
    monoSlug: "ibm-plex-mono",
    note: "Harmonized corporate open-source superfamily sharing exact x-height and optical DNA.",
    sampleHeading: "Engineered Type Harmony",
    sampleBody: "Matching proportions across serif, sans, and mono make technical writing feel unified.",
  },
  {
    id: "poppins-hind",
    title: "Poppins + Hind",
    vibe: "cultural",
    vibeLabel: "Cultural & Regional",
    headingSlug: "poppins",
    bodySlug: "hind",
    monoSlug: "fira-code",
    note: "Indian Type Foundry's geometric headline star paired with warm humanist UI copy.",
    sampleHeading: "Multilingual Web Products",
    sampleBody: "Circular geometric headings bring energy while Hind keeps long paragraphs comfortable on screens.",
  },
];

const VIBE_OPTIONS: { id: LabVibe | "all"; label: string }[] = [
  { id: "all", label: "All Vibes" },
  { id: "editorial", label: "Editorial" },
  { id: "developer", label: "Developer & UI" },
  { id: "pixel", label: "Pixel & Tech" },
  { id: "cultural", label: "Cultural & Regional" },
  { id: "expressive", label: "Expressive Display" },
  { id: "minimal", label: "Minimal SaaS" },
];

const STYLE_OPTIONS: { id: FontCategory | "all"; label: string }[] = [
  { id: "all", label: "All Styles" },
  { id: "pixel", label: "Pixel" },
  { id: "sans", label: "Sans" },
  { id: "serif", label: "Serif" },
  { id: "display", label: "Display" },
  { id: "mono", label: "Mono" },
];

const REGION_OPTIONS: (FontRegion | "all")[] = [
  "all",
  "Africa",
  "Europe",
  "Asia",
  "Middle East",
  "North America",
  "Latin America",
  "Global",
];

const LICENSE_OPTIONS: [LicenseFilterValue | "all", string][] = [
  ["all", "All Licences"],
  ["open", "All Open (OFL / CC0 / Apache / MIT)"],
  ["OFL-1.1", "SIL OFL 1.1"],
  ["ITF-FFL", "ITF Free Font License"],
];

export function filterCuratedPairings(
  lab: LabState,
  fontsBySlug: Map<string, FontEntry>
): CuratedPairing[] {
  const q = lab.query.trim().toLowerCase();
  return CURATED_PAIRINGS.filter((p) => {
    const h = fontsBySlug.get(p.headingSlug);
    const b = fontsBySlug.get(p.bodySlug);
    const m = fontsBySlug.get(p.monoSlug);
    if (!h || !b) return false;
    const trio = [h, b, ...(m ? [m] : [])];

    if (lab.vibes.length > 0 && !lab.vibes.includes(p.vibe)) return false;
    if (lab.categories.length > 0 && !trio.some((f) => lab.categories.includes(f.category))) return false;
    if (lab.regions.length > 0 && !trio.some((f) => lab.regions.includes(f.region))) return false;
    if (lab.licenses.length > 0 && !trio.every((f) => matchesLicenseFilter(f.license, lab.licenses))) return false;
    if (q) {
      const hay = `${p.title} ${p.vibeLabel} ${p.note} ${trio.map((f) => `${f.name} ${f.region} ${f.country} ${f.licenseTag}`).join(" ")}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function filterLabPickerFonts(fonts: FontEntry[], lab: LabState): FontEntry[] {
  const q = lab.query.trim().toLowerCase();
  return fonts.filter((f) => {
    if (!isLiveFont(f)) return false;
    if (lab.categories.length > 0 && !lab.categories.includes(f.category)) return false;
    if (lab.regions.length > 0 && !lab.regions.includes(f.region)) return false;
    if (!matchesLicenseFilter(f.license, lab.licenses)) return false;
    if (q) {
      const hay = `${f.name} ${f.designer} ${f.category} ${f.region} ${f.country} ${f.licenseTag}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function renderLabView(
  lab: LabState,
  fonts: FontEntry[],
  fontsBySlug: Map<string, FontEntry>
): string {
  const heading = fontsBySlug.get(lab.headingSlug) || fontsBySlug.get("geist-pixel")!;
  const body = fontsBySlug.get(lab.bodySlug) || fontsBySlug.get("geist")!;
  const mono = fontsBySlug.get(lab.monoSlug) || fontsBySlug.get("geist-mono")!;
  ensureFontLoaded(heading);
  ensureFontLoaded(body);
  ensureFontLoaded(mono);

  const hFam = getSpecimenFontFamily(heading);
  const bFam = getSpecimenFontFamily(body);
  const mFam = getSpecimenFontFamily(mono);

  const suggestions = filterCuratedPairings(lab, fontsBySlug);
  for (const s of suggestions) {
    const sh = fontsBySlug.get(s.headingSlug);
    const sb = fontsBySlug.get(s.bodySlug);
    if (sh) ensureFontLoaded(sh);
    if (sb) ensureFontLoaded(sb);
  }

  const pickerFonts = filterLabPickerFonts(fonts, lab).slice(0, 36);
  for (const pf of pickerFonts.slice(0, 18)) ensureFontLoaded(pf);

  const cssSnippet = `:root {\n  --font-heading: "${heading.cssFamily}", sans-serif;\n  --font-body: "${body.cssFamily}", sans-serif;\n  --font-mono: "${mono.cssFamily}", monospace;\n}`;

  const stageHtml =
    lab.layout === "ui"
      ? `
        <div class="lab-mock-ui">
          <div class="mono-label" style="font-family: ${esc(mFam)}">DEPLOYED · REGION: ${esc(heading.country)} + ${esc(body.country)}</div>
          <h2 contenteditable="true" spellcheck="false" class="lab-heading" style="font-family: ${esc(hFam)}; font-size: ${Math.max(26, lab.headingSize - 8)}px; font-weight: ${lab.headingWeight}; letter-spacing: ${lab.tracking}em;">
            Zero-latency edge builds across 330 cities.
          </h2>
          <p contenteditable="true" spellcheck="false" class="lab-body" style="font-family: ${esc(bFam)}; font-size: ${lab.bodySize}px; line-height: ${lab.lineHeight};">
            Test how your display heading, UI body, and monospaced telemetry align inside a real product component before shipping your design tokens.
          </p>
          <div class="lab-ui-metrics" style="font-family: ${esc(mFam)}">
            <div><span>TTFB</span><strong>12ms</strong></div>
            <div><span>BUNDLE</span><strong>51.4 KB</strong></div>
            <div><span>UPTIME</span><strong>99.99%</strong></div>
          </div>
        </div>
      `
      : lab.layout === "poster"
        ? `
        <div class="lab-mock-poster">
          <div class="mono-label" style="font-family: ${esc(mFam)}">ISSUE NO. 09 · ${esc(heading.name.toUpperCase())} / ${esc(body.name.toUpperCase())}</div>
          <h2 contenteditable="true" spellcheck="false" class="lab-heading" style="font-family: ${esc(hFam)}; font-size: ${Math.min(84, lab.headingSize + 14)}px; font-weight: ${lab.headingWeight}; letter-spacing: ${lab.tracking}em;">
            TYPOGRAPHY IN MOTION
          </h2>
          <p contenteditable="true" spellcheck="false" class="lab-body" style="font-family: ${esc(bFam)}; font-size: ${lab.bodySize}px; line-height: ${lab.lineHeight};">
            Exhibition specimen pairing ${esc(heading.name)} (${esc(heading.country)}) with ${esc(body.name)} (${esc(body.country)}). Click any block to edit copy live.
          </p>
        </div>
      `
        : `
        <div class="lab-mock-editorial">
          <div class="mono-label" style="font-family: ${esc(mFam)}">EDITORIAL GROUPING · ${esc(heading.name)} + ${esc(body.name)} + ${esc(mono.name)}</div>
          <h2 contenteditable="true" spellcheck="false" class="lab-heading" style="font-family: ${esc(hFam)}; font-size: ${lab.headingSize}px; font-weight: ${lab.headingWeight}; letter-spacing: ${lab.tracking}em;">
            Good font pairings balance voice, contrast, and quiet reading rhythm.
          </h2>
          <p contenteditable="true" spellcheck="false" class="lab-body" style="font-family: ${esc(bFam)}; font-size: ${lab.bodySize}px; line-height: ${lab.lineHeight};">
            Click directly into this headline or paragraph to test your own project copy. Compare how a distinctive heading typeface anchors long-form reading alongside monospaced labels, timestamps, and code blocks.
          </p>
          <code class="lab-mono-sample" style="font-family: ${esc(mFam)}">const tokens = { heading: "${esc(heading.cssFamily)}", body: "${esc(body.cssFamily)}", mono: "${esc(mono.cssFamily)}" };</code>
        </div>
      `;

  return `
    <div class="lab-page">
      <div class="detail-topbar">
        <nav class="breadcrumb mono-label" aria-label="Breadcrumb">
          <a href="/" data-nav-home>← Back to All Fonts</a>
          <span>/</span>
          <span class="crumb-current">Grouping &amp; Pairing Lab</span>
        </nav>
        <div class="detail-top-actions">
          <button type="button" class="btn btn-sm" data-lab-swap>⇅ Swap Heading / Body</button>
          <button type="button" class="btn btn-sm btn-primary" data-lab-copy-css="${esc(cssSnippet)}">Copy CSS Tokens</button>
        </div>
      </div>

      <section class="hero-strip">
        <p class="mono-label accent-text">/LAB · FONT GROUPING &amp; PAIRING STUDIO</p>
        <h1 class="hero-title">Pair and group fonts for your project</h1>
        <p class="hero-desc">
          Combine a Heading, Body, and Mono typeface side by side, explore curated pairings from our live catalog, and filter by vibe, style, region, or licence.
        </p>
      </section>

      <!-- ACTIVE GROUPING WORKBENCH -->
      <section class="lab-workbench" aria-label="Active Font Grouping Workbench">
        <div class="lab-stage-card">
          <div class="stage-toolbar">
            <div class="chip-row">
              <span class="mono-label">MOCKUP</span>
              <button type="button" class="chip ${lab.layout === "editorial" ? "is-active" : ""}" data-lab-layout="editorial">Editorial</button>
              <button type="button" class="chip ${lab.layout === "ui" ? "is-active" : ""}" data-lab-layout="ui">Product UI</button>
              <button type="button" class="chip ${lab.layout === "poster" ? "is-active" : ""}" data-lab-layout="poster">Poster</button>
            </div>
            <div class="chip-row">
              <span class="mono-label">SURFACE</span>
              <button type="button" class="chip ${lab.surface === "canvas" ? "is-active" : ""}" data-lab-surface="canvas">Canvas</button>
              <button type="button" class="chip ${lab.surface === "invert" ? "is-active" : ""}" data-lab-surface="invert">Invert</button>
              <button type="button" class="chip ${lab.surface === "accent" ? "is-active" : ""}" data-lab-surface="accent">Accent</button>
            </div>
          </div>

          <div class="lab-slots-bar">
            <div class="lab-slot ${lab.pickerTarget === "heading" ? "is-active" : ""}" data-lab-target="heading">
              <span class="mono-label">HEADING SLOT</span>
              <strong>${esc(heading.name)}</strong>
              <a href="/font/${esc(heading.slug)}" data-nav-font="${esc(heading.slug)}" class="inspect-link">Inspect ↗</a>
            </div>
            <div class="lab-slot ${lab.pickerTarget === "body" ? "is-active" : ""}" data-lab-target="body">
              <span class="mono-label">BODY SLOT</span>
              <strong>${esc(body.name)}</strong>
              <a href="/font/${esc(body.slug)}" data-nav-font="${esc(body.slug)}" class="inspect-link">Inspect ↗</a>
            </div>
            <div class="lab-slot ${lab.pickerTarget === "mono" ? "is-active" : ""}" data-lab-target="mono">
              <span class="mono-label">MONO / LABEL SLOT</span>
              <strong>${esc(mono.name)}</strong>
              <a href="/font/${esc(mono.slug)}" data-nav-font="${esc(mono.slug)}" class="inspect-link">Inspect ↗</a>
            </div>
          </div>

          <div class="stage-surface stage-surface-${lab.surface}">
            ${stageHtml}
          </div>
        </div>

        <aside class="property-studio">
          <div class="studio-head">
            <div>
              <h2 class="mono-label">GROUPING CONTROLS</h2>
              <span class="muted-xs">Tune scale &amp; contrast</span>
            </div>
          </div>
          <div class="studio-section">
            <div class="slider-field">
              <div class="slider-meta"><label for="lab-hsize">Heading Size</label><span id="lab-hsize-val" class="mono tabular">${lab.headingSize}px</span></div>
              <input id="lab-hsize" type="range" min="24" max="80" value="${lab.headingSize}" data-lab-hsize class="studio-slider" />
            </div>
            <div class="slider-field">
              <div class="slider-meta"><label for="lab-hweight">Heading Weight</label><span id="lab-hweight-val" class="mono tabular">${lab.headingWeight}</span></div>
              <input id="lab-hweight" type="range" min="100" max="900" step="50" value="${lab.headingWeight}" data-lab-hweight class="studio-slider" />
            </div>
            <div class="slider-field">
              <div class="slider-meta"><label for="lab-bsize">Body Size</label><span id="lab-bsize-val" class="mono tabular">${lab.bodySize}px</span></div>
              <input id="lab-bsize" type="range" min="14" max="26" value="${lab.bodySize}" data-lab-bsize class="studio-slider" />
            </div>
            <div class="slider-field">
              <div class="slider-meta"><label for="lab-lh">Body Line Height</label><span id="lab-lh-val" class="mono tabular">${lab.lineHeight.toFixed(2)}</span></div>
              <input id="lab-lh" type="range" min="115" max="210" value="${Math.round(lab.lineHeight * 100)}" data-lab-lh class="studio-slider" />
            </div>
            <div class="slider-field">
              <div class="slider-meta"><label for="lab-track">Heading Tracking</label><span id="lab-track-val" class="mono tabular">${lab.tracking >= 0 ? "+" : ""}${lab.tracking.toFixed(2)}em</span></div>
              <input id="lab-track" type="range" min="-6" max="12" value="${Math.round(lab.tracking * 100)}" data-lab-track class="studio-slider" />
            </div>
          </div>
          <div class="studio-section">
            <span class="mono-label">ACTIVE LICENCES</span>
            <div class="badge-row">
              ${renderLicenseTag(heading)}
              ${renderLicenseTag(body)}
              ${renderLicenseTag(mono)}
            </div>
            <pre class="code-box">${esc(cssSnippet)}</pre>
          </div>
        </aside>
      </section>

      <!-- LAB FILTERS (APPLIES TO BOTH SUGGESTED PAIRINGS AND FONT PICKER) -->
      <section class="toolbar-card" aria-label="Filter pairings and fonts in the lab">
        <div class="lab-filter-top">
          <div class="field-group">
            <label for="lab-search" class="mono-label">SEARCH PAIRINGS OR LIVE FONTS</label>
            <input id="lab-search" type="search" value="${esc(lab.query)}" placeholder="Editorial, Africa, Geist, Satoshi, Fraunces, Japan…" class="text-input" />
          </div>
          <button type="button" class="btn btn-sm" data-lab-clear-filters>Reset Lab Filters</button>
        </div>
        <div class="toolbar-filters is-open">
          <div class="filter-row">
            <span class="mono-label row-tag">VIBE</span>
            <div class="chip-row" role="group" aria-label="Filter pairings by vibe">
              ${VIBE_OPTIONS.map((v) => {
                const active = v.id === "all" ? lab.vibes.length === 0 : lab.vibes.includes(v.id);
                return `<button type="button" class="chip ${active ? "is-active" : ""}" aria-pressed="${active}" data-lab-vibe="${v.id}">${v.label}</button>`;
              }).join("")}
            </div>
          </div>
          <div class="filter-row">
            <span class="mono-label row-tag">STYLE</span>
            <div class="chip-row" role="group" aria-label="Filter lab by style">
              ${STYLE_OPTIONS.map((s) => {
                const active = s.id === "all" ? lab.categories.length === 0 : lab.categories.includes(s.id);
                return `<button type="button" class="chip ${active ? "is-active" : ""}" aria-pressed="${active}" data-lab-cat="${s.id}">${s.label}</button>`;
              }).join("")}
            </div>
          </div>
          <div class="filter-row">
            <span class="mono-label row-tag">REGION</span>
            <div class="chip-row" role="group" aria-label="Filter lab by region">
              ${REGION_OPTIONS.map((r) => {
                const active = r === "all" ? lab.regions.length === 0 : lab.regions.includes(r);
                return `<button type="button" class="chip ${active ? "is-active" : ""}" aria-pressed="${active}" data-lab-region="${r}">${r === "all" ? "All Regions" : r}</button>`;
              }).join("")}
            </div>
          </div>
          <div class="filter-row">
            <span class="mono-label row-tag">LICENCE</span>
            <div class="chip-row" role="group" aria-label="Filter lab by licence">
              ${LICENSE_OPTIONS.map(([id, label]) => {
                const active = id === "all" ? lab.licenses.length === 0 : lab.licenses.includes(id);
                return `<button type="button" class="chip ${active ? "is-active" : ""}" aria-pressed="${active}" data-lab-lic="${id}">${label}</button>`;
              }).join("")}
            </div>
          </div>
        </div>
      </section>

      <!-- CURATED PAIRING SUGGESTIONS -->
      <section class="lab-section">
        <div class="lab-section-head">
          <div>
            <span class="mono-label accent-text">RECOMMENDED GROUPINGS</span>
            <h2>Suggested pairings from our catalog (${suggestions.length})</h2>
          </div>
          <span class="muted-xs">Click Load into Lab on any card to customize live</span>
        </div>

        ${
          suggestions.length === 0
            ? `<div class="empty-state">
                 <p class="mono-label">NO CURATED PAIRINGS MATCH THOSE FILTERS</p>
                 <p class="muted-note">Reset lab filters or mix your own pairing from the live font picker below.</p>
               </div>`
            : `<div class="suggestions-grid">
                ${suggestions
                  .map((p) => {
                    const sh = fontsBySlug.get(p.headingSlug)!;
                    const sb = fontsBySlug.get(p.bodySlug)!;
                    const sm = fontsBySlug.get(p.monoSlug);
                    const isCurrent = lab.headingSlug === p.headingSlug && lab.bodySlug === p.bodySlug;
                    return `
                      <article class="suggestion-card ${isCurrent ? "is-current" : ""}">
                        <div class="suggestion-top">
                          <span class="badge badge-axis">${esc(p.vibeLabel)}</span>
                          <span class="badge">${esc(sh.region)}</span>
                          <button type="button" class="btn btn-xs ${isCurrent ? "btn-primary" : ""}" data-lab-apply-pair="${esc(p.id)}">
                            ${isCurrent ? "Active in Lab ✓" : "Load into Lab ↑"}
                          </button>
                        </div>
                        <div class="suggestion-preview">
                          <div class="suggestion-h" style="font-family: ${esc(getSpecimenFontFamily(sh))}">${esc(p.sampleHeading)}</div>
                          <div class="suggestion-b" style="font-family: ${esc(getSpecimenFontFamily(sb))}">${esc(p.sampleBody)}</div>
                        </div>
                        <p class="muted-xs">${esc(p.note)}</p>
                        <div class="suggestion-foot">
                          <div class="badge-row">
                            <span class="badge">H: ${esc(sh.name)}</span>
                            <span class="badge">B: ${esc(sb.name)}</span>
                            ${sm ? `<span class="badge">M: ${esc(sm.name)}</span>` : ""}
                            ${renderLicenseTag(sh)}
                          </div>
                        </div>
                      </article>
                    `;
                  })
                  .join("")}
               </div>`
        }
      </section>

      <!-- LIVE CATALOG PICKER FOR BUILDING CUSTOM GROUPINGS -->
      <section class="lab-section">
        <div class="lab-section-head">
          <div>
            <span class="mono-label accent-text">CUSTOM MIXER</span>
            <h2>Pick any live font for the <span class="accent-text">${esc(lab.pickerTarget.toUpperCase())}</span> slot (${pickerFonts.length} shown)</h2>
          </div>
          <div class="segmented" role="group" aria-label="Active slot target">
            <button type="button" class="seg-btn ${lab.pickerTarget === "heading" ? "is-active" : ""}" data-lab-target="heading">Assign Heading</button>
            <button type="button" class="seg-btn ${lab.pickerTarget === "body" ? "is-active" : ""}" data-lab-target="body">Assign Body</button>
            <button type="button" class="seg-btn ${lab.pickerTarget === "mono" ? "is-active" : ""}" data-lab-target="mono">Assign Mono</button>
          </div>
        </div>

        <div class="picker-grid">
          ${pickerFonts
            .map((f) => {
              const assigned =
                (lab.pickerTarget === "heading" && lab.headingSlug === f.slug) ||
                (lab.pickerTarget === "body" && lab.bodySlug === f.slug) ||
                (lab.pickerTarget === "mono" && lab.monoSlug === f.slug);
              return `
                <button type="button" class="picker-card ${assigned ? "is-active" : ""}" data-lab-pick-font="${esc(f.slug)}">
                  <div class="picker-card-top">
                    <strong>${esc(f.name)}</strong>
                    <span class="mono-label">${esc(f.country)}</span>
                  </div>
                  <div class="picker-sample" style="font-family: ${esc(getSpecimenFontFamily(f))}">Aa Bb Cc 0123</div>
                  <div class="picker-card-foot">
                    <span class="badge">${esc(f.category)}</span>
                    <span class="badge">${esc(f.licenseTag)}</span>
                  </div>
                </button>
              `;
            })
            .join("")}
        </div>
      </section>
    </div>
  `;
}
