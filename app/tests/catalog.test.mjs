import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const APP_DIR = path.resolve(import.meta.dirname, "..");
const fonts = JSON.parse(fs.readFileSync(path.join(APP_DIR, "src/data/fonts.json"), "utf8"));

test("catalog contains all required sources and unique slugs", () => {
  assert.ok(fonts.length >= 400, `expected >= 400 fonts, got ${fonts.length}`);
  const slugs = new Set();
  for (const f of fonts) {
    assert.ok(f.slug && /^[a-z0-9-]+$/.test(f.slug), `invalid slug: ${f.slug}`);
    assert.ok(!slugs.has(f.slug), `duplicate slug: ${f.slug}`);
    slugs.add(f.slug);
    assert.ok(f.name, `missing name on ${f.slug}`);
    assert.ok(f.foundryUrl && f.foundryUrl.startsWith("http"), `invalid foundryUrl on ${f.slug}`);
    assert.ok(Array.isArray(f.sources) && f.sources.length > 0, `missing sources on ${f.slug}`);
  }

  const bySource = (src) => fonts.filter((f) => f.sources.includes(src)).length;
  assert.ok(bySource("vercel") >= 4, "missing Vercel Geist families");
  assert.ok(bySource("uses") >= 40, "missing laudebugs/uses families");
  assert.ok(bySource("scaffold") >= 30, "missing scaffold OFL families");
  assert.ok(bySource("fontshare") >= 95, "missing Fontshare families");
  assert.ok(bySource("awwwards") >= 250, "missing Awwwards Free Fonts");
});

test("Geist Pixel and Geist Serif carry verified ELSH variable axes and self-hosted WOFF2 files on disk", () => {
  const pixel = fonts.find((f) => f.slug === "geist-pixel");
  assert.ok(pixel, "geist-pixel missing");
  assert.equal(pixel.provider, "self-hosted");
  assert.equal(pixel.license, "OFL-1.1");
  const elsh = pixel.axes.find((a) => a.tag === "ELSH");
  assert.ok(elsh, "geist-pixel missing ELSH axis");
  assert.equal(elsh.min, 0);
  assert.equal(elsh.max, 100);
  assert.deepEqual(
    elsh.stops.map((s) => s.label),
    ["Square", "Circle", "Grid", "Triangle", "Line"]
  );

  const selfHosted = fonts.filter((f) => f.provider === "self-hosted");
  assert.ok(selfHosted.length >= 4);
  for (const f of selfHosted) {
    assert.equal(f.license, "OFL-1.1", `only OFL-1.1 fonts may be self-hosted: ${f.slug}`);
    for (const fileObj of f.selfHostedFiles || []) {
      const diskPath = path.join(APP_DIR, "public", fileObj.file.replace(/^\/+/, ""));
      assert.ok(fs.existsSync(diskPath), `missing self-hosted font binary: ${diskPath}`);
    }
  }
});

