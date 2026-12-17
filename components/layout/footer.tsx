import { useTranslations } from "next-intl";
import { NavLink, focusRing } from "@/components/layout/nav-link";
import { Link } from "@/lib/i18n/navigation";
import { LEGAL_NAV } from "@/lib/site/navigation";
import type { SiteSettings } from "@/lib/site/settings";
import { cn } from "@/lib/utils";

const PLATFORM_LABELS: Record<string, string> = {
  instagram: "Instagram",
  pinterest: "Pinterest",
  tiktok: "TikTok",
  facebook: "Facebook",
};

export function Footer({
  settings,
  year = new Date().getFullYear(),
}: {
  settings: SiteSettings;
  year?: number;
}) {
  const t = useTranslations();
  return (
    <footer className="border-t border-border bg-muted">
      <div className="mx-auto grid w-full max-w-7xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-3 lg:px-8">
        <div className="space-y-3">
          <p className="font-display text-xl font-semibold">
            {settings.shopName}
          </p>
          {settings.contactEmail && (
            <p className="text-sm">
              <a
                href={`mailto:${settings.contactEmail}`}
                className={cn(focusRing, "rounded-sm underline")}
              >
                {settings.contactEmail}
              </a>
            </p>
          )}
          {settings.socialLinks.length > 0 && (
            <ul className="flex flex-wrap gap-4 text-sm">
              {settings.socialLinks.map((link) => (
                <li key={link.url}>
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cn(focusRing, "rounded-sm underline")}
                  >
                    {PLATFORM_LABELS[link.platform] ?? link.platform}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
        <nav aria-label={t("nav.legal")}>
          <ul className="space-y-2 text-sm">
            {LEGAL_NAV.map((item) => (
              <li key={item.href}>
                <NavLink
                  href={item.href}
                  className="inline-block py-1 hover:underline"
                  activeClassName="font-semibold underline"
                >
                  {t(`nav.${item.labelKey}`)}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <p className="text-sm text-muted-foreground">
          {t("footer.paymentNote")}{" "}
          <Link
            href="/shipping-payment"
            className={cn(focusRing, "rounded-sm text-foreground underline")}
          >
            {t("footer.shippingLink")}
          </Link>
        </p>
      </div>
      <div className="border-t border-border py-4 text-center text-sm text-muted-foreground">
        © {year} {settings.shopName}
      </div>
    </footer>
  );
}
