"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";

import { ScoreBoard } from "@/components/ScoreBoard";
import { VictoryModal } from "@/components/VictoryModal";
import { useFeedback } from "@/hooks/useFeedback";
import { useMatch } from "@/hooks/useMatch";
import { formatDateTime, formatTeamLabel } from "@/lib/utils";

export default function PartidaPage() {
  const params = useParams<{ id: string }>();
  const matchId = Number(params.id);
  const { triggerPointFeedback } = useFeedback();
  const { loading, match, teamAStats, teamBStats, updateScore } = useMatch(matchId);
  const [victoryDismissed, setVictoryDismissed] = useState(false);

  if (!Number.isFinite(matchId)) {
    return (
      <div className="w-full rounded-[2rem] border border-black/10 bg-white/75 p-8 dark:border-white/10 dark:bg-white/5">
        <h1 className="font-display text-4xl tracking-[0.12em]">Partida inválida</h1>
      </div>
    );
  }

  async function handleScoreChange(team: "A" | "B", delta: number) {
    setVictoryDismissed(false);

    if (delta > 0) {
      await triggerPointFeedback();
    }

    await updateScore(team, delta);
  }

  if (loading) {
    return (
      <div className="w-full rounded-[2rem] border border-black/10 bg-white/75 p-8 dark:border-white/10 dark:bg-white/5">
        Carregando placar...
      </div>
    );
  }

  if (!match) {
    return (
      <div className="flex w-full flex-col gap-4 rounded-[2rem] border border-black/10 bg-white/75 p-8 dark:border-white/10 dark:bg-white/5">
        <h1 className="font-display text-5xl tracking-[0.12em] text-stone-950 dark:text-stone-50">
          Partida não encontrada
        </h1>
        <p className="text-base leading-7 text-stone-700 dark:text-stone-300">
          Ela pode ter sido finalizada e removida da partida ativa. Você ainda pode consultar o histórico.
        </p>
        <Link
          href="/historico"
          className="inline-flex h-12 items-center justify-center rounded-full bg-stone-950 px-5 text-sm font-semibold uppercase tracking-[0.22em] text-stone-50 dark:bg-amber-400 dark:text-stone-950"
        >
          Ir para histórico
        </Link>
      </div>
    );
  }

  const winnerLabel = match.winner === "A" ? formatTeamLabel(match.teamA) : formatTeamLabel(match.teamB);

  return (
    <div className="flex w-full flex-col gap-3 sm:gap-4 lg:gap-6">
      <section className="rounded-[1.4rem] border border-black/10 bg-surface p-4 shadow-[0_18px_60px_rgba(15,23,42,0.10)] sm:rounded-[1.7rem] sm:p-5 lg:rounded-[2rem] lg:p-6 lg:shadow-[0_24px_100px_rgba(15,23,42,0.10)] dark:border-white/10">
        <div className="flex flex-col gap-3 sm:gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="text-[0.68rem] uppercase tracking-[0.28em] text-stone-500 sm:text-xs sm:tracking-[0.34em] dark:text-stone-400">
              Em jogo
            </p>
            <h1 className="mt-2 font-display text-4xl leading-none tracking-[0.09em] text-stone-950 sm:text-5xl lg:mt-3 lg:text-6xl lg:tracking-[0.12em] dark:text-stone-50">
              Placar da partida
            </h1>
            <p className="mt-2 text-sm leading-6 text-stone-700 sm:text-[0.95rem] sm:leading-6 lg:mt-4 lg:text-base lg:leading-7 dark:text-stone-300">
              Iniciada em {formatDateTime(match.startedAt)}. Quem chegar primeiro a 12 fecha a queda.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:flex sm:gap-3">
            <Link
              href="/"
              className="inline-flex h-10 items-center justify-center rounded-full border border-black/10 px-3 text-[0.72rem] font-semibold uppercase tracking-[0.18em] text-stone-800 sm:h-11 sm:px-4 sm:text-xs lg:h-12 lg:px-5 lg:text-sm lg:tracking-[0.22em] dark:border-white/10 dark:text-stone-100"
            >
              Inicio
            </Link>
            <Link
              href="/historico"
              className="inline-flex h-10 items-center justify-center rounded-full border border-black/10 px-3 text-[0.72rem] font-semibold uppercase tracking-[0.18em] text-stone-800 sm:h-11 sm:px-4 sm:text-xs lg:h-12 lg:px-5 lg:text-sm lg:tracking-[0.22em] dark:border-white/10 dark:text-stone-100"
            >
              Historico
            </Link>
          </div>
        </div>
      </section>

      <ScoreBoard
        match={match}
        teamAStats={teamAStats}
        teamBStats={teamBStats}
        onScoreChange={handleScoreChange}
      />

      <VictoryModal
        open={Boolean(match.winner) && !victoryDismissed}
        onClose={() => setVictoryDismissed(true)}
        winnerLabel={`Vitória de ${winnerLabel}`}
        scoreLine={`Placar final: ${match.scoreA} x ${match.scoreB}.`}
      />
    </div>
  );
}
