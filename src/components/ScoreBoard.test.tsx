import { fireEvent, render, screen } from "@testing-library/react";

import { ScoreBoard } from "@/components/ScoreBoard";
import type { Match } from "@/lib/types";

const match: Match = {
  id: 7,
  teamA: {
    player1: "Ana",
    player2: "Carlos",
  },
  teamB: {
    player1: "Bruno",
    player2: "Duda",
  },
  scoreA: 0,
  scoreB: 12,
  winner: "B",
  startedAt: "2026-04-10T12:00:00.000Z",
  finishedAt: "2026-04-10T12:10:00.000Z",
};

describe("ScoreBoard", () => {
  it("renders team names and disables score actions at the boundaries", () => {
    const onScoreChange = vi.fn();

    render(
      <ScoreBoard
        match={match}
        teamAStats={{ key: "ana+carlos", player1: "Ana", player2: "Carlos", matches: 8, wins: 5 }}
        teamBStats={{ key: "bruno+duda", player1: "Bruno", player2: "Duda", matches: 4, wins: 2 }}
        onScoreChange={onScoreChange}
      />,
    );

    expect(screen.getByText("Ana e Carlos")).toBeInTheDocument();
    expect(screen.getByText("Bruno e Duda")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Diminuir Dupla A" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Somar para Dupla B" })).toBeDisabled();
  });

  it("dispatches score changes for enabled controls", () => {
    const onScoreChange = vi.fn();

    render(
      <ScoreBoard
        match={{ ...match, scoreA: 5, scoreB: 3, winner: null, finishedAt: null }}
        teamAStats={null}
        teamBStats={null}
        onScoreChange={onScoreChange}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Somar para Dupla A" }));
    fireEvent.click(screen.getByRole("button", { name: "Diminuir Dupla B" }));

    expect(onScoreChange).toHaveBeenNthCalledWith(1, "A", 1);
    expect(onScoreChange).toHaveBeenNthCalledWith(2, "B", -1);
  });

  it("uses a compact two-column scoreboard layout by default", () => {
    const onScoreChange = vi.fn();

    render(
      <ScoreBoard
        match={{ ...match, scoreA: 5, scoreB: 3, winner: null, finishedAt: null }}
        teamAStats={null}
        teamBStats={null}
        onScoreChange={onScoreChange}
      />,
    );

    expect(screen.getByTestId("scoreboard-grid")).toHaveClass("grid-cols-2");
  });
});
