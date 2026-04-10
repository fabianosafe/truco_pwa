"use client";

import { MatchCard } from "@/components/MatchCard";
import { useMatches } from "@/hooks/useMatches";

export default function HistoricoPage() {
  const { finishedMatches, loading } = useMatches();

  return (
    <div className="flex w-full flex-col gap-6">
      <section>
        <p className="text-xs uppercase tracking-[0.34em] text-stone-500 dark:text-stone-400">Arquivo da mesa</p>
        <h1 className="mt-3 font-display text-6xl leading-none tracking-[0.12em] text-stone-950 dark:text-stone-50">
          Histórico de partidas
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-stone-700 dark:text-stone-300">
          As quedas finalizadas ficam salvas localmente e continuam disponíveis mesmo sem conexão.
        </p>
      </section>

      {loading ? (
        <div className="rounded-[2rem] border border-black/10 bg-white/75 p-8 dark:border-white/10 dark:bg-white/5">
          Carregando histórico...
        </div>
      ) : finishedMatches.length === 0 ? (
        <div className="rounded-[2rem] border border-dashed border-black/12 bg-white/60 p-8 dark:border-white/12 dark:bg-white/5">
          <p className="font-display text-4xl tracking-[0.12em] text-stone-950 dark:text-stone-50">
            Nenhuma partida finalizada ainda.
          </p>
          <p className="mt-3 text-base leading-7 text-stone-700 dark:text-stone-300">
            Assim que uma dupla fechar 12 tentos, o resultado aparece aqui.
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {finishedMatches.map((match) => (
            <MatchCard key={match.id} match={match} />
          ))}
        </div>
      )}
    </div>
  );
}
