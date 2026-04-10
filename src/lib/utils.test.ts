import {
  buildTeamKey,
  clampScore,
  formatPlayerName,
  hasDistinctPlayerNames,
  normalizeName,
} from "@/lib/utils";

describe("utils", () => {
  it("normalizes names for comparison", () => {
    expect(normalizeName("  Ana   Maria  ")).toBe("ana maria");
  });

  it("keeps display names tidy without lowercasing them", () => {
    expect(formatPlayerName("  aNa   maria ")).toBe("aNa maria");
  });

  it("detects duplicate player names case-insensitively", () => {
    expect(
      hasDistinctPlayerNames(["Ana", "Carlos", " ana ", "Bruno"]),
    ).toBe(false);
  });

  it("builds a stable team key regardless of input order", () => {
    expect(buildTeamKey({ player1: "Carlos", player2: "Ana" })).toBe(
      "ana+carlos",
    );
    expect(buildTeamKey({ player1: "Ana", player2: "Carlos" })).toBe(
      "ana+carlos",
    );
  });

  it("clamps scores to the valid truco range", () => {
    expect(clampScore(-3)).toBe(0);
    expect(clampScore(7)).toBe(7);
    expect(clampScore(99)).toBe(12);
  });
});
