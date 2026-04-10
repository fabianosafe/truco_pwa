import { fireEvent, render, screen } from "@testing-library/react";

import { InstallGate } from "@/components/InstallGate";

vi.mock("@/hooks/useInstallStatus", () => ({
  useInstallStatus: vi.fn(),
}));

const mockedUseInstallStatus = vi.mocked(
  await import("@/hooks/useInstallStatus").then((module) => module.useInstallStatus),
);

describe("InstallGate", () => {
  it("renders the application when already installed", () => {
    mockedUseInstallStatus.mockReturnValue({
      isStandalone: true,
      canInstall: false,
      canOpenInstalledApp: false,
      shouldBlock: false,
      platform: "android",
      instructions: "",
      openInstalledApp: vi.fn(),
      promptInstall: vi.fn(),
    });

    render(
      <InstallGate>
        <div>Conteudo liberado</div>
      </InstallGate>,
    );

    expect(screen.getByText("Conteudo liberado")).toBeInTheDocument();
  });

  it("shows install guidance when the app is not standalone", () => {
    mockedUseInstallStatus.mockReturnValue({
      isStandalone: false,
      canInstall: true,
      canOpenInstalledApp: false,
      shouldBlock: true,
      platform: "android",
      instructions: "Use o botao instalar",
      openInstalledApp: vi.fn(),
      promptInstall: vi.fn(),
    });

    render(
      <InstallGate>
        <div>Conteudo liberado</div>
      </InstallGate>,
    );

    expect(screen.getByText("Instale o Truco PWA para jogar")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Instalar aplicativo" })).toBeInTheDocument();
    expect(screen.queryByText("Conteudo liberado")).not.toBeInTheDocument();
  });

  it("renders the application when browser mode is allowed", () => {
    mockedUseInstallStatus.mockReturnValue({
      isStandalone: false,
      canInstall: false,
      canOpenInstalledApp: false,
      shouldBlock: false,
      platform: "other",
      instructions: "",
      openInstalledApp: vi.fn(),
      promptInstall: vi.fn(),
    });

    render(
      <InstallGate>
        <div>Conteudo liberado</div>
      </InstallGate>,
    );

    expect(screen.getByText("Conteudo liberado")).toBeInTheDocument();
    expect(screen.queryByText("Instale o Truco PWA para jogar")).not.toBeInTheDocument();
  });

  it("shows an open-app action when the app is already installed", () => {
    const openInstalledApp = vi.fn();

    mockedUseInstallStatus.mockReturnValue({
      isStandalone: false,
      canInstall: false,
      canOpenInstalledApp: true,
      shouldBlock: true,
      platform: "android",
      instructions: "Aplicativo já instalado.",
      openInstalledApp,
      promptInstall: vi.fn(),
    });

    render(
      <InstallGate>
        <div>Conteudo liberado</div>
      </InstallGate>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Abrir aplicativo" }));

    expect(openInstalledApp).toHaveBeenCalledTimes(1);
  });
});
