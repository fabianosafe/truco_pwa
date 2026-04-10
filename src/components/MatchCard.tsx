"use client";

import Link from "next/link";
import { useState } from "react";

import type { Match } from "@/lib/types";
import { formatDateTime, formatTeamLabel } from "@/lib/utils";

interface MatchCardProps {
  match: Match;
  href?: string;
  actionLabel?: string;
  onDelete?: () => void;
}

export function MatchCard({ actionLabel, href, match, onDelete }: MatchCardProps) {
  const [confirming, setConfirming] = useState(false);

  const winnerTeam = match.winner === "A" ? match.teamA : match.winner === "B" ? match.teamB : null;
  const winnerLabel = winnerTeam ? formatTeamLabel(winnerTeam) : null;

  const info = (
    <div className="flex items-start justify-between gap-4">
      <div>
        <p className="text-xs uppercase tracking-[0.3em] text-stone-500 dark:text-stone-400">
          {match.finishedAt ? formatDateTime(match.finishedAt) : "Em andamento"}
        </p>
        <h3 className="mt-3 font-display text-2xl tracking-[0.08em] text-stone-950 dark:text-stone-50">
          {formatTeamLabel(match.teamA)}
        </h3>
        <p className="mt-0.5 font-display text-2xl tracking-[0.08em] text-stone-500 dark:text-stone-400">
          {formatTeamLabel(match.teamB)}
        </p>
      </div>
      <div className="rounded-[1.2rem] bg-stone-950 px-4 py-3 text-center text-stone-50 dark:bg-amber-400 dark:text-stone-950">
        <p className="font-display text-4xl leading-none tracking-[0.16em]">
          {match.scoreA} x {match.scoreB}
        </p>
        <p className="mt-2 text-xs uppercase tracking-[0.28em] opacity-80">
          {winnerLabel ?? "Partida ativa"}
        </p>
      </div>
    </div>
  );

  const footer = (
    <div className="mt-5 flex items-center justify-between gap-3">
      {href && actionLabel ? (
        <span className="inline-flex text-sm font-semibold uppercase tracking-[0.24em] text-amber-700 dark:text-amber-300">
          {actionLabel}
        </span>
      ) : (
        <span />
      )}

      {onDelete ? (
        confirming ? (
          <div className="flex items-center gap-2">
            <span className="text-xs text-stone-500 dark:text-stone-400">Excluir?</span>
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                onDelete();
              }}
              className="h-8 rounded-full bg-red-600 px-3 text-xs font-semibold uppercase tracking-[0.18em] text-white transition hover:bg-red-700 active:scale-95"
            >
              Sim
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                setConfirming(false);
              }}
              className="h-8 rounded-full border border-black/10 px-3 text-xs font-semibold uppercase tracking-[0.18em] text-stone-700 transition hover:bg-black/5 dark:border-white/10 dark:text-stone-300 dark:hover:bg-white/5"
            >
              Não
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              setConfirming(true);
            }}
            className="h-8 rounded-full border border-black/10 px-3 text-xs font-semibold uppercase tracking-[0.18em] text-stone-500 transition hover:border-red-300 hover:text-red-600 dark:border-white/10 dark:text-stone-400 dark:hover:border-red-500 dark:hover:text-red-400"
          >
            Excluir
          </button>
        )
      ) : null}
    </div>
  );

  const content = (
    <article className="rounded-[1.7rem] border border-black/10 bg-white/78 p-5 shadow-[0_22px_80px_rgba(15,23,42,0.08)] transition hover:-translate-y-0.5 dark:border-white/10 dark:bg-white/5">
      {info}
      {(onDelete || (href && actionLabel)) && footer}
    </article>
  );

  if (href && actionLabel) {
    return <Link href={href}>{content}</Link>;
  }

  return content;
}
