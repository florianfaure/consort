import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import jsxA11y from "eslint-plugin-jsx-a11y";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // eslint-config-next already registers the jsx-a11y plugin instance;
  // re-declaring it via jsxA11y.flatConfigs.recommended would conflict
  // ("Cannot redefine plugin"), so only the rules are merged in here.
  {
    name: "jsx-a11y/recommended",
    rules: jsxA11y.flatConfigs.recommended.rules,
  },
  // What ships to users must run in any React + Tailwind project (Vite, Remix, Astro…),
  // not only in Next.js. Next is the docs site, never a dependency of a component.
  {
    name: "consort/registry-is-framework-agnostic",
    files: ["registry/**/*.{ts,tsx}"],
    rules: {
      // next/image is out of reach here: a plain <img> is the right element.
      "@next/next/no-img-element": "off",
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["next", "next/*"],
              message:
                "Registry items must not depend on Next.js: they are copied into Vite, Remix and Astro projects too.",
            },
            {
              group: ["@/app/*", "@/content/*"],
              message: "Registry items must not import from the docs site.",
            },
          ],
        },
      ],
    },
  },
  // packages/ hold their own projects, with their own config: the consortui CLI and MCP.
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    ".claude/**",
    ".wrangler/**",
    "packages/**",
  ]),
]);

export default eslintConfig;
