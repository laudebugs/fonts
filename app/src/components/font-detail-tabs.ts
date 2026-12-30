import type { FontEntry } from "../types";
import { esc } from "../lib/dom";
import { ensureFontLoaded, getSpecimenFontFamily, isLiveFont } from "../lib/font-loader";
import { buildInstallTabs, getLicenceRights } from "../lib/install-guides";

export const GLYPH_SETS: Record<string, { label: string; chars: string[] }> = {
  upper: { label: "A–Z", chars: "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("") },
  lower: { label: "a–z", chars: "abcdefghijklmnopqrstuvwxyz".split("") },
  nums: { label: "0–9 & Math", chars: "0123456789+-×÷=≠≈<>%‰$€£¥¢&@#§".split("") },
  diacritics: { label: "Diacritics", chars: "ÁÀÂÄÃÅÇÉÈÊËÍÌÎÏÑÓÒÔÖÕØÚÙÛÜÝÆŒß".split("") },
};

export interface DetailTabState {
  activeTab: "waterfall" | "glyphs" | "pairing" | "install";
  glyphSet: string;
  activeGlyph: string;
  pairPartnerSlug: string;
  pairSwapped: boolean;
  installTabId: string;
}

export function renderWaterfallPanel(
  font: FontEntry,
  sampleText: string
): string {
  const fam = getSpecimenFontFamily(font);
  const live = isLiveFont(font);
  const rows: { label: string; weight: number; italic: boolean; axisPatch?: Record<string, number>; size: number }[] = [];

  const elshAxis = font.axes.find((a) => a.tag === "ELSH");
  if (elshAxis?.stops?.length) {
    elshAxis.stops.forEach((st, idx) => {
      rows.push({
        label: `${st.label} (ELSH ${st.value})`,
        weight: 400,
        italic: false,
        axisPatch: { ELSH: st.value },
        size: Math.max(24, 42 - idx * 3),
      });
    });
  } else {
    const weights = font.weights.length ? font.weights : [400];
    weights.forEach((w, idx) => {
      rows.push({
        label: `Weight ${w}`,
        weight: w,
        italic: false,
        axisPatch: font.variable ? { wght: w } : undefined,
        size: Math.max(18, 40 - idx * 2),
      });
    });
    if (font.hasItalic) {
      rows.push({
        label: "Regular Italic",
        weight: 400,
        italic: true,
        axisPatch: font.variable ? { wght: 400 } : undefined,
        size: 32,
      });
    }
  }

  return `
    <div class="subpanel-head">
      <p class="muted-note">
        ${live ? "Every style reflects your live specimen text. Click Load in Studio on any row to apply its exact coordinates." : "External foundry font — preview shown in fallback typography. Use the Install & Sources tab to download from the foundry."}
      </p>
    </div>
    <div class="waterfall-list">
      ${rows
        .map((r, i) => {
          const fvar = r.axisPatch
            ? Object.entries(r.axisPatch)
                .map(([k, v]) => `"${k}" ${v}`)
                .join(", ")
            : "";
          return `
            <div class="waterfall-row">
              <div class="waterfall-meta">
                <span class="mono-label">${esc(r.label)} · ${r.size}px</span>
                <button type="button" class="btn btn-xs" data-wf-load="${i}">Load in Studio ↑</button>
              </div>
              <div
                class="waterfall-sample"
                style="font-family: ${esc(fam)}; font-weight: ${r.weight}; font-style: ${r.italic ? "italic" : "normal"}; font-size: ${r.size}px; ${fvar ? `font-variation-settings: ${esc(fvar)};` : ""}"
              >${esc(sampleText)}</div>
            </div>
          `;
        })
        .join("")}
    </div>
  `;
}

export function renderGlyphsPanel(
  font: FontEntry,
  tabState: DetailTabState,
  activeWeight: number,
  fvarCss: string
): string {
  const fam = getSpecimenFontFamily(font);
  const currentSet = GLYPH_SETS[tabState.glyphSet] || GLYPH_SETS.upper;
  const ch = tabState.activeGlyph || currentSet.chars[0];
  const cp = ch.codePointAt(0) ?? 65;
  const hex = cp.toString(16).toUpperCase().padStart(4, "0");

  return `
    <div class="glyphs-layout">
      <div class="glyphs-main">
        <div class="chip-row">
          ${Object.entries(GLYPH_SETS)
            .map(
              ([id, s]) =>
                `<button type="button" class="chip ${tabState.glyphSet === id ? "is-active" : ""}" data-gset="${id}">${esc(s.label)}</button>`
            )
            .join("")}
        </div>
        <div class="glyph-grid">
          ${currentSet.chars
            .map(
              (c) => `
                <button
                  type="button"
                  class="glyph-cell ${c === ch ? "is-active" : ""}"
                  data-glyph="${esc(c)}"
                  style="font-family: ${esc(fam)}; font-weight: ${activeWeight}; ${fvarCss ? `font-variation-settings: ${esc(fvarCss)};` : ""}"
                >${esc(c)}</button>`
            )
            .join("")}
        </div>
      </div>

      <div class="glyph-loupe">
        <div class="loupe-head">
          <span class="mono-label">GLYPH ANATOMY LOUPE</span>
          <span id="loupe-unicode" class="mono tabular">U+${hex}</span>
        </div>
        <div class="loupe-stage">
          <div class="metric-line" style="top: 20%"><span>Cap</span></div>
          <div class="metric-line" style="top: 39%"><span>x-h</span></div>
          <div class="metric-line is-base" style="top: 74%"><span>Base</span></div>
          <div class="metric-line" style="top: 88%"><span>Desc</span></div>
          <span
            id="loupe-char"
            class="loupe-char"
            style="font-family: ${esc(fam)}; font-weight: ${activeWeight}; ${fvarCss ? `font-variation-settings: ${esc(fvarCss)};` : ""}"
          >${esc(ch)}</span>
        </div>
        <div class="loupe-stats">
          <div>
            <span class="mono-label">HTML ENTITY</span>
            <code id="loupe-entity" class="mono">&amp;#${cp};</code>
          </div>
          <div>
            <span class="mono-label">CSS ESCAPE</span>
            <code id="loupe-css" class="mono">\\${hex}</code>
          </div>
        </div>
      </div>
    </div>
  `;
}

export function renderDetailPairingPanel(
  font: FontEntry,
  tabState: DetailTabState,
  fontsBySlug: Map<string, FontEntry>,
  activeWeight: number,
  tracking: number,
  fvarCss: string
): string {
  const partnerSlugs = ["geist", "newsreader", "geist-mono", "inter", "fraunces", "satoshi"].filter(
    (s) => s !== font.slug && fontsBySlug.has(s)
  );
  const partner = fontsBySlug.get(tabState.pairPartnerSlug) || fontsBySlug.get(partnerSlugs[0]);
  if (partner) ensureFontLoaded(partner);

  const fontFam = getSpecimenFontFamily(font);
  const partnerFam = partner ? getSpecimenFontFamily(partner) : 'Georgia, serif';
  const partnerName = partner?.name || "Newsreader";

  const headingStyle = !tabState.pairSwapped
    ? `font-family: ${fontFam}; font-weight: ${activeWeight}; letter-spacing: ${tracking}em; ${fvarCss ? `font-variation-settings: ${fvarCss};` : ""}`
    : `font-family: ${partnerFam}; font-weight: 700; letter-spacing: -0.02em;`;
  const bodyStyle = !tabState.pairSwapped
    ? `font-family: ${partnerFam}; font-weight: 400;`
    : `font-family: ${fontFam}; font-weight: ${activeWeight}; ${fvarCss ? `font-variation-settings: ${fvarCss};` : ""}`;

  const cssSnippet = !tabState.pairSwapped
    ? `--font-display: "${font.cssFamily}", sans-serif;\n${fvarCss ? `font-variation-settings: ${fvarCss};\n` : ""}--font-body: "${partner?.cssFamily || "Newsreader"}", serif;`
    : `--font-display: "${partner?.cssFamily || "Newsreader"}", serif;\n--font-body: "${font.cssFamily}", sans-serif;${fvarCss ? `\nfont-variation-settings: ${fvarCss};` : ""}`;

  return `
    <div class="detail-pair-controls">
      <div class="chip-row">
        <span class="mono-label row-tag">PAIR WITH</span>
        ${partnerSlugs
          .map((slug) => {
            const p = fontsBySlug.get(slug)!;
            return `<button type="button" class="chip ${partner?.slug === slug ? "is-active" : ""}" data-dpair-partner="${esc(slug)}">${esc(p.name)}</button>`;
          })
          .join("")}
      </div>
      <div class="chip-row">
        <button type="button" class="btn btn-xs" data-dpair-swap>⇅ Swap Heading / Body</button>
        <button type="button" class="btn btn-xs" data-dpair-copy="${esc(cssSnippet)}">Copy Pair CSS</button>
      </div>
    </div>

    <div class="detail-pair-card">
      <div class="detail-pair-sample">
        <div class="mono-label">
          ${!tabState.pairSwapped ? `HEADING: ${esc(font.name)} (LIVE STUDIO AXES) · BODY: ${esc(partnerName)}` : `HEADING: ${esc(partnerName)} · BODY: ${esc(font.name)} (LIVE STUDIO AXES)`}
        </div>
        <h3 contenteditable="true" spellcheck="false" class="dpair-heading" style="${esc(headingStyle)}">
          Variable axes turn one font file into an entire editorial system.
        </h3>
        <p contenteditable="true" spellcheck="false" class="dpair-body" style="${esc(bodyStyle)}">
          Adjust weight, width, grade, stroke thickness, and optical size in the Property Studio above — this pairing inherits your live studio settings immediately so you can judge contrast and rhythm against real reading copy.
        </p>
      </div>
      <pre class="code-box">${esc(cssSnippet)}</pre>
    </div>
  `;
}

export function renderInstallPanel(font: FontEntry, activeTabId: string): string {
  const tabs = buildInstallTabs(font);
  const current = tabs.find((t) => t.id === activeTabId) || tabs[0];
  const rights = getLicenceRights(font);

  return `
    <div class="install-layout" id="install-section">
      <div class="install-main">
        <div class="install-tabbar">
          <div class="chip-row">
            ${tabs
              .map(
                (t) => `
                <button type="button" class="chip ${t.id === current.id ? "is-active" : ""}" data-inst-tab="${esc(t.id)}">
                  ${esc(t.label)}${t.badge ? ` · ${esc(t.badge)}` : ""}
                </button>`
              )
              .join("")}
          </div>
          <button type="button" class="btn btn-xs" data-copy-install>Copy Snippet</button>
        </div>

        <div class="install-body">
          <p class="muted-note">${esc(current.summary)}</p>
          ${current.warning ? `<div class="licence-warn">${esc(current.warning)}</div>` : ""}
          <pre id="install-code-block" class="code-box">${esc(current.code)}</pre>

          ${
            current.links?.length
              ? `
            <div class="install-links">
              <span class="mono-label">DIRECT DOWNLOADS &amp; EXTERNAL SOURCES</span>
              <div class="chip-row">
                ${current.links
                  .map(
                    (l) =>
                      `<a href="${esc(l.href)}" ${l.href.startsWith("http") ? 'target="_blank" rel="noopener noreferrer"' : "download"} class="btn btn-xs">
                        ${esc(l.label)} ↗
                      </a>`
                  )
                  .join("")}
              </div>
            </div>`
              : ""
          }
        </div>
      </div>

      <div class="licence-card">
        <div class="licence-head">
          <span class="mono-label">LICENCE &amp; HOSTING RIGHTS</span>
          <span class="badge ${["OFL-1.1", "Apache-2.0", "MIT"].includes(font.license) ? "badge-open" : font.license === "ITF-FFL" ? "badge-itf" : "badge-verify"}">
            ${esc(font.license)}
          </span>
        </div>
        <p class="muted-note">${esc(font.licenseNote)}</p>
        <ul class="rights-list">
          ${rights
            .map(
              (r) => `
              <li>
                <span class="rights-icon ${r.ok ? "is-ok" : "is-warn"}">${r.ok ? "✓" : "!"}</span>
                <span>${esc(r.text)}</span>
              </li>`
            )
            .join("")}
        </ul>
      </div>
    </div>
  `;
}
