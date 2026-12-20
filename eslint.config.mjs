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

/**
 * Design tokens (CLAUDE.md "Design system"): outside components/ui, class strings may use only token names.
 * Flags one-off values (`w-[92px]`), raw palette colours (`bg-white`, `text-red-600`) and Tailwind's default
 * type/radius/tracking scales (`text-sm`, `rounded-lg`, `tracking-widest`), which have token names instead.
 */
const RAW_STYLE = new RegExp(
  [
    String.raw`(^|\s)[\w:./-]*-\[`,
    String.raw`(^|\s)[\w:]*(text|bg|border|outline|ring|fill|stroke|decoration|from|to|via|shadow)-(white|black|slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)(\b|-)`,
    String.raw`(^|\s)[\w:]*text-(xs|sm|lg|\d?xl)(\s|$)`,
    String.raw`(^|\s)[\w:]*rounded(-[trbl]{1,2})?-(sm|md|lg|\d?xl)(\s|$)`,
    String.raw`(^|\s)[\w:]*tracking-(tighter|tight|wide|wider|widest)(\s|$)`,
  ].join("|"),
);
const tokens = {
  rules: {
    "only-tokens": {
      meta: { type: "problem", schema: [] },
      create(context) {
        const check = (node, text) => {
          const m = typeof text === "string" && text.match(RAW_STYLE);
          if (m) context.report({ node, message: `"${m[0].trim()}" is not a design token: use a token or a components/ui block (CLAUDE.md "Design system").` });
        };
        return { Literal: (n) => check(n, n.value), TemplateElement: (n) => check(n, n.value.cooked) };
      },
    },
  },
};

export default [
  { ignores: [".next/**", ".next-e2e/**", "node_modules/**", "data/**", "playwright-report/**", "test-results/**", "*.config.js", "*.config.mjs"] },
  ...nextVitals,
  ...nextTypescript,
  { files: ["src/**"], rules: { "no-console": "error" } },
  layer(["src/app/**"], [], ""),
  layer(["src/features/**"], ["@/app/*", "@/features/*"], "Features don't import routes or other features; move shared parts to components/ or lib/."),
  layer(["src/components/tournament/**"], ["@/app/*", "@/features/*", "@/components/saved/*"], "components/tournament is shared by features; it can't import them or the saved list (pass data in props)."),
  layer(["src/components/saved/**"], ["@/app/*", "@/features/*", "@/components/tournament/*"], "components/saved holds the JoJo's list data hooks; it can't import features or tournament UI."),
  layer(["src/components/ui/**"], ["@/app/*", "@/features/*", "@/components/tournament/*"], "ui components are generic: no tournament logic, features or routes."),
  layer(["src/lib/**"], ["@/app/*", "@/features/*", "@/components/*", "react", "react-dom", "next", "next/*"], "lib is pure logic: no React, Next or UI imports."),
  {
    files: ["src/app/**/*.tsx", "src/features/**/*.tsx", "src/components/tournament/**/*.tsx", "src/components/saved/**/*.tsx"],
    ignores: ["src/**/__tests__/**"],
    plugins: { tokens },
    rules: { "tokens/only-tokens": "error" },
  },
];
