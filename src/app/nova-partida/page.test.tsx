import { fireEvent, render, screen, waitFor } from "@testing-library/react";

import NovaPartidaPage from "@/app/nova-partida/page";

const push = vi.fn();
const createMatch = vi.fn();
const ensurePlayer = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push,
  }),
}));

vi.mock("@/hooks/usePlayers", () => ({
  usePlayers: () => ({
    players: [],
    loading: false,
    refresh: vi.fn(),
    ensurePlayer,
    getSuggestions: () => [],
  }),
}));

vi.mock("@/hooks/useTeamSuggestions", () => ({
  useTeamSuggestions: () => ({
    suggestions: [],
    loading: false,
    refresh: vi.fn(),
    getSuggestions: () => [],
  }),
}));

vi.mock("@/hooks/useDB", () => ({
  useDB: () => ({
    createMatch,
  }),
}));

describe("NovaPartidaPage", () => {
  beforeEach(() => {
    push.mockReset();
    createMatch.mockReset();
    ensurePlayer.mockReset();
    createMatch.mockResolvedValue({ id: 42 });
    ensurePlayer.mockResolvedValue(undefined);
  });

  it("blocks duplicate names after normalization", async () => {
    render(<NovaPartidaPage />);

    fireEvent.change(screen.getByLabelText("Jogador 1 da Dupla A"), {
      target: { value: "Ana" },
    });
    fireEvent.change(screen.getByLabelText("Jogador 2 da Dupla A"), {
      target: { value: "Carlos" },
    });
    fireEvent.change(screen.getByLabelText("Jogador 1 da Dupla B"), {
      target: { value: " ana " },
    });
    fireEvent.change(screen.getByLabelText("Jogador 2 da Dupla B"), {
      target: { value: "Duda" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Iniciar Partida" }));

    expect(await screen.findByText("Os quatro nomes precisam ser distintos.")).toBeInTheDocument();
    expect(createMatch).not.toHaveBeenCalled();
  });

  it("uses a compact two-column player layout for each team section", () => {
    render(<NovaPartidaPage />);

    expect(screen.getByTestId("team-a-fields")).toHaveClass("grid-cols-2");
    expect(screen.getByTestId("team-b-fields")).toHaveClass("grid-cols-2");
  });

  it("creates the match and redirects on valid submit", async () => {
    render(<NovaPartidaPage />);

    fireEvent.change(screen.getByLabelText("Jogador 1 da Dupla A"), {
      target: { value: "Ana" },
    });
    fireEvent.change(screen.getByLabelText("Jogador 2 da Dupla A"), {
      target: { value: "Carlos" },
    });
    fireEvent.change(screen.getByLabelText("Jogador 1 da Dupla B"), {
      target: { value: "Bruno" },
    });
    fireEvent.change(screen.getByLabelText("Jogador 2 da Dupla B"), {
      target: { value: "Duda" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Iniciar Partida" }));

    await waitFor(() => {
      expect(createMatch).toHaveBeenCalledWith(
        { player1: "Ana", player2: "Carlos" },
        { player1: "Bruno", player2: "Duda" },
      );
    });

    expect(ensurePlayer).toHaveBeenCalledTimes(4);
    expect(push).toHaveBeenCalledWith("/partida/42");
  });
});
