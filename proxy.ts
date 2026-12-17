import createMiddleware from "next-intl/middleware";
import { routing } from "@/lib/i18n/routing";

export default createMiddleware(routing);

export const config = {
  // Skip the Studio, API routes, Next internals, the dev demo page and static files.
  matcher: ["/((?!(?:api|studio|_next|_vercel|_dev)(?:/|$)|.*\\..*).*)"],
};
