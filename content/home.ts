export const HOME_CONTENT = {
  hero: {
    title: "Kerzen und Duftsäckchen, handgemacht mit Liebe",
    subtitle:
      "Kleine Auszeiten für zuhause: sorgfältig gegossen, liebevoll verpackt und mit Düften, die bleiben.",
    cta: { label: "Kerzen entdecken", href: "/kerzen" },
    imageAlt: "Sasha Lumen Logo",
  },
  trust: [
    "Handgemacht in Deutschland",
    "Versand in 2–3 Werktagen",
    "14 Tage Widerrufsrecht",
    "Sichere Zahlung mit Stripe",
  ],
  story: {
    title: "Unsere Geschichte",
    paragraphs: [
      "Sasha Lumen begann mit einem Küchentisch, etwas Wachs und der Idee, Zuhause ein Stück wärmer zu machen.",
      "Jede Kerze und jedes Duftsäckchen wird in kleinen Mengen von Hand gefertigt, mit Sorgfalt für Details und Düfte.",
    ],
  },
  benefits: {
    title: "Darum Sasha Lumen",
    items: [
      {
        title: "Handgegossen",
        text: "Jede Kerze entsteht in kleinen Chargen von Hand.",
      },
      {
        title: "Besondere Düfte",
        text: "Ausgewählte Duftnoten für jede Stimmung und Jahreszeit.",
      },
      {
        title: "Schön verpackt",
        text: "Geschenkfertig verpackt, damit Freude sofort ankommt.",
      },
    ],
  },
  scentGuide: {
    title: "Dein Duftguide",
    subtitle: "Finde die Duftrichtung, die zu dir passt.",
    items: [
      { title: "Warm & gemütlich", notes: "Vanille, Zimt, Tonkabohne" },
      { title: "Frisch & leicht", notes: "Zitrus, Bergamotte, Minze" },
      { title: "Blumig & weich", notes: "Lavendel, Rose, Jasmin" },
      { title: "Holzig & ruhig", notes: "Zeder, Sandelholz, Moos" },
    ],
  },
  gift: {
    title: "Das passende Geschenk",
    text: "Unsere Geschenksets sind liebevoll zusammengestellt und sofort verschenkbar.",
    cta: { label: "Geschenksets ansehen", href: "/geschenksets" },
  },
  newsletter: {
    title: "Newsletter",
    text: "Bald erfährst du hier als Erste:r von neuen Düften und Aktionen.",
  },
} as const;
