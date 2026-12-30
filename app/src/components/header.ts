import { renderBrandLogo } from "./logo";
import type { ThemePref } from "../lib/state";

export interface HeaderProps {
  totalFonts: number;
  variableCount: number;
  shortlistCount: number;
  pairingOpen: boolean;
  shortlistActive: boolean;
  themePref: ThemePref;
  isDetailPage: boolean;
}

const THEME_LABELS: Record<ThemePref, string> = {
  system: "Device",
  light: "Light",
  dark: "Dark",
};

const THEME_ICONS: Record<ThemePref, string> = {
  system: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="2" y="3" width="20" height="14" rx="1"/><path d="M8 21h8M12 17v4"/></svg>`,
  light: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>`,
  dark: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`,
};

export function renderHeader(props: HeaderProps): string {
  return `
    <header class="site-header">
      <div class="container header-inner">
        <a href="/" data-nav-home class="brand-link" aria-label="Type Index home">
          ${renderBrandLogo(34)}
          <div class="brand-text">
            <span class="brand-title">TYPE INDEX</span>
            <span class="brand-sub">fonts.laudebugs.me · ${props.totalFonts} fonts · ${props.variableCount} variable</span>
          </div>
        </a>

        <div class="header-actions">
          <button
            type="button"
            class="btn btn-sm ${props.pairingOpen && !props.isDetailPage ? "is-active" : ""}"
            data-toggle-pairing
            aria-expanded="${props.pairingOpen}"
          >
            Pairing Lab
          </button>
          <button
            type="button"
            class="btn btn-sm ${props.shortlistActive && !props.isDetailPage ? "is-active" : ""}"
            data-toggle-shortlist-filter
            aria-pressed="${props.shortlistActive}"
          >
            ★ <span class="hide-xs">Shortlist</span> <span class="mono tabular">${props.shortlistCount}</span>
          </button>
          <button
            type="button"
            class="btn btn-sm theme-btn"
            data-cycle-theme
            title="Switch theme (Device / Light / Dark)"
            aria-label="Theme: ${THEME_LABELS[props.themePref]}. Click to switch."
          >
            ${THEME_ICONS[props.themePref]}
            <span class="hide-xs">${THEME_LABELS[props.themePref]}</span>
          </button>
        </div>
      </div>
    </header>
  `;
}
