import "./styles/main.css";
import rawCatalog from "./data/fonts.json";
import type { FontCategory, FontEntry, FontRegion, FontSource, LicenseFilterValue } from "./types";
import { ensureFontLoaded, isLiveFont } from "./lib/font-loader";
import { toggleMultiFilter } from "./lib/filter";
import { copyToClipboard, showToast } from "./lib/dom";
import { loadLocalFontFile } from "./lib/local-font";
import { handleLabClick, handleLabInput } from "./lib/lab-events";
import {
  applyThemePref,
  createInitialFilters,
  createInitialLab,
  cycleThemePref,
  getThemePref,
  loadShortlist,
  parseRoute,
  saveShortlist,
  type ThemePref,
} from "./lib/state";
import { renderHeader } from "./components/header";
import {
  filterFonts,
  renderFontCard,
  renderIndexShell,
  SAMPLE_PRESETS,
} from "./components/index-view";
import { renderLabView } from "./components/lab-view";
import {
  buildLiveCssString,
  createStudioState,
  DETAIL_PRESETS,
  getEffectiveAxes,
  getInstancePresets,
  renderFontDetailView,
  type StudioState,
} from "./components/font-detail-view";

const FONTS = rawCatalog as FontEntry[];
const FONTS_BY_SLUG = new Map<string, FontEntry>(FONTS.map((f) => [f.slug, f]));
const VARIABLE_COUNT = FONTS.filter((f) => f.variable).length;
const PAGE_CHUNK = 48;

const filters = createInitialFilters();
const lab = createInitialLab();
const shortlist = loadShortlist();

let themePref: ThemePref = getThemePref();
let route = parseRoute(window.location.pathname);
let mobileFiltersOpen = false;
let visibleLimit = PAGE_CHUNK;
let activeStudio: { slug: string; state: StudioState } | null = null;
let cardObserver: IntersectionObserver | null = null;

const appRoot = document.getElementById("app") as HTMLElement;

function navigateTo(path: string, replace = false): void {
  if (window.location.pathname !== path) {
    if (replace) {
      window.history.replaceState({}, "", path);
    } else {
      window.history.pushState({}, "", path);
    }
  }
  route = parseRoute(path);
  window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  render();
}

function getOrCreateStudio(font: FontEntry): StudioState {
  if (!activeStudio || activeStudio.slug !== font.slug) {
    activeStudio = { slug: font.slug, state: createStudioState(font) };
  }
  return activeStudio.state;
}

function observeVisibleCards(): void {
  cardObserver?.disconnect();
  if (typeof IntersectionObserver === "undefined") return;
  cardObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const slug = (entry.target as HTMLElement).dataset.fontCard;
        const font = slug ? FONTS_BY_SLUG.get(slug) : undefined;
        if (font && isLiveFont(font)) ensureFontLoaded(font);
        cardObserver?.unobserve(entry.target);
      }
    },
    { rootMargin: "220px 0px" }
  );
  appRoot.querySelectorAll<HTMLElement>("[data-font-card]").forEach((el) => {
    cardObserver?.observe(el);
  });
}

function renderCatalogCards(): void {
  const resultsEl = document.getElementById("catalog-results");
  const moreEl = document.getElementById("catalog-more");
  const countEl = document.getElementById("idx-count");
  if (!resultsEl || !moreEl) return;

  const matched = filterFonts(FONTS, filters, shortlist);
  if (countEl) countEl.textContent = String(matched.length);
  resultsEl.className = `catalog-${filters.viewMode}`;

  if (matched.length === 0) {
    resultsEl.innerHTML = `
      <div class="empty-state">
        <p class="mono-label">NO MATCHING FONTS</p>
        <p class="muted-note">Try clearing a region, source, or licence filter, or searching a broader family name.</p>
        <button type="button" class="btn btn-sm" data-clear-filters>Reset all filters</button>
      </div>
    `;
    moreEl.innerHTML = "";
    return;
  }

  const slice = matched.slice(0, visibleLimit);
  resultsEl.innerHTML = slice
    .map((f) => renderFontCard(f, filters, shortlist.has(f.slug), lab))
    .join("");

  if (matched.length > visibleLimit) {
    const remaining = matched.length - visibleLimit;
    moreEl.innerHTML = `
      <button type="button" class="btn btn-sm" data-load-more>
        Load ${Math.min(PAGE_CHUNK, remaining)} more (${remaining} remaining)
      </button>
    `;
  } else {
    moreEl.innerHTML = `<span class="mono-label muted-xs">End of ${matched.length} matching fonts</span>`;
  }

  observeVisibleCards();
}

