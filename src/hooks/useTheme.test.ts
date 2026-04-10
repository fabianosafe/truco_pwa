import { act, renderHook, waitFor } from "@testing-library/react";

import { useTheme } from "@/hooks/useTheme";

function mockMatchMedia(matches: boolean) {
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    value: vi.fn().mockImplementation(() => ({
      matches,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
      media: "(prefers-color-scheme: dark)",
      onchange: null,
    })),
  });
}

describe("useTheme", () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.className = "";
    mockMatchMedia(false);
  });

  it("reads the saved theme from localStorage and applies the class", async () => {
    localStorage.setItem("truco-pwa-theme", "dark");

    const { result } = renderHook(() => useTheme());

    await waitFor(() => {
      expect(result.current.theme).toBe("dark");
    });

    expect(document.documentElement.classList.contains("dark")).toBe(true);
  });

  it("falls back to the system preference and persists toggles", async () => {
    mockMatchMedia(true);

    const { result } = renderHook(() => useTheme());

    await waitFor(() => {
      expect(result.current.theme).toBe("dark");
    });

    act(() => {
      result.current.toggleTheme();
    });

    expect(result.current.theme).toBe("light");
    expect(localStorage.getItem("truco-pwa-theme")).toBe("light");
    expect(document.documentElement.classList.contains("dark")).toBe(false);
  });
});
