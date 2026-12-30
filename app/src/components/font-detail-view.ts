import type { FontAxis, FontEntry } from "../types";
import { esc } from "../lib/dom";
import { ensureFontLoaded, getSpecimenFontFamily, isLiveFont } from "../lib/font-loader";
import { renderLicenseTag } from "../lib/licenses";
import type { LocalLoadedFont } from "../lib/local-font";
import {
  GLYPH_SETS,
  renderDetailPairingPanel,
  renderGlyphsPanel,
  renderInstallPanel,
  renderWaterfallPanel,
  type DetailTabState,
} from "./font-detail-tabs";
import { buildInstallTabs } from "../lib/install-guides";

export interface StudioState {
  sampleText: string;
  preset: string;
  surface: "canvas" | "invert" | "accent";
  axisValues: Record<string, number>;
  staticWeight: number;
  staticItalic: boolean;
  size: number;
  lineHeight: number;
  tracking: number;
  wordSpacing: number;
  stroke: number;
  textCase: "none" | "uppercase" | "lowercase" | "capitalize";
  align: "left" | "center" | "right";
  smooth: "antialiased" | "auto";
  openType: Record<string, boolean>;
  localFont: LocalLoadedFont | null;
  tabs: DetailTabState;
}

export const DETAIL_PRESETS: Record<string, { label: string; text: string }> = {
  editorial: { label: "Editorial", text: "Designing interfaces from Nairobi to Cape Town — 0123456789" },
  headline: { label: "Headline", text: "EVERY AXIS IN MOTION" },
  paragraph: {
    label: "Paragraph",
    text: "Good typography disappears when you read and rewards you when you look closely. Test weight, width, optical size, grade thickness, tracking, and line rhythm directly on real copy before choosing a family for production.",
  },
  alphabet: { label: "A–Z / 0–9", text: "ABCDEFGHIJKLMNOPQRSTUVWXYZ\nabcdefghijklmnopqrstuvwxyz\n0123456789 !?&@#$%€£¥" },
  code: { label: "Symbols", text: "const fvar = { wght: 620, ELSH: 40, GRAD: 25 }; // !== => ->" },
};

const OT_LABELS: Record<string, string> = {
  liga: "Ligatures",
  kern: "Kerning",
  calt: "Contextual",
  tnum: "Tabular Figs",
  onum: "Oldstyle Figs",
  zero: "Slashed Zero",
  ss01: "Stylistic 01",
  ss03: "Stylistic 03",
  smcp: "Small Caps",
  case: "Case Forms",
  frac: "Fractions",
  salt: "Alternates",
};

export function createStudioState(font: FontEntry): StudioState {
  const axisValues: Record<string, number> = {};
  for (const ax of font.axes) {
    axisValues[ax.tag] = ax.def;
  }
  const openType: Record<string, boolean> = {};
  const features = font.openType.length ? font.openType : ["liga", "kern", "tnum", "zero", "ss01"];
  for (const tag of features) {
    openType[tag] = tag === "liga" || tag === "kern";
  }
  const defaultWeight = font.weights.includes(400) ? 400 : (font.weights[0] || 400);
  const firstInstall = buildInstallTabs(font)[0]?.id || "foundry";

  return {
    sampleText: DETAIL_PRESETS.editorial.text,
    preset: "editorial",
    surface: "canvas",
    axisValues,
    staticWeight: defaultWeight,
    staticItalic: false,
    size: 54,
    lineHeight: 1.14,
    tracking: font.category === "pixel" ? 0.02 : -0.02,
    wordSpacing: 0,
    stroke: 0,
    textCase: "none",
    align: "left",
    smooth: "antialiased",
    openType,
    localFont: null,
    tabs: {
      activeTab: "waterfall",
      glyphSet: "upper",
      activeGlyph: GLYPH_SETS.upper.chars[0],
      pairPartnerSlug: font.slug === "newsreader" ? "geist" : "newsreader",
      pairSwapped: false,
      installTabId: firstInstall,
    },
  };
}

