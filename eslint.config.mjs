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
    // Stale root-level component duplicates
    "components/**",
    // Legacy Python files
    "legacy/**",
    // Chrome test profiles
    ".chrome-profile-*/**",
    // Python test files at root
    "*.py",
  ]),
]);

export default eslintConfig;
