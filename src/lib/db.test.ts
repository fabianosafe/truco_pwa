import {
  addPlayer,
  createMatch,
  finishMatch,
  getActiveMatch,
  getAllPlayers,
  getAllTeamStats,
  getFinishedMatches,
  getTeamStats,
  resetDB,
  updateMatchScore,
  updateTeamStats,
} from "@/lib/db";

describe("db", () => {
  beforeEach(async () => {
    await resetDB();
  });

  it("stores players uniquely by normalized name while preserving display casing", async () => {
    const ana = await addPlayer("  Ana   Maria ");
    const duplicate = await addPlayer("ana maria");
    const players = await getAllPlayers();

    expect(duplicate.id).toBe(ana.id);
    expect(players).toHaveLength(1);
    expect(players[0]).toMatchObject({ name: "Ana Maria" });
  });

  it("enforces a single active match", async () => {
    await createMatch(
      { player1: "Ana", player2: "Carlos" },
      { player1: "Bruno", player2: "Duda" },
    );

    await expect(
      createMatch(
        { player1: "Eva", player2: "Fabi" },
        { player1: "Guto", player2: "Hugo" },
      ),
    ).rejects.toThrow(/active match/i);
  });

  it("updates an active match score and exposes it as the current match", async () => {
    const match = await createMatch(
      { player1: "Ana", player2: "Carlos" },
      { player1: "Bruno", player2: "Duda" },
    );

    await updateMatchScore(match.id!, 5, 3);

    await expect(getActiveMatch()).resolves.toMatchObject({
      id: match.id,
      scoreA: 5,
      scoreB: 3,
      winner: null,
    });
  });

  it("finishes matches and sorts the history from newest to oldest", async () => {
    const older = await createMatch(
      { player1: "Ana", player2: "Carlos" },
      { player1: "Bruno", player2: "Duda" },
    );
    await finishMatch(older.id!, "A", "2026-04-10T10:00:00.000Z");

    const newer = await createMatch(
      { player1: "Eva", player2: "Fabi" },
      { player1: "Guto", player2: "Hugo" },
    );
    await finishMatch(newer.id!, "B", "2026-04-10T12:00:00.000Z");

    await expect(getFinishedMatches()).resolves.toMatchObject([
      { id: newer.id, winner: "B" },
      { id: older.id, winner: "A" },
    ]);
  });

  it("tracks recurring team stats", async () => {
    const team = { player1: "Carlos", player2: "Ana" };

    await updateTeamStats(team, true);
    await updateTeamStats(team, false);

    await expect(getTeamStats("ana+carlos")).resolves.toMatchObject({
      key: "ana+carlos",
      wins: 1,
      matches: 2,
      player1: "Ana",
      player2: "Carlos",
    });

    await expect(getAllTeamStats()).resolves.toMatchObject([
      { key: "ana+carlos", wins: 1, matches: 2 },
    ]);
  });
});
