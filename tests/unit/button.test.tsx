import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Button } from "@/components/ui/button";

afterEach(cleanup);

describe("Button", () => {
  it("renders the primary variant by default", () => {
    render(<Button>In den Warenkorb</Button>);
    const button = screen.getByRole("button", { name: "In den Warenkorb" });
    expect(button.className).toContain("bg-primary");
    expect(button.className).toContain("text-primary-foreground");
    expect(button.className).toContain("focus-visible:ring-2");
  });

  it("renders the secondary variant", () => {
    render(<Button variant="secondary">Mehr erfahren</Button>);
    const button = screen.getByRole("button", { name: "Mehr erfahren" });
    expect(button.className).toContain("bg-secondary");
    expect(button.className).toContain("border-border");
  });

  it("renders the ghost variant", () => {
    render(<Button variant="ghost">Zurück</Button>);
    const button = screen.getByRole("button", { name: "Zurück" });
    expect(button.className).toContain("hover:bg-muted");
  });

  it("renders all sizes", () => {
    render(
      <>
        <Button size="sm">Klein</Button>
        <Button size="lg">Groß</Button>
      </>,
    );
    expect(screen.getByRole("button", { name: "Klein" }).className).toContain(
      "h-9",
    );
    expect(screen.getByRole("button", { name: "Groß" }).className).toContain(
      "h-13",
    );
  });

  it("defaults to type button and keeps disabled state", () => {
    render(<Button disabled>Nicht verfügbar</Button>);
    const button = screen.getByRole("button", { name: "Nicht verfügbar" });
    expect(button).toHaveProperty("type", "button");
    expect(button).toHaveProperty("disabled", true);
    expect(button.className).toContain("disabled:opacity-50");
  });

  it("merges custom class names", () => {
    render(<Button className="w-full">Absenden</Button>);
    expect(
      screen.getByRole("button", { name: "Absenden" }).className,
    ).toContain("w-full");
  });
});
