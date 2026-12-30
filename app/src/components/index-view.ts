import type { FilterState, FontCategory, FontEntry, FontLicense, FontSource } from "../types";
import type { PairingState } from "../lib/state";
import { esc } from "../lib/dom";
import { ensureFontLoaded, getSpecimenFontFamily, isLiveFont } from "../lib/font-loader";
import { isOpenLicense, renderLicenseTag } from "../lib/licenses";

export const SAMPLE_PRESETS: { id: string; label: string; text: string }[] = [
  { id: "editorial", label: "Editorial", text: "Designing interfaces from Nairobi to Cape Town — 0123456789" },
  { id: "headline", label: "Headline", text: "EVERY VARIABLE AXIS IN MOTION" },
  { id: "alphabet", label: "A–Z / 0–9", text: "ABCDEFGHIJKLMNOPQRSTUVWXYZ abcdefghijklmnopqrstuvwxyz 0123456789" },
  { id: "code", label: "Code", text: "const axis = { wght: 600, ELSH: 40 }; // !== => ->" },
];

const CATEGORIES: { id: FontCategory | "all"; label: string }[] = [
  { id: "all", label: "All" },
  { id: "pixel", label: "Pixel" },
  { id: "sans", label: "Sans" },
  { id: "serif", label: "Serif" },
  { id: "display", label: "Display" },
  { id: "mono", label: "Mono" },
  { id: "script", label: "Script" },
];

const SOURCES: { id: FontSource | "all"; label: string }[] = [
  { id: "all", label: "All Sources" },
  { id: "vercel", label: "Vercel Geist" },
  { id: "uses", label: "My Uses" },
  { id: "scaffold", label: "Scaffold OFL" },
  { id: "fontshare", label: "Fontshare" },
  { id: "awwwards", label: "Awwwards" },
];

const SOURCE_LABELS: Record<FontSource, string> = {
  vercel: "Vercel Geist",
  uses: "My Uses",
  scaffold: "Scaffold",
  fontshare: "Fontshare",
  awwwards: "Awwwards",
};

