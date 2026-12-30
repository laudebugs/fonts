import type { FontEntry } from "../types";

const loadedKeys = new Set<string>();

/**
 * Builds a Google Fonts CSS2 URL that requests all known variable axes
 * (sorted lowercase-first, then alphabetical per Google Fonts API v2 spec).
 */
export function buildGoogleFontsUrl(font: FontEntry): string | null {
  if (!font.googleFamily) return null;
  const family = encodeURIComponent(font.googleFamily).replace(/%20/g, "+");

  if (font.variable && font.axes.length > 0) {
    const sorted = [...font.axes].sort((a, b) => {
      const aLower = a.tag === a.tag.toLowerCase();
      const bLower = b.tag === b.tag.toLowerCase();
      if (aLower !== bLower) return aLower ? -1 : 1;
      return a.tag.localeCompare(b.tag);
    });
    const tags = sorted.map((a) => a.tag).join(",");
    const ranges = sorted.map((a) => `${a.min}..${a.max}`).join(",");
    return `https://fonts.googleapis.com/css2?family=${family}:${tags}@${ranges}&display=swap`;
  }

  const weights = font.weights.length > 0 ? font.weights.filter((w) => w >= 100 && w <= 900) : [400];
  const uniq = Array.from(new Set(weights)).sort((a, b) => a - b);
  return `https://fonts.googleapis.com/css2?family=${family}:wght@${uniq.join(";")}&display=swap`;
}

/**
 * Builds a Bunny Fonts (EU privacy-first, zero-logging) CSS URL drop-in replacement.
 */
export function buildBunnyFontsUrl(font: FontEntry): string | null {
  if (!font.googleFamily) return null;
  const slug = font.googleFamily.toLowerCase().replace(/\s+/g, "-");
  const weights = font.weights.length > 0 ? font.weights.filter((w) => w >= 100 && w <= 900) : [400];
  const uniq = Array.from(new Set(weights)).sort((a, b) => a - b);
  return `https://fonts.bunny.net/css?family=${encodeURIComponent(slug)}:${uniq.join(",")}&display=swap`;
}

/**
 * Builds a Fontshare v2 CSS URL (never redistributes ITF FFL binaries).
 */
export function buildFontshareUrl(font: FontEntry): string | null {
  if (!font.fontshareSlug) return null;
  if (font.variable) {
    return `https://api.fontshare.com/v2/css?f[]=${encodeURIComponent(font.fontshareSlug)}@1&display=swap`;
  }
  const weights = font.weights.length > 0 ? font.weights : [400];
  const uniq = Array.from(new Set(weights)).sort((a, b) => a - b);
  return `https://api.fontshare.com/v2/css?f[]=${encodeURIComponent(font.fontshareSlug)}@${uniq.join(",")}&display=swap`;
}

/**
 * Builds a jsDelivr Fontsource CSS URL for open-licensed non-Google Fontsource packages.
 */
export function buildFontsourceCdnUrl(font: FontEntry): string | null {
  if (!font.fontsourceId) return null;
  if (font.variable) {
    return `https://cdn.jsdelivr.net/npm/@fontsource-variable/${encodeURIComponent(font.fontsourceId)}/index.css`;
  }
  return `https://cdn.jsdelivr.net/npm/@fontsource/${encodeURIComponent(font.fontsourceId)}/index.css`;
}

/**
 * Lazily injects the font stylesheet into <head> at most once per font.
 */
export function ensureFontLoaded(font: FontEntry): void {
  if (font.provider === "self-hosted" || font.provider === "external") return;
  if (loadedKeys.has(font.slug)) return;
  loadedKeys.add(font.slug);

  let href: string | null = null;
  if (font.provider === "google") {
    href = buildGoogleFontsUrl(font);
  } else if (font.provider === "fontshare") {
    href = buildFontshareUrl(font);
  } else if (font.provider === "fontsource") {
    href = buildFontsourceCdnUrl(font);
  }

  if (!href || typeof document === "undefined") return;
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = href;
  link.dataset.fontSlug = font.slug;
  document.head.appendChild(link);
}

export function isLiveFont(font: FontEntry): boolean {
  return font.provider !== "external";
}

export function getFallbackStack(category: FontEntry["category"]): string {
  switch (category) {
    case "serif":
      return 'Georgia, "Iowan Old Style", "Times New Roman", serif';
    case "mono":
      return '"Geist Mono", ui-monospace, "SF Mono", Menlo, monospace';
    case "pixel":
      return '"Geist Pixel", ui-monospace, monospace';
    case "script":
      return 'Georgia, "Brush Script MT", cursive';
    default:
      return '"Geist", system-ui, -apple-system, sans-serif';
  }
}

export function getSpecimenFontFamily(font: FontEntry): string {
  const fallback = getFallbackStack(font.category);
  if (font.provider === "external") return fallback;
  // @fontsource-variable packages declare "<Family> Variable" in their @font-face rule
  if (font.provider === "fontsource" && font.variable) {
    return `"${font.cssFamily} Variable", "${font.cssFamily}", ${fallback}`;
  }
  return `"${font.cssFamily}", ${fallback}`;
}