export function getEffectiveAxes(font: FontEntry, studio: StudioState): FontAxis[] {
  if (studio.localFont?.axes?.length) return studio.localFont.axes;
  return font.axes;
}

export function buildLiveCssString(font: FontEntry, studio: StudioState): {
  fvarCss: string;
  otCss: string;
  fullCss: string;
  activeWeight: number;
} {
  const axes = getEffectiveAxes(font, studio);
  const fvarCss = axes.length
    ? axes.map((ax) => `"${ax.tag}" ${studio.axisValues[ax.tag] ?? ax.def}`).join(", ")
    : "";
  const activeOT = Object.entries(studio.openType)
    .filter(([, on]) => on)
    .map(([tag]) => `"${tag}" 1`);
  const otCss = Object.entries(studio.openType)
    .map(([tag, on]) => `"${tag}" ${on ? 1 : 0}`)
    .join(", ");

  const activeWeight = axes.some((a) => a.tag === "wght")
    ? Math.round(studio.axisValues.wght ?? 400)
    : studio.staticWeight;

  const lines = [
    `font-family: "${font.cssFamily}", ${font.category === "serif" ? "serif" : font.category === "mono" || font.category === "pixel" ? "monospace" : "sans-serif"};`,
    `font-size: ${studio.size}px;`,
    `line-height: ${studio.lineHeight.toFixed(2)};`,
    `letter-spacing: ${studio.tracking.toFixed(2)}em;`,
  ];
  if (studio.wordSpacing !== 0) lines.push(`word-spacing: ${studio.wordSpacing.toFixed(2)}em;`);
  if (fvarCss) {
    lines.push(`font-variation-settings: ${fvarCss};`);
  } else {
    lines.push(`font-weight: ${studio.staticWeight};`);
    if (studio.staticItalic) lines.push(`font-style: italic;`);
  }
  if (studio.stroke > 0) lines.push(`-webkit-text-stroke-width: ${(studio.stroke / 10).toFixed(1)}px;`);
  if (activeOT.length) lines.push(`font-feature-settings: ${activeOT.join(", ")};`);

  return { fvarCss, otCss, fullCss: lines.join(" "), activeWeight };
}

function getInstancePresets(font: FontEntry): { label: string; weight: number; italic: boolean; axes?: Record<string, number> }[] {
  const elsh = font.axes.find((a) => a.tag === "ELSH");
  if (elsh?.stops?.length) {
    return elsh.stops.map((s) => ({ label: s.label, weight: 400, italic: false, axes: { ELSH: s.value } }));
  }
  if (font.variable && font.axes.length > 0) {
    const wAx = font.axes.find((a) => a.tag === "wght");
    const baseWeights = wAx ? [wAx.min, Math.min(wAx.max, 400), Math.min(wAx.max, 600), wAx.max] : [400];
    const uniq = Array.from(new Set(baseWeights)).sort((a, b) => a - b);
    const out: { label: string; weight: number; italic: boolean; axes?: Record<string, number> }[] = uniq.map((w) => ({
      label: w <= 250 ? `Light ${w}` : w <= 450 ? `Regular ${w}` : w <= 650 ? `SemiBold ${w}` : `Heavy ${w}`,
      weight: w,
      italic: false,
      axes: { wght: w },
    }));
    const wdth = font.axes.find((a) => a.tag === "wdth");
    if (wdth) {
      out.push({ label: `Condensed ${wdth.min}%`, weight: 700, italic: false, axes: { wght: 700, wdth: wdth.min } });
    }
    const grad = font.axes.find((a) => a.tag === "GRAD");
    if (grad) {
      out.push({ label: `Thick Grade +${grad.max}`, weight: 500, italic: false, axes: { wght: 500, GRAD: grad.max } });
    }
    return out;
  }
  return (font.weights.length ? font.weights : [400]).map((w) => ({
    label: `Weight ${w}`,
    weight: w,
    italic: false,
  }));
}

