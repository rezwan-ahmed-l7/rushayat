import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([
    ".next/**",
    "node_modules/**",
    "coverage/**",
    // Playwright QA scripts use CommonJS `require()` which
    // trips the TypeScript-ESLint rule, but they aren't part of
    // the shipped application bundle.
    ".qa/**",
  ]),
]);
