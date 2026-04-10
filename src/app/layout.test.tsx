import { render, screen } from "@testing-library/react";

import RootLayout from "@/app/layout";

vi.mock("next/font/google", () => ({
  Chivo: () => ({ variable: "font-body" }),
  Teko: () => ({ variable: "font-display" }),
}));

vi.mock("next/script", () => ({
  default: ({
    id,
    src,
    strategy,
  }: {
    id?: string;
    src?: string;
    strategy?: string;
  }) => (
    <div data-testid="theme-script" data-id={id} data-src={src} data-strategy={strategy} />
  ),
}));

vi.mock("@/components/Header", () => ({
  Header: () => <div>Header</div>,
}));

vi.mock("@/components/InstallGate", () => ({
  InstallGate: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

describe("RootLayout", () => {
  it("loads the theme boot file through next/script before hydration", () => {
    const { container } = render(
      <RootLayout>
        <div>Conteudo</div>
      </RootLayout>,
    );

    expect(screen.getByTestId("theme-script")).toHaveAttribute("data-id", "theme-boot");
    expect(screen.getByTestId("theme-script")).toHaveAttribute("data-src", "/theme-boot.js");
    expect(screen.getByTestId("theme-script")).toHaveAttribute(
      "data-strategy",
      "beforeInteractive",
    );
    expect(container.querySelector("body > script")).toBeNull();
  });
});
