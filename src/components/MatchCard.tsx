import Link from "next/link";

import type { Match } from "@/lib/types";
import { formatDateTime, formatTeamLabel } from "@/lib/utils";

interface MatchCardProps {
  match: Match;
  href?: string;
  actionLabel?: string;
}

export function MatchCard({ actionLabel, href, match }: MatchCardProps) {
  const content = (
    <article className="rounded-[1.7rem] border border-black/10 bg-white/78 p-5 shadow-[0_22px_80px_rgba(15,23,42,0.08)] transition hover:-translate-y-0.5 dark:border-white/10 dark:bg-white/5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-stone-500 dark:text-stone-400">
            {match.finishedAt ? formatDateTime(match.finishedAt) : "Em andamento"}
          </p>
          <h3 className="mt-3 font-display text-3xl tracking-[0.08em] text-stone-950 dark:text-stone-50">
            {formatTeamLabel(match.teamA)}
          </h3>
          <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">vs. {formatTeamLabel(match.teamB)}</p>
        </div>
        <div className="rounded-[1.2rem] bg-stone-950 px-4 py-3 text-right text-stone-50 dark:bg-amber-400 dark:text-stone-950">
          <p className="font-display text-4xl leading-none tracking-[0.16em]">
            {match.scoreA} x {match.scoreB}
          </p>
          <p className="mt-2 text-xs uppercase tracking-[0.28em] opacity-80">
            {match.winner ? `Venceu Dupla ${match.winner}` : "Partida ativa"}
          </p>
        </div>
      </div>

      {href && actionLabel ? (
        <span className="mt-5 inline-flex text-sm font-semibold uppercase tracking-[0.24em] text-amber-700 dark:text-amber-300">
          {actionLabel}
        </span>
      ) : null}
    </article>
  );

  if (href && actionLabel) {
    return <Link href={href}>{content}</Link>;
  }

  return content;
}
