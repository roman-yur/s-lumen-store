import { loadLegalText } from "@/lib/site/legal";

export async function LegalDocument({ slug }: { slug: string }) {
  const blocks = await loadLegalText(slug);
  return (
    <article className="mx-auto max-w-3xl space-y-4">
      {blocks.map((block, index) =>
        block.type === "heading" ? (
          <h1 key={index} className="font-display text-4xl font-semibold">
            {block.text}
          </h1>
        ) : (
          <p key={index}>{block.text}</p>
        ),
      )}
    </article>
  );
}
