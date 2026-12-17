import { cleanup, fireEvent, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MobileMenu } from "@/components/layout/mobile-menu";
import { MAIN_NAV } from "@/lib/site/navigation";
import { renderWithIntl as render } from "./helpers/intl";

let pathname = "/";
vi.mock("@/lib/i18n/navigation", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/i18n/navigation")>()),
  usePathname: () => pathname,
}));

beforeEach(() => {
  pathname = "/";
});
afterEach(cleanup);

function toggle() {
  return screen.getByRole("button");
}

describe("MobileMenu", () => {
  it("starts closed with correct aria attributes", () => {
    render(<MobileMenu items={MAIN_NAV} />);
    expect(toggle().getAttribute("aria-expanded")).toBe("false");
    expect(toggle().getAttribute("aria-label")).toBe("Menü öffnen");
    const panel = document.getElementById(
      toggle().getAttribute("aria-controls") ?? "",
    );
    expect(panel).not.toBeNull();
    expect(panel?.hidden).toBe(true);
  });

  it("opens, locks scroll and focuses the first link", () => {
    render(<MobileMenu items={MAIN_NAV} />);
    fireEvent.click(toggle());
    expect(toggle().getAttribute("aria-expanded")).toBe("true");
    expect(toggle().getAttribute("aria-label")).toBe("Menü schließen");
    expect(document.body.style.overflow).toBe("hidden");
    expect(document.activeElement).toBe(
      screen.getByRole("link", { name: "Kerzen" }),
    );
  });

  it("closes on Escape, unlocks scroll and returns focus to the button", () => {
    render(<MobileMenu items={MAIN_NAV} />);
    fireEvent.click(toggle());
    fireEvent.keyDown(document, { key: "Escape" });
    expect(toggle().getAttribute("aria-expanded")).toBe("false");
    expect(document.body.style.overflow).toBe("");
    expect(document.activeElement).toBe(toggle());
  });

  it("traps focus while open", () => {
    render(<MobileMenu items={MAIN_NAV} />);
    fireEvent.click(toggle());
    const links = screen.getAllByRole("link");
    links[links.length - 1].focus();
    fireEvent.keyDown(document, { key: "Tab" });
    expect(document.activeElement).toBe(toggle());
    fireEvent.keyDown(document, { key: "Tab", shiftKey: true });
    expect(document.activeElement).toBe(links[links.length - 1]);
  });

  it("closes on route change and marks the active link", () => {
    const { rerender } = render(<MobileMenu items={MAIN_NAV} />);
    fireEvent.click(toggle());
    pathname = "/candles";
    rerender(<MobileMenu items={MAIN_NAV} />);
    expect(toggle().getAttribute("aria-expanded")).toBe("false");
    expect(
      screen
        .getByRole("link", { name: "Kerzen", hidden: true })
        .getAttribute("aria-current"),
    ).toBe("page");
  });
});
