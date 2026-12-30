import type { FontEntry, InstallTab } from "../types";
import { buildBunnyFontsUrl, buildFontshareUrl, buildGoogleFontsUrl } from "./font-loader";

/**
 * Generates multi-source install instructions for a font, covering both
 * self-hosted files in this repo and external distribution channels
 * (npm/Fontsource, Google Fonts, Bunny Fonts, Fontshare, Homebrew/Nerd Fonts, GitHub, Foundry).
 */
export function buildInstallTabs(font: FontEntry): InstallTab[] {
  const tabs: InstallTab[] = [];

  // 1. Self-hosted directly from fonts.laudebugs.me (OFL 1.1 bundled WOFF2s)
  if (font.provider === "self-hosted" && font.selfHostedFiles?.length) {
    const primary = font.selfHostedFiles[0];
    const isItalic = font.selfHostedFiles.find((f) => f.style === "italic");
    let css = `/* Served directly from fonts.laudebugs.me (SIL OFL 1.1) */\n`;
    css += `@font-face {\n  font-family: "${font.cssFamily}";\n  src: url("https://fonts.laudebugs.me${primary.file}") format("woff2");\n  font-weight: ${primary.weight};\n  font-style: ${primary.style || "normal"};\n  font-display: swap;\n}`;
    if (isItalic) {
      css += `\n\n@font-face {\n  font-family: "${font.cssFamily}";\n  src: url("https://fonts.laudebugs.me${isItalic.file}") format("woff2");\n  font-weight: ${isItalic.weight};\n  font-style: italic;\n  font-display: swap;\n}`;
    }
    if (font.axes.some((a) => a.tag === "ELSH")) {
      const exampleStop = font.axes[0].stops?.[1] || font.axes[0].stops?.[0];
      css += `\n\n/* Morph element shape continuously or snap to named presets */\n.pixel-heading {\n  font-family: "${font.cssFamily}", monospace;\n  font-variation-settings: "ELSH" ${exampleStop?.value ?? 1}; /* ${exampleStop?.label ?? "Square"} */\n}`;
    }

    tabs.push({
      id: "self-hosted",
      label: "Self-Host (This Repo)",
      badge: "OFL 1.1",
      summary: "These WOFF2 files are committed directly in laudebugs/fonts under SIL OFL 1.1. Download them into your own public/fonts/ folder or link directly.",
      code: css,
      links: [
        ...font.selfHostedFiles.map((f) => ({
          label: `Download ${f.label || f.file.split("/").pop()} (.woff2)`,
          href: f.file,
        })),
        { label: "View SIL OFL 1.1 License", href: "/fonts/geist/OFL.txt" },
      ],
    });
  }

  // 2. npm / Fontsource / Vercel geist package
  if (font.sources.includes("vercel")) {
    const importName =
      font.slug === "geist-pixel"
        ? "GeistPixelSquare, GeistPixelGrid, GeistPixelCircle, GeistPixelTriangle, GeistPixelLine"
        : font.slug === "geist-mono"
          ? "GeistMono"
          : font.slug === "geist-serif"
            ? "GeistSerif"
            : "GeistSans";
    const subPath =
      font.slug === "geist-pixel"
        ? "geist/font/pixel"
        : font.slug === "geist-mono"
          ? "geist/font/mono"
          : "geist/font/sans";
    tabs.push({
      id: "npm",
      label: "npm (geist)",
      badge: "Recommended",
      summary: "Install Vercel's official npm package or pull the full release archive from GitHub (vercel/geist-font).",
      code: `npm install geist\n\n// Next.js / React / Vite\nimport { ${importName} } from "${subPath}";`,
      links: [
        { label: "vercel/geist-font on GitHub", href: "https://github.com/vercel/geist-font/releases" },
        { label: "Vercel Font Showcase", href: font.foundryUrl },
      ],
    });
  } else if (font.fontsourceId) {
    const pkg = font.variable ? `@fontsource-variable/${font.fontsourceId}` : `@fontsource/${font.fontsourceId}`;
    const fallbackPkg = `@fontsource/${font.fontsourceId}`;
    const lines = [
      `# Self-host via npm (pins exact font version in your lockfile)`,
      `npm install ${pkg}`,
      ``,
      `// Import once in your app entry (Vite, Astro, Next.js, SvelteKit)`,
      `import "${pkg}";`,
      font.variable ? `// Static fallback package if needed: npm install ${fallbackPkg}` : `// Optional specific weight: import "${fallbackPkg}/700.css";`,
      ``,
      `/* CSS */`,
      `body { font-family: "${font.cssFamily}", sans-serif; }`,
    ];
    tabs.push({
      id: "npm",
      label: "npm (Fontsource)",
      badge: "Self-Host",
      summary: "Recommended for production apps: Fontsource bundles WOFF2 files in your own build with zero third-party visitor tracking.",
      code: lines.join("\n"),
      links: [
        { label: `Fontsource Page (${font.fontsourceId})`, href: `https://fontsource.org/fonts/${font.fontsourceId}` },
      ],
    });
  }

  // 3. Google Fonts + Bunny Fonts (EU privacy drop-in)
  const googleUrl = buildGoogleFontsUrl(font);
  const bunnyUrl = buildBunnyFontsUrl(font);
  if (googleUrl) {
    tabs.push({
      id: "google",
      label: "Google Fonts",
      summary: "Drop-in hosted CSS stylesheet from Google Fonts CDN (includes full variable axis ranges when available).",
      code: `<!-- In <head> -->\n<link rel="preconnect" href="https://fonts.googleapis.com" />\n<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />\n<link href="${googleUrl}" rel="stylesheet" />\n\n/* Or in CSS */\n@import url("${googleUrl}");`,
      links: [
        { label: "Open on Google Fonts", href: `https://fonts.google.com/specimen/${encodeURIComponent(font.googleFamily || font.name).replace(/%20/g, "+")}` },
      ],
    });
  }
  if (bunnyUrl) {
    tabs.push({
      id: "bunny",
      label: "Bunny Fonts (EU)",
      badge: "No Tracking",
      summary: "GDPR-friendly, zero-logging European CDN drop-in replacement for Google Fonts.",
      code: `<link href="${bunnyUrl}" rel="stylesheet" />\n\n/* CSS */\nbody { font-family: "${font.cssFamily}", sans-serif; }`,
      links: [{ label: "Bunny Fonts Catalog", href: "https://fonts.bunny.net/" }],
    });
  }

  // 4. Fontshare API
  const fontshareUrl = buildFontshareUrl(font);
  if (fontshareUrl) {
    const isItf = font.license === "ITF-FFL";
    tabs.push({
      id: "fontshare",
      label: "Fontshare API",
      badge: isItf ? "ITF FFL" : "SIL OFL",
      summary: isItf
        ? "Load directly from Fontshare's CSS API or download a private kit from fontshare.com for self-hosting."
        : "Available under SIL OFL 1.1 via Fontshare API or downloadable self-host kit.",
      code: `<!-- Fontshare CSS API -->\n<link href="${fontshareUrl}" rel="stylesheet" />\n\n/* CSS */\n.heading { font-family: "${font.cssFamily}", sans-serif; }`,
      warning: isItf
        ? "ITF Free Font License 2.0 forbids subsetting, format conversion, and committing font files to a public repository. Keep files private or use the Fontshare API."
        : undefined,
      links: [{ label: `Download Kit on Fontshare`, href: `https://www.fontshare.com/fonts/${font.fontshareSlug}` }],
    });
  }

  // 5. Desktop / CLI / Homebrew / GitHub / Foundry (always included so EVERY font has clear external install steps!)
  const cliLines: string[] = [];
  if (font.homebrewCask) {
    cliLines.push(`# macOS (Homebrew Cask — installs to ~/Library/Fonts)`);
    cliLines.push(`brew install --cask ${font.homebrewCask}`);
    cliLines.push(``);
  }
  if (font.githubRepo) {
    cliLines.push(`# Official GitHub Repository (releases, desktop OTF/TTF & WOFF2)`);
    cliLines.push(`https://github.com/${font.githubRepo}/releases`);
    cliLines.push(``);
  }
  if (font.sources.includes("uses") && font.category === "mono") {
    cliLines.push(`# Terminal icons / ligatures (Nerd Fonts patched version)`);
    cliLines.push(`# Browse all patched terminal fonts: https://www.nerdfonts.com/font-downloads`);
    cliLines.push(``);
  }
  cliLines.push(`/* Self-hosting downloaded .woff2 from the foundry */`);
  cliLines.push(`@font-face {`);
  cliLines.push(`  font-family: "${font.cssFamily}";`);
  cliLines.push(`  src: url("/fonts/${font.slug}.woff2") format("woff2");`);
  cliLines.push(`  font-weight: ${font.variable ? "100 900" : "400"};`);
  cliLines.push(`  font-display: swap;`);
  cliLines.push(`}`);

  const externalLinks: { label: string; href: string }[] = [
    { label: `Official Foundry / Source`, href: font.foundryUrl },
  ];
  if (font.githubRepo) {
    externalLinks.push({ label: `GitHub (${font.githubRepo})`, href: `https://github.com/${font.githubRepo}` });
  }
  if (font.awwwardsUrl) {
    externalLinks.push({ label: "Awwwards Inspiration Page", href: font.awwwardsUrl });
  }
  if (font.sources.includes("uses")) {
    externalLinks.push({ label: "laudebugs/uses Reference", href: "https://github.com/laudebugs/uses" });
  }

  tabs.push({
    id: "foundry",
    label: font.homebrewCask ? "Desktop / CLI & Foundry" : "Foundry & Self-Host",
    badge: font.provider === "external" ? "Primary Source" : "External",
    summary:
      font.license === "Commercial"
        ? "Obtain a desktop or webfont licence directly from the official foundry before deploying publicly."
        : font.license === "Personal-Free"
          ? "Free personal or trial download from the foundry. Purchase a commercial licence before using in commercial projects."
          : font.license === "Check-License"
            ? "Download from the original foundry or designer page below and verify the included licence file before commercial use."
            : "Install on macOS/Linux for editors and design tools, or download webfont files directly from the upstream source.",
    code: cliLines.join("\n"),
    links: externalLinks,
  });

  return tabs;
}

