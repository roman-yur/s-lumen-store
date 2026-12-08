import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Badge } from "@/components/ui/badge";

afterEach(cleanup);

describe("Badge", () => {
  it("renders the neutral variant by default", () => {
    render(<Badge>Standard</Badge>);
    const badge = screen.getByText("Standard");
    expect(badge.className).toContain("bg-muted");
    expect(badge.className).toContain("text-muted-foreground");
  });

  it("renders the neu variant", () => {
    render(<Badge variant="neu">Neu</Badge>);
    const badge = screen.getByText("Neu");
    expect(badge.className).toContain("bg-primary");
  });

  it("renders the bestseller variant", () => {
    render(<Badge variant="bestseller">Bestseller</Badge>);
    const badge = screen.getByText("Bestseller");
    expect(badge.className).toContain("bg-accent");
    expect(badge.className).toContain("text-accent-foreground");
  });

  it("renders the limitiert variant as an outlined badge", () => {
    render(<Badge variant="limitiert">Limitiert</Badge>);
    const badge = screen.getByText("Limitiert");
    expect(badge.className).toContain("border-accent");
    expect(badge.className).toContain("text-accent");
  });
});
