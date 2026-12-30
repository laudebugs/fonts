import type { FontAxis } from "../types";

export interface LocalLoadedFont {
  familyName: string;
  fileName: string;
  axes: FontAxis[];
}

const AXIS_NAMES: Record<string, string> = {
  wght: "Weight",
  wdth: "Width",
  opsz: "Optical Size",
  slnt: "Slant",
  ital: "Italic",
  GRAD: "Grade",
  ELSH: "Element Shape",
  SOFT: "Softness",
  WONK: "Wonk",
  CASL: "Casual",
  MONO: "Monospace",
  CRSV: "Cursive",
  anim: "Animation",
  wght2: "Weight",
};

/**
 * Parses OpenType `fvar` variable font axes directly from an uncompressed TTF/OTF
 * ArrayBuffer in the browser (WOFF2 files still load via FontFace, with fallback axes).
 */
export function parseOpenTypeFvarAxes(buffer: ArrayBuffer): FontAxis[] {
  if (buffer.byteLength < 12) return [];
  const view = new DataView(buffer);
  const sfnt = view.getUint32(0, false);
  // 0x00010000 = TrueType, 0x4F54544F = 'OTTO' (CFF/OTF)
  if (sfnt !== 0x00010000 && sfnt !== 0x4f54544f) return [];

  const numTables = view.getUint16(4, false);
  for (let i = 0; i < numTables; i++) {
    const off = 12 + i * 16;
    if (off + 16 > buffer.byteLength) break;
    const tag = String.fromCharCode(
      view.getUint8(off),
      view.getUint8(off + 1),
      view.getUint8(off + 2),
      view.getUint8(off + 3)
    );
    if (tag !== "fvar") continue;

    const tableOff = view.getUint32(off + 8, false);
    if (tableOff + 16 > buffer.byteLength) return [];
    const axesOffset = view.getUint16(tableOff + 4, false);
    const axisCount = view.getUint16(tableOff + 8, false);
    const axisSize = view.getUint16(tableOff + 10, false);
    const axes: FontAxis[] = [];

    for (let a = 0; a < axisCount; a++) {
      const ao = tableOff + axesOffset + a * axisSize;
      if (ao + 16 > buffer.byteLength) break;
      const aTag = String.fromCharCode(
        view.getUint8(ao),
        view.getUint8(ao + 1),
        view.getUint8(ao + 2),
        view.getUint8(ao + 3)
      );
      const min = Math.round((view.getInt32(ao + 4, false) / 65536) * 100) / 100;
      const def = Math.round((view.getInt32(ao + 8, false) / 65536) * 100) / 100;
      const max = Math.round((view.getInt32(ao + 12, false) / 65536) * 100) / 100;
      const span = Math.abs(max - min);
      axes.push({
        tag: aTag,
        name: AXIS_NAMES[aTag] || aTag,
        min,
        max,
        def,
        step: span <= 2 ? 0.05 : 1,
      });
    }
    return axes;
  }
  return [];
}

/**
 * Loads a user-selected local .woff2/.ttf/.otf file in-memory only (zero network upload).
 */
export async function loadLocalFontFile(file: File, slug: string): Promise<LocalLoadedFont> {
  const buffer = await file.arrayBuffer();
  const familyName = `LocalPreview-${slug.replace(/[^a-z0-9]/gi, "")}-${Date.now()}`;
  const face = new FontFace(familyName, buffer);
  const loaded = await face.load();
  document.fonts.add(loaded);
  const axes = parseOpenTypeFvarAxes(buffer);
  return {
    familyName,
    fileName: file.name,
    axes,
  };
}