function syncIndexSpecimensInPlace(): void {
  appRoot.querySelectorAll<HTMLElement>(".live-specimen").forEach((el) => {
    el.textContent = filters.sampleText;
    el.style.fontSize = `${filters.size}px`;
    el.style.fontWeight = String(filters.weight);
    el.style.letterSpacing = `${filters.tracking}em`;
  });
}

function syncDetailStageInPlace(font: FontEntry, studio: StudioState): void {
  const stage = document.getElementById("detail-specimen");
  const cssBar = document.getElementById("detail-live-css");
  if (!stage) return;

  const { fvarCss, otCss, fullCss, activeWeight } = buildLiveCssString(font, studio);
  const slnt = studio.axisValues.slnt ?? 0;
  const wdth = studio.axisValues.wdth ?? 100;
  const strokePx = (studio.stroke / 10).toFixed(1);

  stage.style.fontSize = `${studio.size}px`;
  stage.style.lineHeight = String(studio.lineHeight);
  stage.style.letterSpacing = `${studio.tracking}em`;
  stage.style.wordSpacing = `${studio.wordSpacing}em`;
  stage.style.fontWeight = String(activeWeight);
  stage.style.fontStretch = `${wdth}%`;
  stage.style.fontStyle = slnt !== 0 ? `oblique ${Math.abs(slnt)}deg` : studio.staticItalic ? "italic" : "normal";
  stage.style.textTransform = studio.textCase;
  stage.style.textAlign = studio.align;
  stage.style.setProperty("-webkit-text-stroke-width", studio.stroke > 0 ? `${strokePx}px` : "0px");
  stage.style.setProperty("-webkit-font-smoothing", studio.smooth);
  stage.style.fontVariationSettings = fvarCss || "normal";
  stage.style.fontFeatureSettings = otCss || "normal";

  if (cssBar) cssBar.textContent = fullCss;
}

function renderFooter(): string {
  return `
    <footer class="site-footer">
      <div class="container footer-inner">
        <div class="mono-label">
          TYPE INDEX · fonts.laudebugs.me · ${FONTS.length} typefaces · Self-hosted Vercel Geist (SIL OFL 1.1) + Open-Source Foundries + Fontshare + Awwwards + laudebugs/uses
        </div>
        <div class="footer-links mono-label">
          <a href="/lab" data-nav-lab>Pairing Lab</a>
          <a href="https://github.com/laudebugs/fonts" target="_blank" rel="noopener noreferrer">GitHub Repo ↗</a>
          <a href="https://github.com/laudebugs/uses" target="_blank" rel="noopener noreferrer">laudebugs/uses ↗</a>
          <a href="https://vercel.com/font?type=pixel" target="_blank" rel="noopener noreferrer">Geist Pixel ↗</a>
        </div>
      </div>
    </footer>
  `;
}

function render(): void {
  const detailFont = route.page === "font" && route.slug ? FONTS_BY_SLUG.get(route.slug) : undefined;
  const activePage: "index" | "font" | "lab" = detailFont ? "font" : route.page === "lab" ? "lab" : "index";

  document.title = detailFont
    ? `${detailFont.name} — Fonts to use in projects`
    : activePage === "lab"
      ? "Pairing Lab — fonts.laudebugs.me"
      : "Fonts to use in projects — fonts.laudebugs.me";

  const headerHtml = renderHeader({
    totalFonts: FONTS.length,
    variableCount: VARIABLE_COUNT,
    shortlistCount: shortlist.size,
    activePage,
    shortlistActive: filters.shortlistOnly,
    themePref,
  });

  if (activePage === "lab") {
    appRoot.innerHTML = `
      ${headerHtml}
      <main class="container main-content">
        ${renderLabView(lab, FONTS, FONTS_BY_SLUG)}
      </main>
      ${renderFooter()}
    `;
    return;
  }

  if (detailFont) {
    const studio = getOrCreateStudio(detailFont);
    appRoot.innerHTML = `
      ${headerHtml}
      <main class="container main-content">
        ${renderFontDetailView(detailFont, studio, shortlist.has(detailFont.slug), FONTS.length, FONTS_BY_SLUG)}
      </main>
      ${renderFooter()}
    `;
    return;
  }

  const matched = filterFonts(FONTS, filters, shortlist);
  appRoot.innerHTML = `
    ${headerHtml}
    <main class="container main-content">
      ${renderIndexShell(filters, matched.length, FONTS.length, mobileFiltersOpen)}
    </main>
    ${renderFooter()}
  `;
  renderCatalogCards();
}

