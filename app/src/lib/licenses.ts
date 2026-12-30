import type { FontEntry, FontLicense } from "../types";
import { esc } from "./dom";

export interface LicenseMeta {
  code: FontLicense;
  label: string;
  shortLabel: string;
  tone: "open" | "itf" | "personal" | "commercial" | "check";
  icon: string;
  tooltipSummary: string;
  allowed: string[];
  caveats: string[];
}

const SHIELD_OK = `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>`;
const ALERT_ICON = `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`;
const USER_ICON = `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M20 21a8 8 0 1 0-16 0"/></svg>`;
const TAG_ICON = `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M20.59 13.41 13.42 20.58a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>`;
const CHECK_ICON = `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`;

export const LICENSE_META: Record<FontLicense, LicenseMeta> = {
  "OFL-1.1": {
    code: "OFL-1.1",
    label: "SIL OFL 1.1",
    shortLabel: "SIL OFL 1.1",
    tone: "open",
    icon: SHIELD_OK,
    tooltipSummary: "Open-source font standard by SIL Global. Safe for websites, apps, print, and logos.",
    allowed: ["Commercial & personal use", "Self-host, subset & commit to public repos"],
    caveats: ["Cannot sell font files by themselves; keep OFL on modified derivatives"],
  },
  "Apache-2.0": {
    code: "Apache-2.0",
    label: "Apache 2.0",
    shortLabel: "Apache 2.0",
    tone: "open",
    icon: SHIELD_OK,
    tooltipSummary: "Permissive open-source software license with explicit patent grant.",
    allowed: ["Commercial use, self-hosting & subsetting", "Commit to public or private repos"],
    caveats: ["Keep original LICENSE and NOTICE attribution"],
  },
  MIT: {
    code: "MIT",
    label: "MIT License",
    shortLabel: "MIT",
    tone: "open",
    icon: SHIELD_OK,
    tooltipSummary: "Ultra-permissive open-source license allowing almost unrestricted use.",
    allowed: ["Commercial use, modification & self-hosting", "Public repo redistribution"],
    caveats: ["Include the copyright & permission notice"],
  },
  "CC0-1.0": {
    code: "CC0-1.0",
    label: "CC0 1.0 Public Domain",
    shortLabel: "CC0 Public Domain",
    tone: "open",
    icon: SHIELD_OK,
    tooltipSummary: "Dedicated to the public domain with all rights waived worldwide.",
    allowed: ["Unrestricted commercial, web, app & print use", "Modify, subset & redistribute freely"],
    caveats: ["No attribution required (crediting the creator is still good practice)"],
  },
  "ITF-FFL": {
    code: "ITF-FFL",
    label: "ITF Free Font License",
    shortLabel: "ITF Free",
    tone: "itf",
    icon: ALERT_ICON,
    tooltipSummary: "Free commercial & personal EULA from Indian Type Foundry (Fontshare).",
    allowed: ["Commercial sites, apps, logos & PDFs", "Load live via api.fontshare.com or private self-host"],
    caveats: ["No subsetting or format conversion", "Do NOT commit font files to a public repo"],
  },
  "Personal-Free": {
    code: "Personal-Free",
    label: "Free for Personal Use",
    shortLabel: "Personal / Demo",
    tone: "personal",
    icon: USER_ICON,
    tooltipSummary: "Foundry offers free personal, student, or trial weights — commercial projects need a paid license.",
    allowed: ["Personal mockups, portfolios & evaluation"],
    caveats: ["Commercial & client work requires purchasing a foundry license"],
  },
  Commercial: {
    code: "Commercial",
    label: "Commercial License",
    shortLabel: "Commercial",
    tone: "commercial",
    icon: TAG_ICON,
    tooltipSummary: "Paid or single-user commercial foundry license. Files are not redistributed publicly here.",
    allowed: ["Use per your purchased desktop or web seat from the foundry"],
    caveats: ["Do not redistribute font files publicly; buy directly from the foundry"],
  },
  "Check-License": {
    code: "Check-License",
    label: "Check License",
    shortLabel: "Check License",
    tone: "check",
    icon: CHECK_ICON,
    tooltipSummary: "Indie download listed as free — exact commercial & webfont terms live inside the foundry archive.",
    allowed: ["Download from the foundry page to inspect the included license file"],
    caveats: ["Some indie releases are personal-use or demo weights only"],
  },
};

export function getLicenseMeta(license: FontLicense): LicenseMeta {
  return LICENSE_META[license] || LICENSE_META["Check-License"];
}

export function isOpenLicense(license: FontLicense): boolean {
  return (
    license === "OFL-1.1" ||
    license === "Apache-2.0" ||
    license === "MIT" ||
    license === "CC0-1.0"
  );
}

export function renderLicenseTooltipMarkup(license: FontLicense, note?: string): string {
  const meta = getLicenseMeta(license);
  return `
    <span class="lic-tooltip" role="tooltip">
      <strong class="lic-tt-title">${esc(meta.label)}</strong>
      <span class="lic-tt-summary">${esc(note || meta.tooltipSummary)}</span>
      <span class="lic-tt-list">
        ${meta.allowed.map((a) => `<span class="lic-tt-ok">✓ ${esc(a)}</span>`).join("")}
        ${meta.caveats.map((c) => `<span class="lic-tt-warn">! ${esc(c)}</span>`).join("")}
      </span>
    </span>
  `;
}

/**
 * Renders the canonical licence tag pill with an accessible interactive hover/focus tooltip.
 */
export function renderLicenseTag(
  font: FontEntry,
  options?: { clickable?: boolean; jumpToRights?: boolean }
): string {
  const meta = getLicenseMeta(font.license);
  const label = font.licenseTag || meta.label;
  const cls = `license-tag license-tone-${meta.tone}`;
  const tooltip = renderLicenseTooltipMarkup(font.license, meta.tooltipSummary);

  if (options?.clickable) {
    return `
      <span class="lic-tip-wrap">
        <button type="button" class="${cls} is-clickable" data-lic="${esc(font.license)}" aria-label="Filter by license: ${esc(label)}">
          ${meta.icon}<span>${esc(label)}</span>
        </button>
        ${tooltip}
      </span>
    `;
  }
  if (options?.jumpToRights) {
    return `
      <span class="lic-tip-wrap">
        <button type="button" class="${cls} is-clickable" data-jump-install aria-label="License: ${esc(label)}. View licence rights">
          ${meta.icon}<span>${esc(label)}</span>
        </button>
        ${tooltip}
      </span>
    `;
  }
  return `
    <span class="lic-tip-wrap" tabindex="0">
      <span class="${cls}">${meta.icon}<span>${esc(label)}</span></span>
      ${tooltip}
    </span>
  `;
}
