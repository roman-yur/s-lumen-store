import { readFile } from "node:fs/promises";
import path from "node:path";

export type LegalBlock =
  { type: "heading"; text: string } | { type: "paragraph"; text: string };

/** Minimal parser for the legal .mdx files: `# ` headings and blank-line separated paragraphs. */
export function parseLegalText(source: string): LegalBlock[] {
  return source
    .split(/\n\s*\n/)
    .map((chunk) => chunk.trim())
    .filter(Boolean)
    .map((chunk): LegalBlock =>
      chunk.startsWith("# ")
        ? { type: "heading", text: chunk.slice(2).trim() }
        : { type: "paragraph", text: chunk.replace(/\s*\n\s*/g, " ") },
    );
}

export async function loadLegalText(slug: string): Promise<LegalBlock[]> {
  const file = path.join(process.cwd(), "content", "legal", `${slug}.mdx`);
  return parseLegalText(await readFile(file, "utf8"));
}
