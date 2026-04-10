"use client";

import Link from "next/link";

import { MatchCard } from "@/components/MatchCard";
import { useMatches } from "@/hooks/useMatches";

export default function HomePage() {
  const { activeMatch, loading, deleteMatch } = useMatches();

  return (
    <div className="flex w-full flex-col gap-8">
      <section className="relative overflow-hidden rounded-[2.4rem] border border-black/10 bg-surface p-8 shadow-[0_30px_120px_rgba(15,23,42,0.12)] dark:border-white/10">
        <div className="absolute inset-y-0 right-0 hidden w-1/3 bg-[radial-gradient(circle_at_center,_rgba(245,158,11,0.25),_transparent_55%)] lg:block" />
        <div className="relative max-w-2xl">
          <p className="inline-flex rounded-full border border-amber-500/35 bg-amber-500/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.34em] text-amber-700 dark:text-amber-300">
            100% offline
          </p>
          <h1 className="mt-6 font-display text-6xl leading-none tracking-[0.14em] text-stone-950 sm:text-7xl dark:text-stone-50">
            Mesa pronta para marcar cada mão do truco.
          </h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-stone-700 dark:text-stone-300">
            Sem login, sem backend e sem depender de sinal. Abra, marque os tentos e volte para a partida em segundos.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/nova-partida"
              className="inline-flex h-14 items-center justify-center rounded-full bg-stone-950 px-6 text-sm font-semibold uppercase tracking-[0.22em] text-stone-50 transition hover:-translate-y-0.5 dark:bg-amber-400 dark:text-stone-950"
            >
              Nova Partida
            </Link>
            <Link
              href="/historico"
              className="inline-flex h-14 items-center justify-center rounded-full border border-black/10 px-6 text-sm font-semibold uppercase tracking-[0.22em] text-stone-800 transition hover:bg-black/5 dark:border-white/10 dark:text-stone-100 dark:hover:bg-white/5"
            >
              Ver historico
            </Link>
          </div>
        </div>
      </section>

      {loading ? (
        <section className="rounded-[2rem] border border-black/10 bg-white/60 p-6 text-sm text-stone-600 dark:border-white/10 dark:bg-white/5 dark:text-stone-300">
          Carregando a mesa...
        </section>
      ) : activeMatch ? (
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.34em] text-stone-500 dark:text-stone-400">
                Partida em andamento
              </p>
              <h2 className="mt-2 font-display text-4xl tracking-[0.12em] text-stone-950 dark:text-stone-50">
                Continue de onde parou
              </h2>
            </div>
          </div>
          <MatchCard
            match={activeMatch}
            href={`/partida/${activeMatch.id}`}
            actionLabel="Continuar partida"
            onDelete={activeMatch.id !== undefined ? () => deleteMatch(activeMatch.id!) : undefined}
          />
        </section>
      ) : (
        <section className="rounded-[2rem] border border-dashed border-black/12 bg-white/55 p-8 dark:border-white/12 dark:bg-white/5">
          <p className="text-sm uppercase tracking-[0.34em] text-stone-500 dark:text-stone-400">Mesa livre</p>
          <h2 className="mt-4 font-display text-4xl tracking-[0.12em] text-stone-950 dark:text-stone-50">
            Nenhuma partida ativa no momento.
          </h2>
          <p className="mt-3 max-w-xl text-base leading-7 text-stone-700 dark:text-stone-300">
            Monte as duplas, reaproveite nomes já usados e comece uma nova queda.
          </p>
        </section>
      )}
    </div>
  );
}
