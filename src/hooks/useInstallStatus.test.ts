import { act, renderHook, waitFor } from "@testing-library/react";

import { getInstallGateState, useInstallStatus } from "@/hooks/useInstallStatus";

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
    localStorage.clear();
    mockMatchMedia(false);
    Object.defineProperty(navigator, "standalone", {
      configurable: true,
      value: false,
    });
    Object.defineProperty(navigator, "getInstalledRelatedApps", {
      configurable: true,
      value: vi.fn().mockResolvedValue([]),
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

  it("detects when the related web app is already installed", async () => {
    Object.defineProperty(navigator, "getInstalledRelatedApps", {
      configurable: true,
      value: vi.fn().mockResolvedValue([
        {
          platform: "webapp",
          id: "/",
          url: "/manifest.webmanifest",
        },
      ]),
    });

    const { result } = renderHook(() => useInstallStatus());

    await waitFor(() => {
      expect(result.current.canOpenInstalledApp).toBe(true);
    });

    expect(result.current.canInstall).toBe(false);
  });

  it("marks the app as installed after the appinstalled event fires", async () => {
    const { result } = renderHook(() => useInstallStatus());

    act(() => {
      window.dispatchEvent(new Event("appinstalled"));
    });

    await waitFor(() => {
      expect(result.current.canOpenInstalledApp).toBe(true);
    });
  });
});

describe("getInstallGateState", () => {
  it("does not block the app during development", () => {
    expect(
      getInstallGateState({
        isStandalone: false,
        platform: "android",
        nodeEnv: "development",
      }),
    ).toBe(false);
  });

  it("does not block desktop browsers in production", () => {
    expect(
      getInstallGateState({
        isStandalone: false,
        platform: "other",
        nodeEnv: "production",
      }),
    ).toBe(false);
  });

  it("keeps the install gate for mobile browsers in production", () => {
    expect(
      getInstallGateState({
        isStandalone: false,
        platform: "ios",
        nodeEnv: "production",
      }),
    ).toBe(true);
  });
});
