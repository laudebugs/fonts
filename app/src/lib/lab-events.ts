import type { FontCategory, FontEntry, FontRegion, LicenseFilterValue } from "../types";
import { createInitialLab, type LabState, type LabVibe } from "./state";
import { toggleMultiFilter } from "./filter";
import { copyToClipboard, showToast } from "./dom";
import { CURATED_PAIRINGS } from "../components/lab-view";

export function handleLabClick(
  target: HTMLElement,
  lab: LabState,
  fontsBySlug: Map<string, FontEntry>,
  rerender: () => void
): boolean {
  if (target.hasAttribute("data-lab-swap")) {
    const prev = lab.headingSlug;
    lab.headingSlug = lab.bodySlug;
    lab.bodySlug = prev;
    rerender();
    return true;
  }

  if (target.dataset.labCopyCss) {
    void copyToClipboard(target.dataset.labCopyCss, "CSS font tokens copied");
    return true;
  }

  if (target.dataset.labLayout) {
    lab.layout = target.dataset.labLayout as LabState["layout"];
    rerender();
    return true;
  }

  if (target.dataset.labSurface) {
    lab.surface = target.dataset.labSurface as LabState["surface"];
    rerender();
    return true;
  }

  if (target.dataset.labTarget) {
    lab.pickerTarget = target.dataset.labTarget as LabState["pickerTarget"];
    rerender();
    return true;
  }

  if (target.dataset.labVibe) {
    lab.vibes = toggleMultiFilter(lab.vibes, target.dataset.labVibe as LabVibe | "all");
    rerender();
    return true;
  }

  if (target.dataset.labCat) {
    lab.categories = toggleMultiFilter(lab.categories, target.dataset.labCat as FontCategory | "all");
    rerender();
    return true;
  }

  if (target.dataset.labRegion) {
    lab.regions = toggleMultiFilter(lab.regions, target.dataset.labRegion as FontRegion | "all");
    rerender();
    return true;
  }

  if (target.dataset.labLic) {
    lab.licenses = toggleMultiFilter(lab.licenses, target.dataset.labLic as LicenseFilterValue | "all");
    rerender();
    return true;
  }

  if (target.hasAttribute("data-lab-clear-filters")) {
    const fresh = createInitialLab();
    lab.query = fresh.query;
    lab.vibes = [];
    lab.categories = [];
    lab.regions = [];
    lab.licenses = [];
    rerender();
    return true;
  }

  if (target.dataset.labApplyPair) {
    const pair = CURATED_PAIRINGS.find((p) => p.id === target.dataset.labApplyPair);
    if (pair) {
      lab.headingSlug = pair.headingSlug;
      lab.bodySlug = pair.bodySlug;
      lab.monoSlug = pair.monoSlug;
      showToast(`Loaded "${pair.title}" into Lab`);
      rerender();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
    return true;
  }

  if (target.dataset.labPickFont) {
    const slug = target.dataset.labPickFont;
    const f = fontsBySlug.get(slug);
    if (f) {
      if (lab.pickerTarget === "heading") lab.headingSlug = slug;
      else if (lab.pickerTarget === "body") lab.bodySlug = slug;
      else lab.monoSlug = slug;
      showToast(`${lab.pickerTarget.toUpperCase()} set to ${f.name}`);
      rerender();
    }
    return true;
  }

  return false;
}

export function handleLabInput(
  el: HTMLElement,
  appRoot: HTMLElement,
  lab: LabState,
  rerender: () => void
): boolean {
  if (el.id === "lab-search") {
    lab.query = (el as HTMLInputElement).value;
    rerender();
    const input = document.getElementById("lab-search") as HTMLInputElement | null;
    if (input) {
      input.focus();
      input.setSelectionRange(input.value.length, input.value.length);
    }
    return true;
  }

  if (el.hasAttribute("data-lab-hsize")) {
    lab.headingSize = Number((el as HTMLInputElement).value);
    const out = document.getElementById("lab-hsize-val");
    if (out) out.textContent = `${lab.headingSize}px`;
    appRoot.querySelectorAll<HTMLElement>(".lab-heading").forEach((h) => {
      h.style.fontSize = `${lab.headingSize}px`;
    });
    return true;
  }

  if (el.hasAttribute("data-lab-hweight")) {
    lab.headingWeight = Number((el as HTMLInputElement).value);
    const out = document.getElementById("lab-hweight-val");
    if (out) out.textContent = String(lab.headingWeight);
    appRoot.querySelectorAll<HTMLElement>(".lab-heading").forEach((h) => {
      h.style.fontWeight = String(lab.headingWeight);
    });
    return true;
  }

  if (el.hasAttribute("data-lab-bsize")) {
    lab.bodySize = Number((el as HTMLInputElement).value);
    const out = document.getElementById("lab-bsize-val");
    if (out) out.textContent = `${lab.bodySize}px`;
    appRoot.querySelectorAll<HTMLElement>(".lab-body").forEach((b) => {
      b.style.fontSize = `${lab.bodySize}px`;
    });
    return true;
  }

  if (el.hasAttribute("data-lab-lh")) {
    lab.lineHeight = Number((el as HTMLInputElement).value) / 100;
    const out = document.getElementById("lab-lh-val");
    if (out) out.textContent = lab.lineHeight.toFixed(2);
    appRoot.querySelectorAll<HTMLElement>(".lab-body").forEach((b) => {
      b.style.lineHeight = String(lab.lineHeight);
    });
    return true;
  }

  if (el.hasAttribute("data-lab-track")) {
    lab.tracking = Number((el as HTMLInputElement).value) / 100;
    const out = document.getElementById("lab-track-val");
    if (out) out.textContent = `${lab.tracking >= 0 ? "+" : ""}${lab.tracking.toFixed(2)}em`;
    appRoot.querySelectorAll<HTMLElement>(".lab-heading").forEach((h) => {
      h.style.letterSpacing = `${lab.tracking}em`;
    });
    return true;
  }

  return false;
}