export function renderFontDetailView(
  font: FontEntry,
  studio: StudioState,
  shortlisted: boolean,
  totalFonts: number,
  fontsBySlug: Map<string, FontEntry>
): string {
  ensureFontLoaded(font);
  const live = isLiveFont(font) || Boolean(studio.localFont);
  const fam = studio.localFont
    ? `"${studio.localFont.familyName}", ${getSpecimenFontFamily(font)}`
    : getSpecimenFontFamily(font);
  const axes = getEffectiveAxes(font, studio);
  const { fvarCss, otCss, fullCss, activeWeight } = buildLiveCssString(font, studio);
  const instances = getInstancePresets(font);
  const slnt = studio.axisValues.slnt ?? 0;
  const wdth = studio.axisValues.wdth ?? 100;
  const strokePx = (studio.stroke / 10).toFixed(1);

  const stageInlineStyle = [
    `font-family: ${fam}`,
    `font-size: ${studio.size}px`,
    `line-height: ${studio.lineHeight}`,
    `letter-spacing: ${studio.tracking}em`,
    `word-spacing: ${studio.wordSpacing}em`,
    `font-weight: ${activeWeight}`,
    `font-stretch: ${wdth}%`,
    `font-style: ${slnt !== 0 ? `oblique ${Math.abs(slnt)}deg` : studio.staticItalic ? "italic" : "normal"}`,
    `text-transform: ${studio.textCase}`,
    `text-align: ${studio.align}`,
    `-webkit-text-stroke-width: ${studio.stroke > 0 ? `${strokePx}px` : "0px"}`,
    `-webkit-font-smoothing: ${studio.smooth}`,
    fvarCss ? `font-variation-settings: ${fvarCss}` : "",
    otCss ? `font-feature-settings: ${otCss}` : "",
  ]
    .filter(Boolean)
    .join("; ");

  const activeTabHtml =
    studio.tabs.activeTab === "waterfall"
      ? renderWaterfallPanel(font, studio.sampleText)
      : studio.tabs.activeTab === "glyphs"
        ? renderGlyphsPanel(font, studio.tabs, activeWeight, fvarCss)
        : studio.tabs.activeTab === "pairing"
          ? renderDetailPairingPanel(font, studio.tabs, fontsBySlug, activeWeight, studio.tracking, fvarCss)
          : renderInstallPanel(font, studio.tabs.installTabId);

  return `
    <div class="detail-page">
      <div class="detail-topbar">
        <nav class="breadcrumb mono-label" aria-label="Breadcrumb">
          <a href="/" data-nav-home>← All ${totalFonts} Fonts</a>
          <span>/</span>
          <span>${esc(font.category)}</span>
          <span>/</span>
          <span class="crumb-current">${esc(font.name)}</span>
        </nav>
        <div class="detail-top-actions">
          <button type="button" class="btn btn-sm ${shortlisted ? "is-active" : ""}" data-toggle-star="${esc(font.slug)}">
            ${shortlisted ? "★ Saved in Shortlist" : "☆ Save to Shortlist"}
          </button>
          <button type="button" class="btn btn-sm btn-primary" data-jump-install>
            Install &amp; Sources ↓
          </button>
        </div>
      </div>

      <section class="detail-header">
        <div class="detail-header-main">
          <div class="badge-row">
            ${renderLicenseTag(font, { jumpToRights: true })}
            <span class="badge">${esc(font.region)} · ${esc(font.country)}</span>
            ${font.sources.map((s) => `<span class="badge">${esc(s)}</span>`).join("")}
            ${font.variable || axes.length > 0 ? `<span class="badge badge-axis">Variable · ${axes.length || 1} Axis${axes.length > 1 ? "es" : ""}</span>` : `<span class="badge">Static</span>`}
            ${font.provider === "self-hosted" ? `<span class="badge badge-open">Self-Hosted WOFF2</span>` : ""}
          </div>
          <h1 class="detail-title" style="${live ? `font-family: ${esc(fam)};` : ""}">${esc(font.name)}</h1>
          <p class="detail-sub">
            By <strong>${esc(font.designer)}</strong>. ${esc(font.description || font.licenseNote)}
          </p>
        </div>

        <div class="detail-stats">
          <div>
            <span class="mono-label">LICENCE</span>
            <strong>${esc(font.licenseTag)}</strong>
          </div>
          <div>
            <span class="mono-label">AXES</span>
            <strong>${font.axes.length ? font.axes.map((a) => a.tag).join(", ") : `${font.weights.length} Static`}</strong>
          </div>
          <div>
            <span class="mono-label">DELIVERY</span>
            <strong>${font.provider === "self-hosted" ? "Self-Hosted" : font.provider === "google" ? "Google / OFL" : font.provider === "fontshare" ? "Fontshare" : font.provider === "fontsource" ? "Fontsource" : "Foundry Link"}</strong>
          </div>
        </div>
      </section>

      <section class="studio-grid" aria-label="Interactive Font Studio">
        <div class="stage-card">
          <div class="stage-toolbar">
            <div class="chip-row">
              ${Object.entries(DETAIL_PRESETS)
                .map(
                  ([id, p]) =>
                    `<button type="button" class="chip ${studio.preset === id ? "is-active" : ""}" data-detail-preset="${id}">${esc(p.label)}</button>`
                )
                .join("")}
            </div>
            <div class="chip-row">
              <span class="mono-label hide-xs">SURFACE</span>
              <button type="button" class="chip ${studio.surface === "canvas" ? "is-active" : ""}" data-stage-surface="canvas">Canvas</button>
              <button type="button" class="chip ${studio.surface === "invert" ? "is-active" : ""}" data-stage-surface="invert">Invert</button>
              <button type="button" class="chip ${studio.surface === "accent" ? "is-active" : ""}" data-stage-surface="accent">Accent</button>
            </div>
          </div>

          <div class="instance-strip">
            <span class="mono-label">${font.axes.some((a) => a.tag === "ELSH") ? "SHAPES" : "INSTANCES"}</span>
            <div class="chip-row">
              ${instances
                .map(
                  (inst, i) =>
                    `<button type="button" class="chip" data-inst-apply="${i}">${esc(inst.label)}</button>`
                )
                .join("")}
            </div>
          </div>

          <div class="stage-surface stage-surface-${studio.surface}">
            ${
              !live
                ? `<div class="external-stage-panel">
                     <div class="mono-label accent-text">EXTERNAL FOUNDRY TYPEFACE · NOT STREAMED OVER PUBLIC CDN</div>
                     <h2 class="external-stage-title">${esc(font.name)}</h2>
                     <p class="muted-note">
                       This typeface is hosted on <strong>${esc(font.designer)}</strong>'s site and cannot be streamed publicly without redistributing its files. Open the foundry page to view or download it, or load your own local <code>.woff2</code> / <code>.ttf</code> / <code>.otf</code> copy below to test live in the Property Studio (stays 100% in your browser).
                     </p>
                     <div class="external-stage-actions">
                       <a href="${esc(font.foundryUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-sm btn-primary">Open Foundry Specimen ↗</a>
                       ${font.awwwardsUrl ? `<a href="${esc(font.awwwardsUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-sm">Awwwards Showcase ↗</a>` : ""}
                       <label class="btn btn-sm local-upload-btn">
                         Test Local Font File (.woff2 / .ttf / .otf)
                         <input type="file" accept=".woff2,.woff,.ttf,.otf" data-local-font-input hidden />
                       </label>
                     </div>
                   </div>`
                : `
                  ${
                    studio.localFont
                      ? `<div class="external-stage-banner">
                           <span>Testing local file: <strong>${esc(studio.localFont.fileName)}</strong> (in-browser only, never uploaded)</span>
                           <button type="button" class="btn btn-xs" data-clear-local-font>Clear Local File</button>
                         </div>`
                      : ""
                  }
                  <div
                    id="detail-specimen"
                    class="detail-specimen"
                    contenteditable="true"
                    spellcheck="false"
                    aria-label="Editable live font specimen"
                    style="${esc(stageInlineStyle)}"
                  >${esc(studio.sampleText)}</div>`
            }
          </div>

          <div class="live-css-bar">
            <code id="detail-live-css" class="mono">${esc(fullCss)}</code>
            <button type="button" class="btn btn-xs" data-copy-live-css>Copy CSS</button>
          </div>
        </div>

        <aside class="property-studio" aria-label="Font Property Controls">
          <div class="studio-head">
            <div>
              <h2 class="mono-label">PROPERTY STUDIO</h2>
              <span class="muted-xs">Live variable axes &amp; layout metrics</span>
            </div>
            <button type="button" class="btn btn-xs" data-reset-studio>Reset</button>
          </div>

          <div class="studio-section">
            <div class="section-meta">
              <span class="mono-label">${axes.length ? "VARIABLE AXES (FVAR)" : "FONT WEIGHTS (STATIC)"}</span>
              <span class="badge">${axes.length ? `${axes.length} active` : "Static"}</span>
            </div>

            ${
              axes.length
                ? `<div class="axes-list">
                    ${axes
                      .map((ax) => {
                        const v = studio.axisValues[ax.tag] ?? ax.def;
                        const stopMatch = ax.stops?.find((s) => Math.abs(s.value - v) <= 2);
                        const labelVal = stopMatch ? `${stopMatch.label} (${v})` : `${v}${ax.unit || ""}`;
                        return `
                          <div class="slider-field">
                            <div class="slider-meta">
                              <label for="axis-${esc(ax.tag)}" class="axis-label">
                                <span class="axis-tag">${esc(ax.tag)}</span>
                                <span>${esc(ax.name)}</span>
                              </label>
                              <span id="axis-val-${esc(ax.tag)}" class="mono tabular">${esc(labelVal)}</span>
                            </div>
                            <input
                              id="axis-${esc(ax.tag)}"
                              type="range"
                              min="${ax.min}"
                              max="${ax.max}"
                              step="${ax.step}"
                              value="${v}"
                              data-axis-input="${esc(ax.tag)}"
                              class="studio-slider"
                            />
                            <div class="axis-bounds mono">
                              <span>${ax.stops ? esc(ax.stops[0].label) : `${ax.min}${ax.unit || ""}`}</span>
                              <span>${ax.stops ? esc(ax.stops[ax.stops.length - 1].label) : `${ax.max}${ax.unit || ""}`}</span>
                            </div>
                          </div>`;
                      })
                      .join("")}
                   </div>`
                : `<div class="static-weights">
                    <div class="weight-grid">
                      ${(font.weights.length ? font.weights : [400])
                        .map(
                          (w) =>
                            `<button type="button" class="chip ${studio.staticWeight === w ? "is-active" : ""}" data-static-weight="${w}">${w}</button>`
                        )
                        .join("")}
                    </div>
                    ${
                      font.hasItalic
                        ? `<label class="toggle-row">
                             <span>Italic Style</span>
                             <input type="checkbox" ${studio.staticItalic ? "checked" : ""} data-static-italic />
                           </label>`
                        : ""
                    }
                   </div>`
            }
          </div>

          <div class="studio-section">
            <div class="section-meta">
              <span class="mono-label">TYPOGRAPHY &amp; THICKNESS</span>
              <span class="muted-xs">All fonts</span>
            </div>

            <div class="slider-field">
              <div class="slider-meta"><label for="st-size">Size</label><span id="st-size-val" class="mono tabular">${studio.size}px</span></div>
              <input id="st-size" type="range" min="14" max="132" value="${studio.size}" data-st-size class="studio-slider" />
            </div>

            <div class="slider-field">
              <div class="slider-meta"><label for="st-lh">Line Height</label><span id="st-lh-val" class="mono tabular">${studio.lineHeight.toFixed(2)}</span></div>
              <input id="st-lh" type="range" min="85" max="220" value="${Math.round(studio.lineHeight * 100)}" data-st-lh class="studio-slider" />
            </div>

            <div class="slider-field">
              <div class="slider-meta"><label for="st-track">Tracking</label><span id="st-track-val" class="mono tabular">${studio.tracking >= 0 ? "+" : ""}${studio.tracking.toFixed(2)}em</span></div>
              <input id="st-track" type="range" min="-8" max="24" value="${Math.round(studio.tracking * 100)}" data-st-track class="studio-slider" />
            </div>

            <div class="slider-field">
              <div class="slider-meta"><label for="st-word">Word Spacing</label><span id="st-word-val" class="mono tabular">${studio.wordSpacing >= 0 ? "+" : ""}${studio.wordSpacing.toFixed(2)}em</span></div>
              <input id="st-word" type="range" min="-10" max="35" value="${Math.round(studio.wordSpacing * 100)}" data-st-word class="studio-slider" />
            </div>

            <div class="slider-field">
              <div class="slider-meta"><label for="st-stroke">Stroke Thickness</label><span id="st-stroke-val" class="mono tabular">${strokePx}px</span></div>
              <input id="st-stroke" type="range" min="0" max="30" value="${studio.stroke}" data-st-stroke class="studio-slider" />
            </div>

            <div class="dual-seg">
              <div>
                <span class="mono-label">CASE</span>
                <div class="segmented">
                  ${(["none", "uppercase", "lowercase", "capitalize"] as const)
                    .map((c, i) => `<button type="button" class="seg-btn ${studio.textCase === c ? "is-active" : ""}" data-st-case="${c}">${["Aa", "AA", "aa", "Ab"][i]}</button>`)
                    .join("")}
                </div>
              </div>
              <div>
                <span class="mono-label">ALIGN</span>
                <div class="segmented">
                  ${(["left", "center", "right"] as const)
                    .map((a, i) => `<button type="button" class="seg-btn ${studio.align === a ? "is-active" : ""}" data-st-align="${a}">${["L", "C", "R"][i]}</button>`)
                    .join("")}
                </div>
              </div>
            </div>

            <div class="toggle-row">
              <span class="muted-xs">Font Smoothing</span>
              <div class="segmented">
                <button type="button" class="seg-btn ${studio.smooth === "antialiased" ? "is-active" : ""}" data-st-smooth="antialiased">Crisp</button>
                <button type="button" class="seg-btn ${studio.smooth === "auto" ? "is-active" : ""}" data-st-smooth="auto">Subpixel</button>
              </div>
            </div>
          </div>

          <div class="studio-section">
            <div class="section-meta">
              <span class="mono-label">OPENTYPE FEATURES</span>
              <span class="muted-xs">${Object.values(studio.openType).filter(Boolean).length} on</span>
            </div>
            <div class="chip-row">
              ${Object.entries(studio.openType)
                .map(
                  ([tag, on]) =>
                    `<button type="button" class="chip ${on ? "is-active" : ""}" data-ot-toggle="${esc(tag)}">
                      <span class="mono">${esc(tag)}</span> ${esc(OT_LABELS[tag] || tag)}
                    </button>`
                )
                .join("")}
            </div>
          </div>
        </aside>
      </section>

      <section class="detail-tabs-section">
        <div class="detail-tablist" role="tablist">
          ${(
            [
              ["waterfall", "Styles & Waterfall"],
              ["glyphs", "Glyphs & Anatomy"],
              ["pairing", "Pairing Lab"],
              ["install", "Install & Sources"],
            ] as const
          )
            .map(
              ([id, label]) =>
                `<button type="button" role="tab" aria-selected="${studio.tabs.activeTab === id}" class="tab-btn ${studio.tabs.activeTab === id ? "is-active" : ""}" data-detail-tab="${id}">${label}</button>`
            )
            .join("")}
        </div>
        <div id="detail-tab-panel" class="detail-tab-panel">
          ${activeTabHtml}
        </div>
      </section>
    </div>
  `;
}

export { getInstancePresets };