// ---- EVENT DELEGATION ----
appRoot.addEventListener("click", (event) => {
  const target = (event.target as HTMLElement).closest<HTMLElement>(
    "[data-nav-home],[data-nav-lab],[data-nav-font],[data-cycle-theme],[data-toggle-shortlist-filter],[data-toggle-mobile-filters],[data-cat],[data-src],[data-region],[data-lic],[data-toggle-var],[data-toggle-live],[data-sample-preset],[data-view],[data-sort],[data-clear-filters],[data-load-more],[data-toggle-star],[data-set-heading],[data-set-body],[data-card-elsh],[data-jump-install],[data-detail-preset],[data-stage-surface],[data-inst-apply],[data-copy-live-css],[data-reset-studio],[data-static-weight],[data-st-case],[data-st-align],[data-st-smooth],[data-ot-toggle],[data-detail-tab],[data-wf-load],[data-gset],[data-glyph],[data-dpair-partner],[data-dpair-swap],[data-dpair-copy],[data-inst-tab],[data-copy-install],[data-clear-local-font],[data-lab-swap],[data-lab-copy-css],[data-lab-layout],[data-lab-surface],[data-lab-target],[data-lab-vibe],[data-lab-cat],[data-lab-region],[data-lab-lic],[data-lab-clear-filters],[data-lab-apply-pair],[data-lab-pick-font]"
  );
  if (!target) return;

  if (target.hasAttribute("data-nav-home")) {
    event.preventDefault();
    navigateTo("/");
    return;
  }
  if (target.hasAttribute("data-nav-lab")) {
    event.preventDefault();
    navigateTo("/lab");
    return;
  }
  if (target.dataset.navFont) {
    event.preventDefault();
    navigateTo(`/font/${target.dataset.navFont}`);
    return;
  }
  if (target.hasAttribute("data-cycle-theme")) {
    themePref = cycleThemePref(themePref);
    applyThemePref(themePref);
    render();
    return;
  }
  if (target.hasAttribute("data-toggle-shortlist-filter")) {
    filters.shortlistOnly = !filters.shortlistOnly;
    visibleLimit = PAGE_CHUNK;
    if (route.page !== "index") {
      navigateTo("/");
      return;
    }
    render();
    return;
  }

  // Handle /lab page actions
  if (route.page === "lab" && handleLabClick(target, lab, FONTS_BY_SLUG, render)) {
    return;
  }

  if (target.hasAttribute("data-toggle-mobile-filters")) {
    mobileFiltersOpen = !mobileFiltersOpen;
    render();
    return;
  }
  if (target.dataset.cat) {
    filters.categories = toggleMultiFilter(filters.categories, target.dataset.cat as FontCategory | "all");
    visibleLimit = PAGE_CHUNK;
    render();
    return;
  }
  if (target.dataset.src) {
    filters.sources = toggleMultiFilter(filters.sources, target.dataset.src as FontSource | "all");
    visibleLimit = PAGE_CHUNK;
    render();
    return;
  }
  if (target.dataset.region) {
    filters.regions = toggleMultiFilter(filters.regions, target.dataset.region as FontRegion | "all");
    visibleLimit = PAGE_CHUNK;
    render();
    return;
  }
  if (target.dataset.lic) {
    filters.licenses = toggleMultiFilter(filters.licenses, target.dataset.lic as LicenseFilterValue | "all");
    visibleLimit = PAGE_CHUNK;
    render();
    return;
  }
  if (target.hasAttribute("data-toggle-var")) {
    filters.variableOnly = !filters.variableOnly;
    visibleLimit = PAGE_CHUNK;
    render();
    return;
  }
  if (target.hasAttribute("data-toggle-live")) {
    filters.liveOnly = !filters.liveOnly;
    visibleLimit = PAGE_CHUNK;
    render();
    return;
  }
  if (target.dataset.samplePreset) {
    const p = SAMPLE_PRESETS.find((x) => x.id === target.dataset.samplePreset);
    if (p) {
      filters.sampleText = p.text;
      const sampleInput = document.getElementById("idx-sample") as HTMLInputElement | null;
      if (sampleInput) sampleInput.value = p.text;
      syncIndexSpecimensInPlace();
    }
    return;
  }
  if (target.dataset.view) {
    filters.viewMode = target.dataset.view === "list" ? "list" : "grid";
    render();
    return;
  }
  if (target.dataset.sort) {
    filters.sort = target.dataset.sort as "featured" | "az" | "axes";
    visibleLimit = PAGE_CHUNK;
    render();
    return;
  }
  if (target.hasAttribute("data-clear-filters")) {
    Object.assign(filters, createInitialFilters());
    visibleLimit = PAGE_CHUNK;
    render();
    return;
  }
  if (target.hasAttribute("data-load-more")) {
    visibleLimit += PAGE_CHUNK;
    renderCatalogCards();
    return;
  }
  if (target.dataset.toggleStar) {
    const slug = target.dataset.toggleStar;
    if (shortlist.has(slug)) {
      shortlist.delete(slug);
      showToast("Removed from shortlist");
    } else {
      shortlist.add(slug);
      showToast("Saved to shortlist");
    }
    saveShortlist(shortlist);
    render();
    return;
  }
  if (target.dataset.setHeading) {
    lab.headingSlug = target.dataset.setHeading;
    showToast(`Heading set to ${FONTS_BY_SLUG.get(lab.headingSlug)?.name || lab.headingSlug} — opening /lab`);
    navigateTo("/lab");
    return;
  }
  if (target.dataset.setBody) {
    lab.bodySlug = target.dataset.setBody;
    showToast(`Body set to ${FONTS_BY_SLUG.get(lab.bodySlug)?.name || lab.bodySlug} — opening /lab`);
    navigateTo("/lab");
    return;
  }
  if (target.dataset.cardElsh) {
    const slug = target.dataset.cardElsh;
    const val = Number(target.dataset.elshVal);
    const strip = appRoot.querySelector(`[data-elsh-strip="${slug}"]`);
    strip?.querySelectorAll(".elsh-pill").forEach((b) => b.classList.toggle("is-active", b === target));
    const spec = appRoot.querySelector<HTMLElement>(`[data-specimen-slug="${slug}"]`);
    if (spec) spec.style.fontVariationSettings = `"ELSH" ${val}`;
    return;
  }

  // ---- SINGLE FONT PAGE ACTIONS ----
  const font = route.slug ? FONTS_BY_SLUG.get(route.slug) : undefined;
  if (!font) return;
  const studio = getOrCreateStudio(font);

  if (target.hasAttribute("data-clear-local-font")) {
    studio.localFont = null;
    render();
    return;
  }
  if (target.hasAttribute("data-jump-install")) {
    studio.tabs.activeTab = "install";
    render();
    document.getElementById("install-section")?.scrollIntoView({ behavior: "smooth" });
    return;
  }
  if (target.dataset.detailPreset) {
    const key = target.dataset.detailPreset;
    const p = DETAIL_PRESETS[key];
    if (p) {
      studio.preset = key;
      studio.sampleText = p.text;
      render();
    }
    return;
  }
  if (target.dataset.stageSurface) {
    studio.surface = target.dataset.stageSurface as StudioState["surface"];
    render();
    return;
  }
  if (target.dataset.instApply) {
    const inst = getInstancePresets(font)[Number(target.dataset.instApply)];
    if (inst) {
      if (inst.axes) Object.assign(studio.axisValues, inst.axes);
      else {
        studio.staticWeight = inst.weight;
        studio.staticItalic = inst.italic;
      }
      render();
    }
    return;
  }
  if (target.hasAttribute("data-copy-live-css")) {
    const { fullCss } = buildLiveCssString(font, studio);
    void copyToClipboard(fullCss, "Live CSS copied");
    return;
  }
  if (target.hasAttribute("data-reset-studio")) {
    const prevLocal = studio.localFont;
    activeStudio = { slug: font.slug, state: { ...createStudioState(font), localFont: prevLocal } };
    render();
    return;
  }
  if (target.dataset.staticWeight) {
    studio.staticWeight = Number(target.dataset.staticWeight);
    render();
    return;
  }
  if (target.dataset.stCase) {
    studio.textCase = target.dataset.stCase as StudioState["textCase"];
    render();
    return;
  }
  if (target.dataset.stAlign) {
    studio.align = target.dataset.stAlign as StudioState["align"];
    render();
    return;
  }
  if (target.dataset.stSmooth) {
    studio.smooth = target.dataset.stSmooth as StudioState["smooth"];
    render();
    return;
  }
  if (target.dataset.otToggle) {
    const tag = target.dataset.otToggle;
    studio.openType[tag] = !studio.openType[tag];
    render();
    return;
  }
  if (target.dataset.detailTab) {
    studio.tabs.activeTab = target.dataset.detailTab as StudioState["tabs"]["activeTab"];
    render();
    return;
  }
  if (target.dataset.wfLoad) {
    const idx = Number(target.dataset.wfLoad);
    const elshAxis = font.axes.find((a) => a.tag === "ELSH");
    if (elshAxis?.stops?.[idx]) {
      studio.axisValues.ELSH = elshAxis.stops[idx].value;
    } else {
      const weights = font.weights.length ? font.weights : [400];
      if (idx < weights.length) {
        studio.staticWeight = weights[idx];
        studio.staticItalic = false;
        if (font.axes.some((a) => a.tag === "wght")) studio.axisValues.wght = weights[idx];
      } else {
        studio.staticWeight = 400;
        studio.staticItalic = true;
      }
    }
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }
  if (target.dataset.gset) {
    studio.tabs.glyphSet = target.dataset.gset;
    studio.tabs.activeGlyph = "";
    render();
    return;
  }
  if (target.dataset.glyph) {
    studio.tabs.activeGlyph = target.dataset.glyph;
    render();
    return;
  }
  if (target.dataset.dpairPartner) {
    studio.tabs.pairPartnerSlug = target.dataset.dpairPartner;
    render();
    return;
  }
  if (target.hasAttribute("data-dpair-swap")) {
    studio.tabs.pairSwapped = !studio.tabs.pairSwapped;
    render();
    return;
  }
  if (target.dataset.dpairCopy) {
    void copyToClipboard(target.dataset.dpairCopy, "Pairing CSS copied");
    return;
  }
  if (target.dataset.instTab) {
    studio.tabs.installTabId = target.dataset.instTab;
    render();
    return;
  }
  if (target.hasAttribute("data-copy-install")) {
    const code = document.getElementById("install-code-block")?.textContent || "";
    void copyToClipboard(code, "Install snippet copied");
  }
});

