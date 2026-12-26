import globals from "globals";
import pluginJs from "@eslint/js";
import eslintConfigPrettier from "eslint-config-prettier/flat";

/** @type {import('eslint').Linter.Config[]} */
export default [
  { languageOptions: { globals: globals.browser } },
  pluginJs.configs.recommended,
  eslintConfigPrettier,
  {
    files: ["src/**/*.test.js"],
    languageOptions: { globals: { ...globals.jest, ...globals.node } },
  },
  {
    files: [
      "*.cjs",
      "scripts/**/*.{js,mjs,cjs}",
      "tests/**/*.{js,mjs}",
      "playwright.config.js",
    ],
    languageOptions: { globals: globals.node },
  },
];
