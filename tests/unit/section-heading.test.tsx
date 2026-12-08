import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { SectionHeading } from "@/components/ui/section-heading";

afterEach(cleanup);

describe("SectionHeading", () => {
  it("renders the title as an h2 by default", () => {
    render(<SectionHeading title="Unsere Kerzen" />);
    const heading = screen.getByRole("heading", {
      level: 2,
      name: "Unsere Kerzen",
    });
    expect(heading.className).toContain("font-display");
  });

  it("honours the as prop for the heading level", () => {
    render(<SectionHeading as="h1" title="Startseite" />);
    expect(
      screen.getByRole("heading", { level: 1, name: "Startseite" }),
    ).toBeTruthy();
  });

  it("renders the subtitle when given", () => {
    render(
      <SectionHeading title="Kerzen" subtitle="Handgegossen in Deutschland." />,
    );
    expect(screen.getByText("Handgegossen in Deutschland.")).toBeTruthy();
  });

  it("centers content when align is center", () => {
    const { container } = render(
      <SectionHeading title="Mitte" align="center" />,
    );
    expect(container.firstElementChild?.className).toContain("text-center");
  });
});
