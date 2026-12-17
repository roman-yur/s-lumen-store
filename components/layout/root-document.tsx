import { fontDisplay, fontSans } from "@/app/fonts";

export function RootDocument({
  lang,
  children,
}: Readonly<{ lang: string; children: React.ReactNode }>) {
  return (
    <html
      lang={lang}
      className={`${fontSans.variable} ${fontDisplay.variable}`}
    >
      <body className="font-sans">{children}</body>
    </html>
  );
}