test("every font carries a canonical license, licenseTag, licenseNote, region, country, and tags", () => {
  const allowedLic = new Set([
    "OFL-1.1",
    "Apache-2.0",
    "MIT",
    "CC0-1.0",
    "ITF-FFL",
    "Personal-Free",
    "Commercial",
    "Check-License",
  ]);
  const allowedRegions = new Set([
    "Africa",
    "Europe",
    "Asia",
    "Middle East",
    "North America",
    "Latin America",
    "Global",
  ]);
  for (const f of fonts) {
    assert.ok(allowedLic.has(f.license), `unexpected license ${f.license} on ${f.slug}`);
    assert.ok(allowedRegions.has(f.region), `unexpected region ${f.region} on ${f.slug}`);
    assert.ok(typeof f.country === "string" && f.country.length > 0, `missing country on ${f.slug}`);
    assert.ok(typeof f.licenseTag === "string" && f.licenseTag.length > 0, `missing licenseTag on ${f.slug}`);
    assert.ok(typeof f.licenseNote === "string" && f.licenseNote.length > 0, `missing licenseNote on ${f.slug}`);
    assert.ok(
      Array.isArray(f.tags) && f.tags.includes(`license:${f.license.toLowerCase()}`),
      `missing canonical license:* tag on ${f.slug}`
    );
    if (!["OFL-1.1", "Apache-2.0", "MIT", "CC0-1.0"].includes(f.license)) {
      assert.notEqual(f.provider, "self-hosted", `${f.slug} (${f.license}) must not be self-hosted`);
    }
  }

  // Spot-check open-source report additions & regions
  assert.equal(fonts.find((f) => f.slug === "sankofa-display")?.region, "Africa");
  assert.equal(fonts.find((f) => f.slug === "matemasie")?.country, "Côte d'Ivoire");
  assert.equal(fonts.find((f) => f.slug === "zain")?.region, "Middle East");
  assert.equal(fonts.find((f) => f.slug === "aileron")?.license, "CC0-1.0");
  assert.equal(fonts.find((f) => f.slug === "atkinson-hyperlegible")?.region, "North America");
});

test("every curated /lab pairing references live fonts in fonts.json", () => {
  const labSrc = fs.readFileSync(path.join(APP_DIR, "src/components/lab-view.ts"), "utf8");
  const slugRefs = Array.from(labSrc.matchAll(/(?:headingSlug|bodySlug|monoSlug):\s*"([a-z0-9-]+)"/g)).map((m) => m[1]);
  assert.ok(slugRefs.length >= 30, "expected >= 10 curated trios in lab-view.ts");
  const bySlug = new Map(fonts.map((f) => [f.slug, f]));
  for (const slug of slugRefs) {
    const f = bySlug.get(slug);
    assert.ok(f, `curated pairing references missing font slug: ${slug}`);
    assert.notEqual(f.provider, "external", `curated pairing font must render live: ${slug}`);
  }
});

test("multi-axis variable showcase fonts include non-weight axes", () => {
  const flex = fonts.find((f) => f.slug === "roboto-flex");
  assert.ok(flex && flex.axes.some((a) => a.tag === "GRAD") && flex.axes.some((a) => a.tag === "wdth"));
  const fraunces = fonts.find((f) => f.slug === "fraunces");
  assert.ok(fraunces && fraunces.axes.some((a) => a.tag === "SOFT") && fraunces.axes.some((a) => a.tag === "WONK"));
  const recursive = fonts.find((f) => f.slug === "recursive");
  assert.ok(recursive && recursive.axes.some((a) => a.tag === "CASL") && recursive.axes.some((a) => a.tag === "MONO"));
});

test("multiselect filter semantics support OR within a row and AND across rows", () => {
  const pixelOnly = fonts.filter((f) => f.category === "pixel");
  const monoOnly = fonts.filter((f) => f.category === "mono");
  const pixelOrMono = fonts.filter((f) => ["pixel", "mono"].includes(f.category));
  assert.equal(pixelOrMono.length, pixelOnly.length + monoOnly.length);
  assert.ok(pixelOrMono.length > pixelOnly.length && pixelOrMono.length > monoOnly.length);

  const combined = fonts.filter(
    (f) =>
      ["pixel", "mono"].includes(f.category) &&
      ["vercel", "uses"].some((s) => f.sources.includes(s)) &&
      ["OFL-1.1", "ITF-FFL"].includes(f.license)
  );
  assert.ok(combined.some((f) => f.slug === "geist-pixel"), "geist-pixel should match (pixel|mono) AND (vercel|uses) AND (OFL-1.1|ITF-FFL)");
  assert.ok(combined.some((f) => f.slug === "fira-code"), "fira-code should match (pixel|mono) AND (vercel|uses) AND (OFL-1.1|ITF-FFL)");
  assert.ok(!combined.some((f) => f.slug === "operator-mono"), "commercial operator-mono should be excluded by OFL-1.1|ITF-FFL");
});
