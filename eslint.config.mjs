import nextVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

/**
 * Layers (CLAUDE.md "Code structure"): imports only go downward.
 *   app → features → components/tournament → components/ui → lib
 * Inside a folder use relative "./" imports; across folders use "@/". "../" is not allowed in src (except tests),
 * so a layer can't be bypassed with a relative path, and features can't import each other.
 */
const layer = (files, forbidden, message) => ({
  files,
  ignores: ["src/**/__tests__/**"],
  rules: {
    "no-restricted-imports": [
      "error",
      {
        patterns: [
          { group: ["../*"], message: "Use @/ for imports across folders (CLAUDE.md: Code structure)." },
          ...(forbidden.length ? [{ group: forbidden, message }] : []),
        ],
      },
    ],
  },
});

export default [
  { ignores: [".next/**", ".next-e2e/**", "node_modules/**", "data/**", "playwright-report/**", "test-results/**", "*.config.js", "*.config.mjs"] },
  ...nextVitals,
  ...nextTypescript,
  { files: ["src/**"], rules: { "no-console": "error" } },
  layer(["src/app/**"], [], ""),
  layer(["src/features/**"], ["@/app/*", "@/features/*"], "Features don't import routes or other features; move shared parts to components/ or lib/."),
  layer(["src/components/tournament/**"], ["@/app/*", "@/features/*"], "components/tournament is shared by features; it can't import them."),
  layer(["src/components/ui/**"], ["@/app/*", "@/features/*", "@/components/tournament/*"], "ui components are generic: no tournament logic, features or routes."),
  layer(["src/lib/**"], ["@/app/*", "@/features/*", "@/components/*", "react", "react-dom", "next", "next/*"], "lib is pure logic: no React, Next or UI imports."),
];
