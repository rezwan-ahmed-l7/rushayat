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
    // Playwright Test specs use Node-only APIs (process, fs)
    // and test fixtures, so they should not be linted against
    // the Next.js application rule set.
    "tests/**",
    "playwright.config.ts",
  ]),
]);
