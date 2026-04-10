import { deleteDB, openDB, type DBSchema, type IDBPDatabase } from "idb";

import {
  DB_NAME,
  DB_VERSION,
  MATCHES_STORE,
  MATCHES_WINNER_INDEX,
  PLAYERS_NAME_INDEX,
  PLAYERS_STORE,
  TEAM_STATS_STORE,
} from "@/lib/constants";
import type { Match, Player, StoredPlayer, Team, TeamStats } from "@/lib/types";
import { buildTeamKey, clampScore, formatPlayerName, normalizeName, sortTeamPlayers } from "@/lib/utils";

interface TrucoDB extends DBSchema {
  players: {
    key: number;
    value: StoredPlayer;
    indexes: {
      normalizedName: string;
    };
  };
  matches: {
    key: number;
    value: Match;
    indexes: {
      winner: string;
    };
  };
  teamStats: {
    key: string;
    value: TeamStats;
  };
}

let dbPromise: Promise<IDBPDatabase<TrucoDB>> | null = null;

function getDB() {
  if (!dbPromise) {
    dbPromise = openDB<TrucoDB>(DB_NAME, DB_VERSION, {
      upgrade(database) {
        if (!database.objectStoreNames.contains(PLAYERS_STORE)) {
          const players = database.createObjectStore(PLAYERS_STORE, {
            keyPath: "id",
            autoIncrement: true,
          });
          players.createIndex(PLAYERS_NAME_INDEX, "normalizedName", { unique: true });
        }

        if (!database.objectStoreNames.contains(MATCHES_STORE)) {
          const matches = database.createObjectStore(MATCHES_STORE, {
            keyPath: "id",
            autoIncrement: true,
          });
          matches.createIndex(MATCHES_WINNER_INDEX, "winner");
        }

        if (!database.objectStoreNames.contains(TEAM_STATS_STORE)) {
          database.createObjectStore(TEAM_STATS_STORE, {
            keyPath: "key",
          });
        }
      },
    });
  }

  return dbPromise;
}

function toPlayer(record: StoredPlayer): Player {
  return {
    id: record.id,
    name: record.name,
  };
}

function assertName(value: string) {
  const display = formatPlayerName(value);

  if (!display) {
    throw new Error("Player name is required");
  }

  return display;
}

export async function addPlayer(name: string) {
  const database = await getDB();
  const displayName = assertName(name);
  const normalizedName = normalizeName(displayName);
  const transaction = database.transaction(PLAYERS_STORE, "readwrite");
  const store = transaction.objectStore(PLAYERS_STORE);
  const existing = await store.index(PLAYERS_NAME_INDEX).get(normalizedName);

  if (existing) {
    await transaction.done;
    return toPlayer(existing);
  }

  const id = await store.add({
    name: displayName,
    normalizedName,
  });

  await transaction.done;

  return {
    id,
    name: displayName,
  };
}

export async function deletePlayer(id: number) {
  const database = await getDB();
  await database.delete(PLAYERS_STORE, id);
}

export async function getAllPlayers() {
  const database = await getDB();
  const players = await database.getAll(PLAYERS_STORE);

  return players
    .slice()
    .sort((left, right) => left.name.localeCompare(right.name, "pt-BR"))
    .map(toPlayer);
}

export async function createMatch(teamA: Team, teamB: Team, startedAt = new Date().toISOString()) {
  const activeMatch = await getActiveMatch();

  if (activeMatch) {
    throw new Error("There is already an active match");
  }

  const database = await getDB();
  const match: Match = {
    teamA: {
      player1: assertName(teamA.player1),
      player2: assertName(teamA.player2),
    },
    teamB: {
      player1: assertName(teamB.player1),
      player2: assertName(teamB.player2),
    },
    scoreA: 0,
    scoreB: 0,
    winner: null,
    startedAt,
    finishedAt: null,
  };

  const id = await database.add(MATCHES_STORE, match);

  return {
    ...match,
    id,
  };
}

export async function updateMatchScore(id: number, scoreA: number, scoreB: number) {
  const database = await getDB();
  const match = await database.get(MATCHES_STORE, id);

  if (!match) {
    throw new Error("Match not found");
  }

  const updated: Match = {
    ...match,
    scoreA: clampScore(scoreA),
    scoreB: clampScore(scoreB),
  };

  await database.put(MATCHES_STORE, updated);

  return updated;
}

export async function finishMatch(
  id: number,
  winner: Match["winner"],
  finishedAt = new Date().toISOString(),
) {
  const database = await getDB();
  const match = await database.get(MATCHES_STORE, id);

  if (!match) {
    throw new Error("Match not found");
  }

  const updated: Match = {
    ...match,
    winner,
    finishedAt,
  };

  await database.put(MATCHES_STORE, updated);

  return updated;
}

export async function getActiveMatch() {
  const database = await getDB();
  const matches = await database.getAll(MATCHES_STORE);

  return matches.find((match) => match.winner === null) ?? null;
}

export async function getMatchById(id: number) {
  const database = await getDB();
  return database.get(MATCHES_STORE, id);
}

export async function getFinishedMatches() {
  const database = await getDB();
  const matches = await database.getAll(MATCHES_STORE);

  return matches
    .filter((match) => match.winner !== null && match.finishedAt)
    .sort((left, right) => {
      const leftTime = left.finishedAt ? new Date(left.finishedAt).getTime() : 0;
      const rightTime = right.finishedAt ? new Date(right.finishedAt).getTime() : 0;
      return rightTime - leftTime;
    });
}

export async function updateTeamStats(team: Team, won: boolean) {
  const database = await getDB();
  const key = buildTeamKey(team);
  const [player1, player2] = sortTeamPlayers(team);
  const current = await database.get(TEAM_STATS_STORE, key);

  const nextValue: TeamStats = current
    ? {
        ...current,
        wins: current.wins + (won ? 1 : 0),
        matches: current.matches + 1,
      }
    : {
        key,
        player1,
        player2,
        wins: won ? 1 : 0,
        matches: 1,
      };

  await database.put(TEAM_STATS_STORE, nextValue);

  return nextValue;
}

export async function getTeamStats(key: string) {
  const database = await getDB();
  return database.get(TEAM_STATS_STORE, key);
}

export async function getAllTeamStats() {
  const database = await getDB();
  const stats = await database.getAll(TEAM_STATS_STORE);

  return stats.slice().sort((left, right) => {
    if (right.matches !== left.matches) {
      return right.matches - left.matches;
    }

    return right.wins - left.wins;
  });
}

export async function deleteMatch(id: number) {
  const database = await getDB();
  await database.delete(MATCHES_STORE, id);
}

export async function resetDB() {
  const current = dbPromise ? await dbPromise : null;
  current?.close();
  dbPromise = null;
  await deleteDB(DB_NAME);
}
