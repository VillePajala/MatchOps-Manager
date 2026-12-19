import nextVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

export default [
  { ignores: [".next/**", "node_modules/**", "data/**", "*.config.js", "*.config.mjs"] },
  ...nextVitals,
  ...nextTypescript,
  { files: ["src/**"], rules: { "no-console": "error" } },
];