export interface LicenceRightsRow {
  ok: boolean;
  caution?: boolean;
  text: string;
}

export function getLicenceRights(font: FontEntry): LicenceRightsRow[] {
  switch (font.license) {
    case "OFL-1.1":
    case "Apache-2.0":
    case "MIT":
    case "CC0-1.0":
      return [
        { ok: true, text: "Free for personal & commercial websites, apps, and print" },
        { ok: true, text: "Safe to self-host and commit WOFF2 files to public Git repos" },
        { ok: true, text: "Subsetting and format optimization permitted" },
        {
          ok: true,
          text:
            font.license === "CC0-1.0"
              ? "Dedicated to the public domain (CC0 1.0) with no attribution gate"
              : font.provider === "self-hosted"
                ? "Bundled directly on fonts.laudebugs.me"
                : "Available via Fontsource / upstream open-source release",
        },
      ];
    case "ITF-FFL":
      return [
        { ok: true, text: "Free for personal & commercial sites, apps, and PDFs" },
        { ok: false, caution: true, text: "Do NOT commit font files to a public repository" },
        { ok: false, caution: true, text: "Do NOT subset or convert file formats (ship ITF's files untouched)" },
        { ok: true, text: "Safe to load live via api.fontshare.com/v2/css or private kit" },
      ];
    case "Personal-Free":
      return [
        { ok: true, text: "Free for personal, student, or trial evaluation downloads" },
        { ok: false, caution: true, text: "Commercial projects require buying a licence from the foundry" },
        { ok: false, caution: true, text: "Binaries are NOT redistributed on fonts.laudebugs.me" },
        { ok: true, text: "Direct foundry link & Awwwards showcase preserved below" },
      ];
    case "Commercial":
      return [
        { ok: false, caution: true, text: "Commercial / single-user licence — verify terms with foundry" },
        { ok: false, caution: true, text: "Binaries are NOT redistributed on fonts.laudebugs.me" },
        { ok: true, text: "Catalogued with direct official foundry link" },
      ];
    default:
      return [
        { ok: false, caution: true, text: "Listed as free on Awwwards — verify commercial rights in download archive" },
        { ok: false, caution: true, text: "Some indie fonts are personal-use or demo-weight only" },
        { ok: true, text: "Direct foundry link & Awwwards showcase preserved below" },
      ];
  }
}
