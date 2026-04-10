import { act, renderHook, waitFor } from "@testing-library/react";

import { useInstallStatus } from "@/hooks/useInstallStatus";

function mockMatchMedia(matches: boolean) {
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: query === "(display-mode: standalone)" ? matches : false,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
      media: query,
      onchange: null,
    })),
  });
}

describe("useInstallStatus", () => {
  beforeEach(() => {
    mockMatchMedia(false);
    Object.defineProperty(navigator, "standalone", {
      configurable: true,
      value: false,
    });
    Object.defineProperty(window.navigator, "userAgent", {
      configurable: true,
      value:
        "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122 Mobile Safari/537.36",
    });
  });

  it("recognizes standalone mode", async () => {
    mockMatchMedia(true);

    const { result } = renderHook(() => useInstallStatus());

    await waitFor(() => {
      expect(result.current.isStandalone).toBe(true);
    });

    expect(result.current.platform).toBe("android");
    expect(result.current.canInstall).toBe(false);
  });

  it("captures the install prompt event and can invoke it", async () => {
    const prompt = vi.fn().mockResolvedValue(undefined);
    const installEvent = new Event("beforeinstallprompt") as Event & {
      prompt: () => Promise<void>;
      userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
      preventDefault: () => void;
    };

    installEvent.prompt = prompt;
    installEvent.userChoice = Promise.resolve({
      outcome: "accepted",
      platform: "web",
    });

    const preventDefault = vi.spyOn(installEvent, "preventDefault");
    const { result } = renderHook(() => useInstallStatus());

    act(() => {
      window.dispatchEvent(installEvent);
    });

    await waitFor(() => {
      expect(result.current.canInstall).toBe(true);
    });

    await act(async () => {
      await result.current.promptInstall();
    });

    expect(preventDefault).toHaveBeenCalled();
    expect(prompt).toHaveBeenCalledTimes(1);
    expect(result.current.canInstall).toBe(false);
  });
});
