import { HOME_CONTENT } from "@/content/home";

export function TrustBar() {
  return (
    <section aria-label="Unsere Versprechen" className="bg-muted py-4">
      <ul className="mx-auto grid max-w-7xl grid-cols-2 gap-3 text-center text-sm font-medium text-foreground md:grid-cols-4">
        {HOME_CONTENT.trust.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </section>
  );
}
