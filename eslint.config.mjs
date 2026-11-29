import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Sanity Studio build output — linting its bundles exhausts the heap.
    "dist/**",
    ".sanity/**",
    // Repository-local tooling and generated SEO reports are not app source.
    "vendor/**",
    "*-audit/**",
    ".reanimate/**",
    ".trail/**",
    "personal/**",
    "zajno-*",
  ]),
]);

export default eslintConfig;
