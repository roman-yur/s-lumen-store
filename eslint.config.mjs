import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier/flat";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  prettier,
  {
    // Internal links, redirects and path hooks come from lib/i18n/navigation.ts.
    files: ["**/*.{ts,tsx,js,mjs}"],
    ignores: ["lib/i18n/navigation.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: [
            {
              name: "next/link",
              message:
                "Use Link from '@/lib/i18n/navigation' for internal links.",
            },
            {
              name: "next/navigation",
              importNames: [
                "redirect",
                "permanentRedirect",
                "usePathname",
                "useRouter",
              ],
              message:
                "Use redirect/usePathname/useRouter from '@/lib/i18n/navigation'.",
            },
          ],
        },
      ],
    },
  },
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "design-reference/**",
    "playwright-report/**",
    "test-results/**",
  ]),
]);
