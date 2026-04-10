"use client";

import { startTransition, useEffect, useState } from "react";

import { getAllTeamStats } from "@/lib/db";
import type { TeamStats } from "@/lib/types";
import { normalizeName } from "@/lib/utils";

export function useTeamSuggestions() {
  const [suggestions, setSuggestions] = useState<TeamStats[]>([]);
  const [loading, setLoading] = useState(true);

  async function refresh() {
    const nextSuggestions = await getAllTeamStats();

    startTransition(() => {
      setSuggestions(nextSuggestions);
      setLoading(false);
    });
  }

  useEffect(() => {
    let cancelled = false;

    async function loadSuggestions() {
      const nextSuggestions = await getAllTeamStats();

      if (cancelled) {
        return;
      }

      startTransition(() => {
        setSuggestions(nextSuggestions);
        setLoading(false);
      });
    }

    void loadSuggestions();

    return () => {
      cancelled = true;
    };
  }, []);

  function getSuggestions(query: string) {
    const normalizedQuery = normalizeName(query);

    if (!normalizedQuery) {
      return suggestions.slice(0, 4);
    }

    return suggestions
      .filter((team) =>
        [team.player1, team.player2]
          .map(normalizeName)
          .some((name) => name.includes(normalizedQuery)),
      )
      .slice(0, 4);
  }

  return {
    suggestions,
    loading,
    refresh,
    getSuggestions,
  };
}
