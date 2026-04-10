"use client";

import type { TeamStats } from "@/lib/types";

interface TeamSuggestionProps {
  stats: TeamStats;
  onSelect: (stats: TeamStats) => void;
}

export function TeamSuggestion({ stats, onSelect }: TeamSuggestionProps) {
  return (
    <button
      type="button"
      onClick={() => onSelect(stats)}
      className="group rounded-[1.1rem] border border-black/10 bg-white/70 p-3 text-left transition hover:-translate-y-0.5 hover:border-amber-500/40 hover:bg-amber-500/10 dark:border-white/10 dark:bg-white/5 dark:hover:bg-amber-500/10"
    >
      <p className="font-display text-xl tracking-[0.1em] text-stone-950 dark:text-stone-50">
        {stats.player1} + {stats.player2}
      </p>
      <p className="mt-1.5 text-[0.72rem] uppercase tracking-[0.16em] text-stone-600 dark:text-stone-300">
        {stats.matches} partidas • {stats.wins} vitórias
      </p>
    </button>
  );
}
