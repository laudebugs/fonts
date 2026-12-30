/**
 * Custom architectural typographic mark for fonts.laudebugs.me:
 * Combines a geometric editorial "A" stem, baseline/cap-height specimen guides,
 * and a 2x2 variable pixel module referencing Geist Pixel's ELSH axis.
 */
export function renderBrandLogo(size = 32): string {
  return `
    <svg class="brand-mark" width="${size}" height="${size}" viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <rect width="64" height="64" fill="var(--logo-bg)" />
      <line x1="6" y1="14" x2="58" y2="14" stroke="var(--logo-guide)" stroke-width="1.25" stroke-dasharray="2 2" />
      <line x1="6" y1="50" x2="58" y2="50" stroke="var(--accent)" stroke-width="2" />
      <path d="M12 50L24 14H31L43 50H35.8L33.2 41.5H21.6L19 50H12ZM23.4 35.5H31.4L27.4 22.3L23.4 35.5Z" fill="var(--logo-fg)" />
      <rect x="44" y="14" width="6" height="6" fill="var(--accent)" />
      <rect x="52" y="14" width="6" height="6" fill="var(--logo-fg)" />
      <rect x="52" y="22" width="6" height="6" fill="var(--accent)" />
      <rect x="44" y="44" width="6" height="6" fill="var(--logo-fg)" />
      <rect x="52" y="44" width="6" height="6" fill="var(--accent)" />
    </svg>
  `.trim();
}
