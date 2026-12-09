import { AnnouncementBar } from "@/components/layout/announcement-bar";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { getSiteSettings } from "@/lib/site/settings";

export async function SiteShell({ children }: { children: React.ReactNode }) {
  const settings = await getSiteSettings();
  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground focus:outline-none focus:ring-2 focus:ring-ring"
      >
        Zum Inhalt springen
      </a>
      <AnnouncementBar
        text={settings.announcementText}
        freeShippingThreshold={settings.freeShippingThreshold}
      />
      <Header
        shopName={settings.shopName}
        shopDescription={settings.shopDescription}
      />
      <main
        id="main"
        tabIndex={-1}
        className="flex-1 px-4 py-10 sm:px-6 lg:px-8"
      >
        {children}
      </main>
      <Footer settings={settings} />
    </div>
  );
}
