"use client";

import { startTransition, useEffect, useState } from "react";

import { MAX_SCORE } from "@/lib/constants";
import {
  finishMatch,
  getMatchById,
  getTeamStats,
  updateMatchScore,
  updateTeamStats,
} from "@/lib/db";
import type { Match, TeamStats } from "@/lib/types";
import { buildTeamKey, clampScore } from "@/lib/utils";

type TeamSide = "A" | "B";

interface MatchState {
  match: Match | null;
  teamAStats: TeamStats | null;
  teamBStats: TeamStats | null;
}

export function useMatch(matchId: number) {
  const [state, setState] = useState<MatchState>({
    match: null,
    teamAStats: null,
    teamBStats: null,
  });
  const [loading, setLoading] = useState(true);

  async function refresh() {
    const nextMatch = await getMatchById(matchId);

    if (!nextMatch) {
      startTransition(() => {
        setState({
          match: null,
          teamAStats: null,
          teamBStats: null,
        });
        setLoading(false);
      });
      return;
    }

    const [teamAStats, teamBStats] = await Promise.all([
      getTeamStats(buildTeamKey(nextMatch.teamA)),
      getTeamStats(buildTeamKey(nextMatch.teamB)),
    ]);

    startTransition(() => {
      setState({
        match: nextMatch,
        teamAStats: teamAStats ?? null,
        teamBStats: teamBStats ?? null,
      });
      setLoading(false);
    });
  }

  useEffect(() => {
    let cancelled = false;

    async function loadMatch() {
      const nextMatch = await getMatchById(matchId);

      if (!nextMatch) {
        if (cancelled) {
          return;
        }

        startTransition(() => {
          setState({
            match: null,
            teamAStats: null,
            teamBStats: null,
          });
          setLoading(false);
        });
        return;
      }

      const [nextTeamAStats, nextTeamBStats] = await Promise.all([
        getTeamStats(buildTeamKey(nextMatch.teamA)),
        getTeamStats(buildTeamKey(nextMatch.teamB)),
      ]);

      if (cancelled) {
        return;
      }

      startTransition(() => {
        setState({
          match: nextMatch,
          teamAStats: nextTeamAStats ?? null,
          teamBStats: nextTeamBStats ?? null,
        });
        setLoading(false);
      });
    }

    void loadMatch();

    return () => {
      cancelled = true;
    };
  }, [matchId]);

  async function updateScore(team: TeamSide, delta: number) {
    if (!state.match || state.match.winner) {
      return null;
    }

    const nextScoreA =
      team === "A" ? clampScore(state.match.scoreA + delta) : state.match.scoreA;
    const nextScoreB =
      team === "B" ? clampScore(state.match.scoreB + delta) : state.match.scoreB;

    const updated = await updateMatchScore(state.match.id!, nextScoreA, nextScoreB);

    if (updated.scoreA === MAX_SCORE || updated.scoreB === MAX_SCORE) {
      const winner: TeamSide = updated.scoreA === MAX_SCORE ? "A" : "B";

      await finishMatch(updated.id!, winner);
      await Promise.all([
        updateTeamStats(updated.teamA, winner === "A"),
        updateTeamStats(updated.teamB, winner === "B"),
      ]);
    }

    await refresh();
    return updated;
  }

  return {
    ...state,
    loading,
    refresh,
    updateScore,
  };
}
