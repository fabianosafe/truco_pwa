"use client";

import { startTransition, useEffect, useMemo, useState } from "react";

import { addPlayer, deletePlayer as dbDeletePlayer, getAllPlayers } from "@/lib/db";
import type { Player } from "@/lib/types";
import { normalizeName } from "@/lib/utils";

export function usePlayers() {
  const [players, setPlayers] = useState<Player[]>([]);
  const [loading, setLoading] = useState(true);

  async function refresh() {
    const nextPlayers = await getAllPlayers();

    startTransition(() => {
      setPlayers(nextPlayers);
      setLoading(false);
    });
  }

  useEffect(() => {
    let cancelled = false;

    async function loadPlayers() {
      const nextPlayers = await getAllPlayers();

      if (cancelled) {
        return;
      }

      startTransition(() => {
        setPlayers(nextPlayers);
        setLoading(false);
      });
    }

    void loadPlayers();

    return () => {
      cancelled = true;
    };
  }, []);

  async function ensurePlayer(name: string) {
    const player = await addPlayer(name);
    await refresh();
    return player;
  }

  const playersByName = useMemo(
    () =>
      players.map((player) => ({
        ...player,
        normalizedName: normalizeName(player.name),
      })),
    [players],
  );

  function getSuggestions(query: string) {
    const normalizedQuery = normalizeName(query);

    if (!normalizedQuery) {
      return players.slice(0, 6);
    }

    return playersByName
      .filter((player) => player.normalizedName.includes(normalizedQuery))
      .slice(0, 6)
      .map((player) => ({
        id: player.id,
        name: player.name,
      }));
  }

  async function deletePlayer(id: number) {
    await dbDeletePlayer(id);
    await refresh();
  }

  return {
    players,
    loading,
    refresh,
    ensurePlayer,
    deletePlayer,
    getSuggestions,
  };
}
