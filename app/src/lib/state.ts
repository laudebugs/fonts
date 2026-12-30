import type { FilterState, FontCategory, FontRegion, LicenseFilterValue } from "../types";

export type ThemePref = "light" | "dark" | "system";

export interface RouteState {
  page: "index" | "font" | "lab";
  slug?: string;
}

export type LabVibe =
  | "editorial"
  | "developer"
  | "pixel"
  | "cultural"
  | "expressive"
  | "minimal";

export interface LabState {
  headingSlug: string;
  bodySlug: string;
  monoSlug: string;
  headingSize: number;
  headingWeight: number;
  bodySize: number;
  lineHeight: number;
  tracking: number;
  layout: "editorial" | "ui" | "poster";
  surface: "canvas" | "invert" | "accent";
  pickerTarget: "heading" | "body" | "mono";
  query: string;
  vibes: LabVibe[];
  categories: FontCategory[];
  regions: FontRegion[];
  licenses: LicenseFilterValue[];
}

const SHORTLIST_KEY = "fonts-shortlist-v1";
const THEME_KEY = "fonts-theme";

export function createInitialFilters(): FilterState {
  return {
    query: "",
    sampleText: "Designing interfaces from Nairobi to Cape Town — 0123456789",
    size: 36,
    tracking: 0,
    weight: 400,
    categories: [],
    sources: [],
    regions: [],
    licenses: [],
    variableOnly: false,
    liveOnly: false,
    shortlistOnly: false,
    viewMode: "grid",
    sort: "featured",
  };
}

export function createInitialLab(): LabState {
  return {
    headingSlug: "geist-pixel",
    bodySlug: "geist",
    monoSlug: "geist-mono",
    headingSize: 48,
    headingWeight: 700,
    bodySize: 18,
    lineHeight: 1.55,
    tracking: -0.02,
    layout: "editorial",
    surface: "canvas",
    pickerTarget: "heading",
    query: "",
    vibes: [],
    categories: [],
    regions: [],
    licenses: [],
  };
}

export function parseRoute(pathname: string): RouteState {
  const clean = pathname.replace(/\/+$/, "") || "/";
  if (clean === "/lab") {
    return { page: "lab" };
  }
  const match = /^\/font\/([a-z0-9-]+)$/i.exec(clean);
  if (match) {
    return { page: "font", slug: match[1].toLowerCase() };
  }
  return { page: "index" };
}

export function loadShortlist(): Set<string> {
  try {
    const raw = localStorage.getItem(SHORTLIST_KEY);
    if (!raw) return new Set(["geist-pixel", "geist", "fraunces", "satoshi"]);
    const parsed = JSON.parse(raw);
    return new Set(Array.isArray(parsed) ? parsed.filter((x) => typeof x === "string") : []);
  } catch {
    return new Set();
  }
}

export function saveShortlist(set: Set<string>): void {
  try {
    localStorage.setItem(SHORTLIST_KEY, JSON.stringify(Array.from(set)));
  } catch {
    // Ignore storage quota issues in private browsing
  }
}

export function getThemePref(): ThemePref {
  try {
    const v = localStorage.getItem(THEME_KEY);
    if (v === "light" || v === "dark" || v === "system") return v;
  } catch {
    // Ignore
  }
  return "system";
}

export function applyThemePref(pref: ThemePref): void {
  try {
    localStorage.setItem(THEME_KEY, pref);
  } catch {
    // Ignore
  }
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const resolved = pref === "system" ? (prefersDark ? "dark" : "light") : pref;
  document.documentElement.dataset.theme = resolved;
  document.documentElement.dataset.themePref = pref;
}

export function cycleThemePref(current: ThemePref): ThemePref {
  if (current === "system") return "light";
  if (current === "light") return "dark";
  return "system";
}
