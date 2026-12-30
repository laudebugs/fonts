import type { FilterState, FontCategory, FontEntry, FontRegion, FontSource, LicenseFilterValue } from "../types";
import type { LabState } from "../lib/state";
import { esc } from "../lib/dom";
import { getSpecimenFontFamily, isLiveFont } from "../lib/font-loader";
import { renderLicenseTag, renderLicenseTooltipMarkup } from "../lib/licenses";
export { filterFonts } from "../lib/filter";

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
  { id: "scaffold", label: "Open-Source & Scaffold" },
  { id: "fontshare", label: "Fontshare" },
  { id: "awwwards", label: "Awwwards" },
];

const REGIONS: (FontRegion | "all")[] = [
  "all",
  "Africa",
  "Europe",
  "Asia",
  "Middle East",
  "North America",
  "Latin America",
  "Global",
];

const SOURCE_LABELS: Record<FontSource, string> = {
  vercel: "Vercel Geist",
  uses: "My Uses",
  scaffold: "Open Source",
  fontshare: "Fontshare",
  awwwards: "Awwwards",
};

const LICENSE_OPTIONS: [LicenseFilterValue | "all", string][] = [
  ["all", "All Licences"],
  ["open", "All Open (OFL / CC0 / Apache / MIT)"],
  ["OFL-1.1", "SIL OFL 1.1"],
  ["CC0-1.0", "CC0 1.0 Public Domain"],
  ["ITF-FFL", "ITF Free Font License"],
  ["Personal-Free", "Free for Personal Use"],
  ["Commercial", "Commercial"],
  ["Check-License", "Check License"],
];

export function renderIndexShell(
  filters: FilterState,
  totalMatched: number,
  totalAll: number,
  mobileFiltersOpen: boolean
): string {
  const activeFilterCount =
    filters.categories.length +
    filters.sources.length +
    filters.regions.length +
    filters.licenses.length +
    (filters.variableOnly ? 1 : 0) +
    (filters.liveOnly ? 1 : 0);

  return `
    <section class="hero-strip">
      <div class="hero-copy">
        <p class="mono-label accent-text">TYPE INDEX · ${totalAll} FONTS · LIVE VARIABLE STUDIO &amp; PAIRING LAB</p>
        <h1 class="hero-title">Fonts to use in projects</h1>
        <p class="hero-desc">
          Browse open-licensed and independent typefaces by style, region, and licence — including self-hosted <strong>Vercel Geist &amp; Geist Pixel</strong>, global open-source foundries, <strong>Fontshare</strong>, <strong>Awwwards Free Fonts</strong>, and <strong>laudebugs/uses</strong>.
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
            placeholder="Geist Pixel, Sankofa, Velvetyne, Japan, OFL, Fraunces…"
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
          <div class="chip-row" role="group" aria-label="Filter by style (multi-select)">
            ${CATEGORIES.map((c) => {
              const active = c.id === "all" ? filters.categories.length === 0 : filters.categories.includes(c.id);
              return `<button type="button" class="chip ${active ? "is-active" : ""}" aria-pressed="${active}" data-cat="${c.id}">${c.label}</button>`;
            }).join("")}
          </div>
        </div>

        <div class="filter-row">
          <span class="mono-label row-tag">REGION</span>
          <div class="chip-row" role="group" aria-label="Filter by region (multi-select)">
            ${REGIONS.map((r) => {
              const active = r === "all" ? filters.regions.length === 0 : filters.regions.includes(r);
              return `<button type="button" class="chip ${active ? "is-active" : ""}" aria-pressed="${active}" data-region="${r}">${r === "all" ? "All Regions" : r}</button>`;
            }).join("")}
          </div>
        </div>

        <div class="filter-row">
          <span class="mono-label row-tag">SOURCE</span>
          <div class="chip-row" role="group" aria-label="Filter by source (multi-select)">
            ${SOURCES.map((s) => {
              const active = s.id === "all" ? filters.sources.length === 0 : filters.sources.includes(s.id);
              return `<button type="button" class="chip ${active ? "is-active" : ""}" aria-pressed="${active}" data-src="${s.id}">${s.label}</button>`;
            }).join("")}
          </div>
        </div>

        <div class="filter-row">
          <span class="mono-label row-tag">LICENCE</span>
          <div class="chip-row" role="group" aria-label="Filter by licence (multi-select)">
            ${LICENSE_OPTIONS.map(([id, label]) => {
              const active = id === "all" ? filters.licenses.length === 0 : filters.licenses.includes(id);
              if (id === "all" || id === "open") {
                return `<button type="button" class="chip ${active ? "is-active" : ""}" aria-pressed="${active}" data-lic="${id}">${label}</button>`;
              }
              return `
                <span class="lic-tip-wrap">
                  <button type="button" class="chip ${active ? "is-active" : ""}" aria-pressed="${active}" data-lic="${id}">${label}</button>
                  ${renderLicenseTooltipMarkup(id)}
                </span>`;
            }).join("")}
          </div>
        </div>

        <div class="filter-row filter-row-split">
          <div class="chip-row">
            <span class="mono-label row-tag">FILTER</span>
            <button type="button" class="chip ${filters.variableOnly ? "is-active" : ""}" aria-pressed="${filters.variableOnly}" data-toggle-var>Variable Only</button>
            <button type="button" class="chip ${filters.liveOnly ? "is-active" : ""}" aria-pressed="${filters.liveOnly}" data-toggle-live>Live Preview Only</button>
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
  lab: LabState
): string {
  const live = isLiveFont(font);
  const fam = getSpecimenFontFamily(font);
  const isGeistElsh = font.axes.some((a) => a.tag === "ELSH");
  const isHeading = lab.headingSlug === font.slug;
  const isBody = lab.bodySlug === font.slug;

  const sourceBadges = font.sources
    .slice(0, 1)
    .map((s) => `<span class="badge">${SOURCE_LABELS[s]}</span>`)
    .join("");

  const regionBadge = `<button type="button" class="badge badge-region" data-region="${esc(font.region)}" title="Filter by region: ${esc(font.region)} (${esc(font.country)})">${esc(font.country)}</button>`;

  const axisBadges = font.axes.length
    ? `<span class="badge badge-axis">${font.axes.map((a) => a.tag).join(" · ")}</span>`
    : "";

  const elshBar =
    isGeistElsh && font.axes[0]?.stops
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
          Hosted externally (${esc(font.designer)}) · Open to visit foundry or drop local file →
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
              ? `<button type="button" class="icon-btn ${isHeading ? "is-active" : ""}" data-set-heading="${esc(font.slug)}" title="Use as Heading in /lab">H</button>
                 <button type="button" class="icon-btn ${isBody ? "is-active" : ""}" data-set-body="${esc(font.slug)}" title="Use as Body in /lab">B</button>`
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
          ${regionBadge}
          ${sourceBadges}
          ${axisBadges}
        </div>
        <a href="/font/${esc(font.slug)}" data-nav-font="${esc(font.slug)}" class="inspect-link">
          Inspect &amp; Install →
        </a>
      </div>
    </article>
  `;
}