// ---- LOCAL FONT FILE PICKER (FOR EXTERNAL FONTS) ----
appRoot.addEventListener("change", async (event) => {
  const input = event.target as HTMLInputElement;
  if (!input.hasAttribute("data-local-font-input")) return;
  const file = input.files?.[0];
  const font = route.slug ? FONTS_BY_SLUG.get(route.slug) : undefined;
  if (!file || !font) return;
  try {
    const loaded = await loadLocalFontFile(file, font.slug);
    const studio = getOrCreateStudio(font);
    studio.localFont = loaded;
    for (const ax of loaded.axes) studio.axisValues[ax.tag] = ax.def;
    showToast(`Loaded ${loaded.fileName}${loaded.axes.length ? ` (${loaded.axes.length} variable axes detected)` : ""}`);
    render();
  } catch {
    showToast("Could not parse font file — try a .woff2, .ttf, or .otf");
  }
});

// ---- LIVE SLIDERS & TEXT INPUTS ----
appRoot.addEventListener("input", (event) => {
  const el = event.target as HTMLElement;

  if (route.page === "lab" && handleLabInput(el, appRoot, lab, render)) {
    return;
  }
  if (el.id === "idx-search") {
    filters.query = (el as HTMLInputElement).value;
    visibleLimit = PAGE_CHUNK;
    renderCatalogCards();
    return;
  }
  if (el.id === "idx-sample") {
    filters.sampleText = (el as HTMLInputElement).value || "Type anything…";
    syncIndexSpecimensInPlace();
    return;
  }
  if (el.id === "idx-size") {
    filters.size = Number((el as HTMLInputElement).value);
    const out = document.getElementById("idx-size-val");
    if (out) out.textContent = `${filters.size}px`;
    syncIndexSpecimensInPlace();
    return;
  }
  if (el.id === "idx-weight") {
    filters.weight = Number((el as HTMLInputElement).value);
    const out = document.getElementById("idx-weight-val");
    if (out) out.textContent = String(filters.weight);
    syncIndexSpecimensInPlace();
    return;
  }
  if (el.id === "idx-track") {
    filters.tracking = Number((el as HTMLInputElement).value) / 100;
    const out = document.getElementById("idx-track-val");
    if (out) out.textContent = `${filters.tracking >= 0 ? "+" : ""}${filters.tracking.toFixed(2)}em`;
    syncIndexSpecimensInPlace();
    return;
  }

  const font = route.slug ? FONTS_BY_SLUG.get(route.slug) : undefined;
  if (!font) return;
  const studio = getOrCreateStudio(font);

  if (el.id === "detail-specimen") {
    studio.sampleText = el.textContent || "";
    return;
  }
  if (el.dataset.axisInput) {
    const tag = el.dataset.axisInput;
    const v = Number((el as HTMLInputElement).value);
    studio.axisValues[tag] = v;
    const ax = getEffectiveAxes(font, studio).find((a) => a.tag === tag);
    const stopMatch = ax?.stops?.find((s) => Math.abs(s.value - v) <= 2);
    const out = document.getElementById(`axis-val-${tag}`);
    if (out) out.textContent = stopMatch ? `${stopMatch.label} (${v})` : `${v}${ax?.unit || ""}`;
    syncDetailStageInPlace(font, studio);
    return;
  }
  if (el.hasAttribute("data-st-size")) {
    studio.size = Number((el as HTMLInputElement).value);
    const out = document.getElementById("st-size-val");
    if (out) out.textContent = `${studio.size}px`;
    syncDetailStageInPlace(font, studio);
    return;
  }
  if (el.hasAttribute("data-st-lh")) {
    studio.lineHeight = Number((el as HTMLInputElement).value) / 100;
    const out = document.getElementById("st-lh-val");
    if (out) out.textContent = studio.lineHeight.toFixed(2);
    syncDetailStageInPlace(font, studio);
    return;
  }
  if (el.hasAttribute("data-st-track")) {
    studio.tracking = Number((el as HTMLInputElement).value) / 100;
    const out = document.getElementById("st-track-val");
    if (out) out.textContent = `${studio.tracking >= 0 ? "+" : ""}${studio.tracking.toFixed(2)}em`;
    syncDetailStageInPlace(font, studio);
    return;
  }
  if (el.hasAttribute("data-st-word")) {
    studio.wordSpacing = Number((el as HTMLInputElement).value) / 100;
    const out = document.getElementById("st-word-val");
    if (out) out.textContent = `${studio.wordSpacing >= 0 ? "+" : ""}${studio.wordSpacing.toFixed(2)}em`;
    syncDetailStageInPlace(font, studio);
    return;
  }
  if (el.hasAttribute("data-st-stroke")) {
    studio.stroke = Number((el as HTMLInputElement).value);
    const out = document.getElementById("st-stroke-val");
    if (out) out.textContent = `${(studio.stroke / 10).toFixed(1)}px`;
    syncDetailStageInPlace(font, studio);
    return;
  }
  if (el.hasAttribute("data-static-italic")) {
    studio.staticItalic = (el as HTMLInputElement).checked;
    syncDetailStageInPlace(font, studio);
  }
});

