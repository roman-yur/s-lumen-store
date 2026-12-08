import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Container } from "@/components/ui/container";

afterEach(cleanup);

describe("Container", () => {
  it("centers content with a max width and horizontal padding", () => {
    const { container } = render(<Container>Inhalt</Container>);
    const div = container.firstElementChild;
    expect(div?.className).toContain("mx-auto");
    expect(div?.className).toContain("max-w-7xl");
    expect(div?.className).toContain("px-4");
    expect(div?.textContent).toBe("Inhalt");
  });

  it("merges custom class names", () => {
    const { container } = render(
      <Container className="py-8">Inhalt</Container>,
    );
    expect(container.firstElementChild?.className).toContain("py-8");
  });
});
