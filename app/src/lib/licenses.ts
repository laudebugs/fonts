import type { FontEntry, FontLicense } from "../types";
import { esc } from "./dom";

export interface LicenseMeta {
  code: FontLicense;
  label: string;
  shortLabel: string;
  tone: "open" | "itf" | "personal" | "commercial" | "check";
  icon: string;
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
  },
  "Apache-2.0": {
    code: "Apache-2.0",
    label: "Apache 2.0",
    shortLabel: "Apache 2.0",
    tone: "open",
    icon: SHIELD_OK,
  },
  MIT: {
    code: "MIT",
    label: "MIT License",
    shortLabel: "MIT",
    tone: "open",
    icon: SHIELD_OK,
  },
  "ITF-FFL": {
    code: "ITF-FFL",
    label: "ITF Free Font License",
    shortLabel: "ITF Free",
    tone: "itf",
    icon: ALERT_ICON,
  },
  "Personal-Free": {
    code: "Personal-Free",
    label: "Free for Personal Use",
    shortLabel: "Personal / Demo",
    tone: "personal",
    icon: USER_ICON,
  },
  Commercial: {
    code: "Commercial",
    label: "Commercial License",
    shortLabel: "Commercial",
    tone: "commercial",
    icon: TAG_ICON,
  },
  "Check-License": {
    code: "Check-License",
    label: "Check License",
    shortLabel: "Check License",
    tone: "check",
    icon: CHECK_ICON,
  },
};

export function getLicenseMeta(license: FontLicense): LicenseMeta {
  return LICENSE_META[license] || LICENSE_META["Check-License"];
}

export function isOpenLicense(license: FontLicense): boolean {
  return license === "OFL-1.1" || license === "Apache-2.0" || license === "MIT";
}

/**
 * Renders the unmistakable licence tag pill shown on every font card and detail header.
 * When clickable is true (on index cards), clicking filters the catalog by that exact licence.
 */
export function renderLicenseTag(font: FontEntry, options?: { clickable?: boolean; jumpToRights?: boolean }): string {
  const meta = getLicenseMeta(font.license);
  const label = font.licenseTag || meta.label;
  const cls = `license-tag license-tone-${meta.tone}`;
  const title = esc(font.licenseNote || label);

  if (options?.clickable) {
    return `<button type="button" class="${cls} is-clickable" data-lic="${esc(font.license)}" title="${title}" aria-label="Filter by license: ${esc(label)}">${meta.icon}<span>${esc(label)}</span></button>`;
  }
  if (options?.jumpToRights) {
    return `<button type="button" class="${cls} is-clickable" data-jump-install title="${title}" aria-label="License: ${esc(label)}. View licence rights">${meta.icon}<span>${esc(label)}</span></button>`;
  }
  return `<span class="${cls}" title="${title}">${meta.icon}<span>${esc(label)}</span></span>`;
}
