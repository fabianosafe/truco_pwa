import { render, screen } from "@testing-library/react";

import HistoricoPage from "@/app/historico/page";

vi.mock("@/hooks/useMatches", () => ({
  useMatches: () => ({
    finishedMatches: [],
    loading: false,
    refresh: vi.fn(),
    activeMatch: null,
  }),
}));

describe("HistoricoPage", () => {
  it("shows a visible way back to the home page", () => {
    render(<HistoricoPage />);

    expect(screen.getByRole("link", { name: "Voltar ao inicio" })).toHaveAttribute("href", "/");
  });
});
