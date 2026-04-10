import { render, screen } from "@testing-library/react";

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
      platform: "android",
      instructions: "",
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
      platform: "android",
      instructions: "Use o botao instalar",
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
});
