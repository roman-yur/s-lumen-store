import { createNavigation } from "next-intl/navigation";
import { routing } from "@/lib/i18n/routing";

/**
 * The only module allowed to provide internal links, redirects and path
 * hooks. Raw `next/link` and `next/navigation` redirect/usePathname are
 * blocked by ESLint (see eslint.config.mjs).
 */
export const {
  Link,
  redirect,
  permanentRedirect,
  usePathname,
  useRouter,
  getPathname,
} = createNavigation(routing);
