import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";

export const metadata: Metadata = {
  title: "UI-Bausteine (Entwicklung)",
  robots: { index: false, follow: false },
};

function DemoSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="border-t border-border py-10">
      <h2 className="font-display text-2xl font-semibold text-foreground">
        {title}
      </h2>
      <div className="mt-6">{children}</div>
    </section>
  );
}

function StateLabel({ children }: { children: React.ReactNode }) {
  return (
    <span className="mb-2 block text-xs font-medium uppercase text-muted-foreground">
      {children}
    </span>
  );
}

export default function UiDemoPage() {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }

  return (
    <main className="py-12">
      <Container>
        <SectionHeading
          as="h1"
          title="UI-Bausteine"
          subtitle="Design-Tokens und Basiskomponenten von Sasha Lumen. Nur in der Entwicklung sichtbar."
        />

        <DemoSection title="Button">
          <div className="grid gap-8 md:grid-cols-3">
            <div>
              <StateLabel>Primär</StateLabel>
              <div className="flex flex-wrap items-center gap-4">
                <Button variant="primary">Standard</Button>
                <Button variant="primary" disabled>
                  Deaktiviert
                </Button>
              </div>
            </div>
            <div>
              <StateLabel>Sekundär</StateLabel>
              <div className="flex flex-wrap items-center gap-4">
                <Button variant="secondary">Standard</Button>
                <Button variant="secondary" disabled>
                  Deaktiviert
                </Button>
              </div>
            </div>
            <div>
              <StateLabel>Ghost</StateLabel>
              <div className="flex flex-wrap items-center gap-4">
                <Button variant="ghost">Standard</Button>
                <Button variant="ghost" disabled>
                  Deaktiviert
                </Button>
              </div>
            </div>
          </div>
          <div className="mt-8">
            <StateLabel>Größen</StateLabel>
            <div className="flex flex-wrap items-center gap-4">
              <Button size="sm">Klein</Button>
              <Button size="md">Mittel</Button>
              <Button size="lg">Groß</Button>
            </div>
          </div>
          <p className="mt-8 max-w-xl rounded-md border border-border bg-card p-4 text-sm text-muted-foreground">
            Tastaturprüfung: Die Buttons lassen sich mit der Tabulatortaste
            erreichen; ein sichtbarer Fokusring markiert den aktiven Button.
            Hover-Zustände erscheinen bei Mauszeiger über dem Button.
          </p>
        </DemoSection>

        <DemoSection title="Badge">
          <div className="flex flex-wrap items-center gap-4">
            <Badge variant="neutral">Neutral</Badge>
            <Badge variant="neu">Neu</Badge>
            <Badge variant="bestseller">Bestseller</Badge>
            <Badge variant="limitiert">Limitiert</Badge>
          </div>
        </DemoSection>

        <DemoSection title="SectionHeading">
          <div className="grid gap-10">
            <SectionHeading
              title="Unsere Kerzen"
              subtitle="Handgegossen in kleinen Chargen aus Rapswachs."
            />
            <SectionHeading
              title="Duftsäckchen"
              subtitle="Feine Düfte für Kleiderschrank und Schubladen."
              align="center"
            />
            <SectionHeading title="Nur Überschrift" />
          </div>
        </DemoSection>

        <DemoSection title="Container">
          <div className="rounded-md border border-dashed border-border bg-card p-6 text-sm text-muted-foreground">
            Inhalt innerhalb eines Containers mit zentrierter Breite und
            seitlichem Innenabstand.
          </div>
        </DemoSection>

        <DemoSection title="Farben und Schatten">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {[
              { name: "background", className: "bg-background" },
              { name: "foreground", className: "bg-foreground" },
              { name: "primary", className: "bg-primary" },
              { name: "primary-hover", className: "bg-primary-hover" },
              { name: "muted", className: "bg-muted" },
              { name: "muted-foreground", className: "bg-muted-foreground" },
              { name: "accent", className: "bg-accent" },
              { name: "border", className: "bg-border" },
            ].map((token) => (
              <div key={token.name} className="text-xs text-muted-foreground">
                <div
                  className={`h-12 rounded-md border border-border shadow-sm ${token.className}`}
                />
                <span className="mt-1 block">{token.name}</span>
              </div>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap gap-4">
            <div className="h-16 w-32 rounded-md border border-border bg-card shadow-sm" />
            <div className="h-16 w-32 rounded-md border border-border bg-card shadow-md" />
            <div className="h-16 w-32 rounded-lg border border-border bg-card shadow-md" />
          </div>
          <p className="mt-4 text-xs text-muted-foreground">
            shadow-sm, shadow-md, rounded-lg
          </p>
        </DemoSection>
      </Container>
    </main>
  );
}
