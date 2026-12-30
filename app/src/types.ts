export type FontCategory = "pixel" | "sans" | "serif" | "display" | "mono" | "script";
export type FontSource = "vercel" | "uses" | "scaffold" | "fontshare" | "awwwards";
export type FontRegion =
  | "Africa"
  | "Europe"
  | "Asia"
  | "Middle East"
  | "North America"
  | "Latin America"
  | "Global";
export type FontLicense =
  | "OFL-1.1"
  | "Apache-2.0"
  | "MIT"
  | "CC0-1.0"
  | "ITF-FFL"
  | "Personal-Free"
  | "Commercial"
  | "Check-License";
export type FontProvider = "self-hosted" | "google" | "fontsource" | "fontshare" | "external";

export interface AxisStop {
  label: string;
  value: number;
}

export interface FontAxis {
  tag: string;
  name: string;
  min: number;
  max: number;
  def: number;
  step: number;
  unit?: string;
  stops?: AxisStop[];
}

export interface SelfHostedFile {
  file: string;
  weight: string;
  style?: string;
  label?: string;
}

export interface FontEntry {
  slug: string;
  name: string;
  cssFamily: string;
  designer: string;
  category: FontCategory;
  region: FontRegion;
  country: string;
  sources: FontSource[];
  license: FontLicense;
  licenseTag: string;
  licenseNote: string;
  variable: boolean;
  axes: FontAxis[];
  weights: number[];
  hasItalic: boolean;
  openType: string[];
  provider: FontProvider;
  selfHostedFiles?: SelfHostedFile[];
  fontsourceId?: string;
  googleFamily?: string;
  fontshareSlug?: string;
  homebrewCask?: string;
  githubRepo?: string;
  foundryUrl: string;
  awwwardsUrl?: string;
  tags: string[];
  description?: string;
  featuredRank?: number;
}

export type LicenseFilterValue = "open" | FontLicense;

export interface FilterState {
  query: string;
  sampleText: string;
  size: number;
  tracking: number;
  weight: number;
  categories: FontCategory[];
  sources: FontSource[];
  regions: FontRegion[];
  licenses: LicenseFilterValue[];
  variableOnly: boolean;
  liveOnly: boolean;
  shortlistOnly: boolean;
  viewMode: "grid" | "list";
  sort: "featured" | "az" | "axes";
}

export interface InstallTab {
  id: string;
  label: string;
  badge?: string;
  summary: string;
  code: string;
  links?: { label: string; href: string }[];
  warning?: string;
}
