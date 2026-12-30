import type { FilterState, FontEntry, LicenseFilterValue } from "../types";

export function toggleMultiFilter<T extends string>(current: T[], value: T | "all"): T[] {
  if (value === "all") return [];
  return current.includes(value)
    ? current.filter((item) => item !== value)
    : [...current, value];
}

export function matchesLicenseFilter(
  license: FontEntry["license"],
  selected: LicenseFilterValue[]
): boolean {
  if (selected.length === 0) return true;
  return selected.some((rule) => {
    if (rule === "open") {
      return (
        license === "OFL-1.1" ||
        license === "Apache-2.0" ||
        license === "MIT" ||
        license === "CC0-1.0"
      );
    }
    return license === rule;
  });
}

/**
 * Faceted multiselect filter: OR within each row (style, source, region, licence),
 * AND across rows (plus variable/live/shortlist toggles and text search).
 */
export function filterFonts(
  fonts: FontEntry[],
  filters: FilterState,
  shortlist: Set<string>
): FontEntry[] {
  const q = filters.query.trim().toLowerCase();
  const out = fonts.filter((f) => {
    if (filters.categories.length > 0 && !filters.categories.includes(f.category)) return false;
    if (filters.sources.length > 0 && !filters.sources.some((s) => f.sources.includes(s))) return false;
    if (filters.regions.length > 0 && !filters.regions.includes(f.region)) return false;
    if (!matchesLicenseFilter(f.license, filters.licenses)) return false;
    if (filters.variableOnly && !f.variable) return false;
    if (filters.liveOnly && f.provider === "external") return false;
    if (filters.shortlistOnly && !shortlist.has(f.slug)) return false;
    if (q) {
      const hay = `${f.name} ${f.designer} ${f.category} ${f.region} ${f.country} ${f.license} ${f.licenseTag} ${f.tags.join(" ")} ${f.sources.join(" ")} ${f.axes.map((a) => a.tag).join(" ")}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  if (filters.sort === "az") {
    out.sort((a, b) => a.name.localeCompare(b.name));
  } else if (filters.sort === "axes") {
    out.sort(
      (a, b) =>
        b.axes.length - a.axes.length ||
        Number(b.provider !== "external") - Number(a.provider !== "external") ||
        a.name.localeCompare(b.name)
    );
  }
  return out;
}
