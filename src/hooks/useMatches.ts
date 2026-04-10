"use client";

import { startTransition, useEffect, useState } from "react";

import { deleteMatch as dbDeleteMatch, getActiveMatch, getFinishedMatches } from "@/lib/db";
import type { Match } from "@/lib/types";

export function useMatches() {
  const [activeMatch, setActiveMatch] = useState<Match | null>(null);
  const [finishedMatches, setFinishedMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);

  async function refresh() {
    const [nextActiveMatch, nextFinishedMatches] = await Promise.all([
      getActiveMatch(),
      getFinishedMatches(),
    ]);

    startTransition(() => {
      setActiveMatch(nextActiveMatch);
      setFinishedMatches(nextFinishedMatches);
      setLoading(false);
    });
  }

  useEffect(() => {
    let cancelled = false;

    async function loadMatches() {
      const [nextActiveMatch, nextFinishedMatches] = await Promise.all([
        getActiveMatch(),
        getFinishedMatches(),
      ]);

      if (cancelled) {
        return;
      }

      startTransition(() => {
        setActiveMatch(nextActiveMatch);
        setFinishedMatches(nextFinishedMatches);
        setLoading(false);
      });
    }

    void loadMatches();

    return () => {
      cancelled = true;
    };
  }, []);

  async function deleteMatch(id: number) {
    await dbDeleteMatch(id);
    await refresh();
  }

  return {
    activeMatch,
    finishedMatches,
    loading,
    refresh,
    deleteMatch,
  };
}