export function filterFonts(fonts: FontEntry[], filters: FilterState, shortlist: Set<string>): FontEntry[] {
  const q = filters.query.trim().toLowerCase();
  const out = fonts.filter((f) => {
    if (filters.category !== "all" && f.category !== filters.category) return false;
    if (filters.source !== "all" && !f.sources.includes(filters.source)) return false;
    if (filters.variableOnly && !f.variable) return false;
    if (filters.liveOnly && !isLiveFont(f)) return false;
    if (filters.shortlistOnly && !shortlist.has(f.slug)) return false;
    if (filters.license === "open" && !isOpenLicense(f.license)) return false;
    if (filters.license !== "all" && filters.license !== "open" && f.license !== filters.license) return false;
    if (q) {
      const hay = `${f.name} ${f.designer} ${f.category} ${f.license} ${f.licenseTag} ${f.tags.join(" ")} ${f.sources.join(" ")} ${f.axes.map((a) => a.tag).join(" ")}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  if (filters.sort === "az") {
    out.sort((a, b) => a.name.localeCompare(b.name));
  } else if (filters.sort === "axes") {
    out.sort((a, b) => (b.axes.length - a.axes.length) || Number(isLiveFont(b)) - Number(isLiveFont(a)) || a.name.localeCompare(b.name));
  }
  return out;
}

export function renderPairingLabDrawer(
  pairing: PairingState,
  fontsBySlug: Map<string, FontEntry>
): string {
  if (!pairing.open) return "";
  const heading = fontsBySlug.get(pairing.headingSlug);
  const body = fontsBySlug.get(pairing.bodySlug);
  if (heading) ensureFontLoaded(heading);
  if (body) ensureFontLoaded(body);

  const hFam = heading ? getSpecimenFontFamily(heading) : '"Geist Pixel", monospace';
  const bFam = body ? getSpecimenFontFamily(body) : '"Geist", sans-serif';

  return `
    <section class="pairing-drawer" aria-label="Live Heading and Body Pairing Lab">
      <div class="pairing-bar">
        <div class="pairing-roles">
          <span class="mono-label">HEADING:</span>
          <a href="/font/${esc(heading?.slug || "geist-pixel")}" data-nav-font="${esc(heading?.slug || "geist-pixel")}" class="pair-chip">
            ${esc(heading?.name || "Geist Pixel")}
          </a>
          <span class="mono-label">BODY:</span>
          <a href="/font/${esc(body?.slug || "geist")}" data-nav-font="${esc(body?.slug || "geist")}" class="pair-chip">
            ${esc(body?.name || "Geist")}
          </a>
        </div>
        <div class="pairing-controls">
          <button type="button" class="btn btn-xs" data-pair-swap>⇅ Swap</button>
          <button type="button" class="btn btn-xs" data-pair-copy>Copy CSS</button>
          <button type="button" class="btn btn-xs" data-toggle-pairing aria-label="Close Pairing Lab">✕</button>
        </div>
      </div>

      <div class="pairing-stage">
        <div class="pairing-canvas">
          <div class="mono-label">LIVE EDITORIAL PREVIEW · CLICK ANY CARD'S "H" OR "B" BUTTON TO TEST A PAIR</div>
          <h2
            class="pairing-heading"
            contenteditable="true"
            spellcheck="false"
            style="font-family: ${esc(hFam)}; font-size: ${pairing.headingSize}px;"
          >Typefaces built for clarity, craft, and expressive variable motion.</h2>
          <p
            class="pairing-body"
            contenteditable="true"
            spellcheck="false"
            style="font-family: ${esc(bFam)}; font-size: ${pairing.bodySize}px;"
          >Click into either block to edit live copy. Compare optical rhythm between display and reading weights across Vercel Geist, Fontshare, Scaffold OFL, and your own uses collection before installing a single file.</p>
        </div>
        <div class="pairing-sliders">
          <label class="slider-field">
            <span class="slider-meta"><span>Heading Size</span><span class="mono tabular">${pairing.headingSize}px</span></span>
            <input type="range" min="24" max="80" value="${pairing.headingSize}" data-pair-hsize class="studio-slider" />
          </label>
          <label class="slider-field">
            <span class="slider-meta"><span>Body Size</span><span class="mono tabular">${pairing.bodySize}px</span></span>
            <input type="range" min="14" max="28" value="${pairing.bodySize}" data-pair-bsize class="studio-slider" />
          </label>
          <div class="pairing-presets">
            <span class="mono-label">QUICK PAIRS</span>
            <div class="chip-row">
              <button type="button" class="chip" data-quick-pair="geist-pixel:geist">Geist Pixel + Geist</button>
              <button type="button" class="chip" data-quick-pair="fraunces:inter">Fraunces + Inter</button>
              <button type="button" class="chip" data-quick-pair="clash-display:satoshi">Clash Display + Satoshi</button>
              <button type="button" class="chip" data-quick-pair="bricolage-grotesque:newsreader">Bricolage + Newsreader</button>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;
}

export function renderIndexShell(
  filters: FilterState,
  totalMatched: number,
  totalAll: number,
  mobileFiltersOpen: boolean
): string {
  const activeFilterCount =
    (filters.category !== "all" ? 1 : 0) +
    (filters.source !== "all" ? 1 : 0) +
    (filters.license !== "all" ? 1 : 0) +
    (filters.variableOnly ? 1 : 0) +
    (filters.liveOnly ? 1 : 0);

  return `
    <section class="hero-strip">
      <div class="hero-copy">
        <p class="mono-label accent-text">CURATED SPECIMEN DIRECTORY · GOOGLE FONTS UTILITY × FONTSHARE EDITORIAL</p>
        <h1 class="hero-title">Every font we ship, test, and collect — live in one studio.</h1>
        <p class="hero-desc">
          Self-hosted <strong>Vercel Geist &amp; Geist Pixel</strong> (OFL 1.1), all <strong>Awwwards Free Fonts</strong>, <strong>100 Fontshare families</strong>, <strong>Scaffold OFL</strong>, and <strong>laudebugs/uses</strong> — click any card for full variable axis sliders, glyph loupe, and multi-source install guides.
        </p>
      </div>
    </section>

    <section class="toolbar-card" aria-label="Font search, live specimen controls, and filters">
      <div class="toolbar-top">
        <div class="field-group field-search">
          <label for="idx-search" class="mono-label">SEARCH ${totalAll} FONTS</label>
          <input
            id="idx-search"
            type="search"
            value="${esc(filters.query)}"
            placeholder="Geist Pixel, Fraunces, Satoshi, Fira Code, ELSH, Behance…"
            class="text-input"
          />
        </div>
        <div class="field-group field-sample">
          <label for="idx-sample" class="mono-label">LIVE SPECIMEN TEXT</label>
          <input
            id="idx-sample"
            type="text"
            value="${esc(filters.sampleText)}"
            class="text-input"
          />
        </div>
        <div class="field-group field-slider">
          <div class="slider-meta">
            <label for="idx-size" class="mono-label">SIZE</label>
            <span id="idx-size-val" class="mono tabular">${filters.size}px</span>
          </div>
          <input id="idx-size" type="range" min="18" max="72" value="${filters.size}" class="studio-slider" />
        </div>
        <div class="field-group field-slider">
          <div class="slider-meta">
            <label for="idx-weight" class="mono-label">WEIGHT</label>
            <span id="idx-weight-val" class="mono tabular">${filters.weight}</span>
          </div>
          <input id="idx-weight" type="range" min="100" max="900" step="50" value="${filters.weight}" class="studio-slider" />
        </div>
        <div class="field-group field-slider hide-sm">
          <div class="slider-meta">
            <label for="idx-track" class="mono-label">TRACKING</label>
            <span id="idx-track-val" class="mono tabular">${filters.tracking >= 0 ? "+" : ""}${filters.tracking.toFixed(2)}em</span>
          </div>
          <input id="idx-track" type="range" min="-6" max="16" value="${Math.round(filters.tracking * 100)}" class="studio-slider" />
        </div>
      </div>

      <div class="toolbar-mobile-bar">
        <button type="button" class="btn btn-sm" data-toggle-mobile-filters aria-expanded="${mobileFiltersOpen}">
          Filters ${activeFilterCount > 0 ? `(${activeFilterCount})` : ""} ${mobileFiltersOpen ? "▲" : "▼"}
        </button>
        <div class="segmented" role="group" aria-label="Layout view">
          <button type="button" class="seg-btn ${filters.viewMode === "grid" ? "is-active" : ""}" data-view="grid">Grid</button>
          <button type="button" class="seg-btn ${filters.viewMode === "list" ? "is-active" : ""}" data-view="list">List</button>
        </div>
      </div>

      <div class="toolbar-filters ${mobileFiltersOpen ? "is-open" : ""}">
        <div class="filter-row">
          <span class="mono-label row-tag">STYLE</span>
          <div class="chip-row">
            ${CATEGORIES.map(
              (c) => `<button type="button" class="chip ${filters.category === c.id ? "is-active" : ""}" data-cat="${c.id}">${c.label}</button>`
            ).join("")}
          </div>
        </div>

        <div class="filter-row">
          <span class="mono-label row-tag">SOURCE</span>
          <div class="chip-row">
            ${SOURCES.map(
              (s) => `<button type="button" class="chip ${filters.source === s.id ? "is-active" : ""}" data-src="${s.id}">${s.label}</button>`
            ).join("")}
          </div>
        </div>

        <div class="filter-row">
          <span class="mono-label row-tag">LICENCE</span>
          <div class="chip-row">
            ${(
              [
                ["all", "All Licences"],
                ["open", "All Open (OFL / Apache / MIT)"],
                ["OFL-1.1", "SIL OFL 1.1"],
                ["ITF-FFL", "ITF Free Font License"],
                ["Personal-Free", "Free for Personal Use"],
                ["Commercial", "Commercial"],
                ["Check-License", "Check License"],
              ] as [FilterState["license"], string][]
            )
              .map(
                ([id, label]) =>
                  `<button type="button" class="chip ${filters.license === id ? "is-active" : ""}" data-lic="${id}">${label}</button>`
              )
              .join("")}
          </div>
        </div>

        <div class="filter-row filter-row-split">
          <div class="chip-row">
            <span class="mono-label row-tag">FILTER</span>
            <button type="button" class="chip ${filters.variableOnly ? "is-active" : ""}" data-toggle-var>Variable Only</button>
            <button type="button" class="chip ${filters.liveOnly ? "is-active" : ""}" data-toggle-live>Live Preview Only</button>
          </div>
          <div class="chip-row">
            <span class="mono-label row-tag">PRESET</span>
            ${SAMPLE_PRESETS.map(
              (p) => `<button type="button" class="chip" data-sample-preset="${p.id}">${p.label}</button>`
            ).join("")}
          </div>
        </div>
      </div>

      <div class="toolbar-meta">
        <div class="mono-label">
          Showing <strong id="idx-count">${totalMatched}</strong> of ${totalAll} fonts
          ${activeFilterCount > 0 || filters.query || filters.shortlistOnly ? `<button type="button" class="link-btn" data-clear-filters>Reset filters</button>` : ""}
        </div>
        <div class="meta-right">
          <div class="segmented" role="group" aria-label="Sort order">
            <button type="button" class="seg-btn ${filters.sort === "featured" ? "is-active" : ""}" data-sort="featured">Curated</button>
            <button type="button" class="seg-btn ${filters.sort === "axes" ? "is-active" : ""}" data-sort="axes">Variable Axes</button>
            <button type="button" class="seg-btn ${filters.sort === "az" ? "is-active" : ""}" data-sort="az">A–Z</button>
          </div>
          <div class="segmented hide-sm" role="group" aria-label="Layout view">
            <button type="button" class="seg-btn ${filters.viewMode === "grid" ? "is-active" : ""}" data-view="grid">2-Col Grid</button>
            <button type="button" class="seg-btn ${filters.viewMode === "list" ? "is-active" : ""}" data-view="list">Editorial List</button>
          </div>
        </div>
      </div>
    </section>

    <div id="catalog-results" class="catalog-${filters.viewMode}"></div>
    <div id="catalog-more" class="load-more-wrap"></div>
  `;
}

export function renderFontCard(
  font: FontEntry,
  filters: FilterState,
  shortlisted: boolean,
  pairing: PairingState
): string {
  const live = isLiveFont(font);
  const fam = getSpecimenFontFamily(font);
  const isGeistElsh = font.axes.some((a) => a.tag === "ELSH");
  const isHeading = pairing.headingSlug === font.slug;
  const isBody = pairing.bodySlug === font.slug;

  const sourceBadges = font.sources
    .slice(0, 2)
    .map((s) => `<span class="badge">${SOURCE_LABELS[s]}</span>`)
    .join("");

  const axisBadges = font.axes.length
    ? `<span class="badge badge-axis">${font.axes.map((a) => a.tag).join(" · ")}</span>`
    : "";

  const elshBar = isGeistElsh && font.axes[0]?.stops
    ? `
      <div class="elsh-strip" data-elsh-strip="${esc(font.slug)}">
        ${font.axes[0].stops
          .map(
            (st, idx) => `
          <button
            type="button"
            class="elsh-pill ${idx === 0 ? "is-active" : ""}"
            data-card-elsh="${esc(font.slug)}"
            data-elsh-val="${st.value}"
          >${esc(st.label)}</button>`
          )
          .join("")}
      </div>`
    : "";

  const specimenHtml = live
    ? `
      <a
        href="/font/${esc(font.slug)}"
        data-nav-font="${esc(font.slug)}"
        class="card-specimen live-specimen"
        data-specimen-slug="${esc(font.slug)}"
        style="font-family: ${esc(fam)}; font-size: ${filters.size}px; font-weight: ${filters.weight}; letter-spacing: ${filters.tracking}em;"
      >${esc(filters.sampleText)}</a>`
    : `
      <a href="/font/${esc(font.slug)}" data-nav-font="${esc(font.slug)}" class="card-specimen external-specimen">
        <span class="external-title">${esc(font.name)}</span>
        <span class="external-meta">
          ${esc(font.designer)} · Open specimen &amp; foundry install guide →
        </span>
      </a>`;

  return `
    <article class="font-card ${live ? "is-live" : "is-external"}" data-font-card="${esc(font.slug)}">
      <div class="card-head">
        <div class="card-title-wrap">
          <a href="/font/${esc(font.slug)}" data-nav-font="${esc(font.slug)}" class="card-name">
            ${esc(font.name)}
          </a>
          <span class="card-designer">${esc(font.designer)}</span>
        </div>
        <div class="card-quick-actions">
          ${
            live
              ? `<button type="button" class="icon-btn ${isHeading ? "is-active" : ""}" data-set-heading="${esc(font.slug)}" title="Use as Pairing Heading">H</button>
                 <button type="button" class="icon-btn ${isBody ? "is-active" : ""}" data-set-body="${esc(font.slug)}" title="Use as Pairing Body">B</button>`
              : ""
          }
          <button
            type="button"
            class="icon-btn ${shortlisted ? "is-active" : ""}"
            data-toggle-star="${esc(font.slug)}"
            aria-label="${shortlisted ? "Remove from shortlist" : "Save to shortlist"}"
            title="Shortlist"
          >${shortlisted ? "★" : "☆"}</button>
        </div>
      </div>

      ${elshBar}
      ${specimenHtml}

      <div class="card-foot">
        <div class="badge-row">
          ${renderLicenseTag(font, { clickable: true })}
          ${sourceBadges}
          ${axisBadges}
          ${!live ? `<span class="badge">Foundry Link</span>` : ""}
        </div>
        <a href="/font/${esc(font.slug)}" data-nav-font="${esc(font.slug)}" class="inspect-link">
          Inspect &amp; Install →
        </a>
      </div>
    </article>
  `;
}
