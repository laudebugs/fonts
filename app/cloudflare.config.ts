import { defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "fonts",
    compatibilityDate: "2026-12-01",
    workersDev: false,
    previewUrls: false,
    domains: ["fonts.laudebugs.me"],
    assets: {
      notFoundHandling: "single-page-application",
    },
  },
});
