import js from "@eslint/js";
import globals from "globals";
export default [
  { ignores: ["node_modules/", "evidence/", "playwright-report/", "test-results/"] },
  js.configs.recommended,
  { files: ["src/**/*.js"], languageOptions: { ecmaVersion: "latest", sourceType: "module", globals: globals.browser } },
  { files: ["test/**/*.js", "eslint.config.js"], languageOptions: { ecmaVersion: "latest", sourceType: "module", globals: globals.node } },
];