// Hover glyph loupe update without full rerender
appRoot.addEventListener("mouseover", (event) => {
  const cell = (event.target as HTMLElement).closest<HTMLElement>("[data-glyph]");
  if (!cell || !cell.dataset.glyph) return;
  const ch = cell.dataset.glyph;
  const cp = ch.codePointAt(0) ?? 65;
  const hex = cp.toString(16).toUpperCase().padStart(4, "0");
  const charEl = document.getElementById("loupe-char");
  const uniEl = document.getElementById("loupe-unicode");
  const entEl = document.getElementById("loupe-entity");
  const cssEl = document.getElementById("loupe-css");
  if (charEl) charEl.textContent = ch;
  if (uniEl) uniEl.textContent = `U+${hex}`;
  if (entEl) entEl.textContent = `&#${cp};`;
  if (cssEl) cssEl.textContent = `\\${hex}`;
});

window.addEventListener("popstate", () => {
  route = parseRoute(window.location.pathname);
  render();
});

window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
  if (themePref === "system") applyThemePref("system");
});

window.addEventListener("keydown", (event) => {
  if (event.key === "/" && route.page === "index") {
    const active = document.activeElement;
    if (active && (active.tagName === "INPUT" || active.tagName === "TEXTAREA" || (active as HTMLElement).isContentEditable)) {
      return;
    }
    event.preventDefault();
    document.getElementById("idx-search")?.focus();
  }
});

applyThemePref(themePref);
render();
