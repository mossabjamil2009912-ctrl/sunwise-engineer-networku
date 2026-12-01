import { describe, expect, it } from "vitest";
import { canvasSize, fitDocument } from "@/lib/customer-flow/document-view";
import { applyTheme, getTheme, setTheme, THEME_BOOT } from "@/lib/theme";

describe("daylight-only presentation", () => {
  it("ignores a previously saved dark choice", () => {
    localStorage.setItem("acts-theme", "dark");
    expect(getTheme()).toBe("light");
    applyTheme("dark");
    expect(document.documentElement.classList.contains("light")).toBe(true);
    expect(document.documentElement.classList.contains("dark")).toBe(false);
  });
  it("persists daylight even when a legacy caller requests dark mode", () => {
    setTheme("dark");
    expect(localStorage.getItem("acts-theme")).toBe("light");
  });
  it("first-paint startup replaces a saved dark choice", () => {
    localStorage.setItem("acts-theme", "dark");
    document.documentElement.className = "dark";
    new Function(THEME_BOOT)();
    expect(document.documentElement.className).toBe("light");
    expect(localStorage.getItem("acts-theme")).toBe("light");
  });
});

describe("document fitting and sharp rendering", () => {
  it("fits page width to the available reading area", () => {
    expect(fitDocument({ width: 840, height: 1120 }, { width: 336, height: 500 }, "width")).toBe(0.4);
  });
  it("fits a full page without cropping tall or wide documents", () => {
    expect(fitDocument({ width: 840, height: 1120 }, { width: 336, height: 280 }, "page")).toBe(0.25);
    expect(fitDocument({ width: 1200, height: 600 }, { width: 300, height: 500 }, "page")).toBe(0.25);
  });
  it("raises canvas resolution when the document is enlarged", () => {
    const small = canvasSize(595, 842, 1, 2);
    const large = canvasSize(595, 842, 2, 2);
    expect(large.width).toBeGreaterThan(small.width);
    expect(large.height).toBeGreaterThan(small.height);
  });
  it("caps rendering memory for large pages at maximum zoom", () => {
    const resolution = canvasSize(2400, 4000, 5, 3);
    expect(resolution.width * resolution.height).toBeLessThanOrEqual(8_000_000);
    expect(Math.max(resolution.width, resolution.height)).toBeLessThanOrEqual(8000);
  });
});