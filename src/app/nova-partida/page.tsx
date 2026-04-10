"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { PlayerInput } from "@/components/PlayerInput";
import { TeamSuggestion } from "@/components/TeamSuggestion";
import { useDB } from "@/hooks/useDB";
import { usePlayers } from "@/hooks/usePlayers";
import { useTeamSuggestions } from "@/hooks/useTeamSuggestions";
import { formatPlayerName, hasDistinctPlayerNames } from "@/lib/utils";

interface FormState {
  a1: string;
  a2: string;
  b1: string;
  b2: string;
}

const initialState: FormState = {
  a1: "",
  a2: "",
  b1: "",
  b2: "",
};

export default function NovaPartidaPage() {
  const router = useRouter();
  const { createMatch } = useDB();
  const { ensurePlayer, getSuggestions } = usePlayers();
  const { suggestions } = useTeamSuggestions();

  const [form, setForm] = useState<FormState>(initialState);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  function updateField(field: keyof FormState, value: string) {
    setForm((currentForm) => ({
      ...currentForm,
      [field]: value,
    }));
  }

  function applyTeamSuggestion(team: "A" | "B", player1: string, player2: string) {
    setForm((currentForm) => ({
      ...currentForm,
      ...(team === "A" ? { a1: player1, a2: player2 } : { b1: player1, b2: player2 }),
    }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const values = [form.a1, form.a2, form.b1, form.b2];

    if (values.some((value) => !value.trim())) {
      setError("Preencha os quatro nomes antes de iniciar.");
      return;
    }

    if (!hasDistinctPlayerNames(values)) {
      setError("Os quatro nomes precisam ser distintos.");
      return;
    }

    setError("");
    setIsSubmitting(true);

    const teamA = {
      player1: formatPlayerName(form.a1),
      player2: formatPlayerName(form.a2),
    };
    const teamB = {
      player1: formatPlayerName(form.b1),
      player2: formatPlayerName(form.b2),
    };

    try {
      await Promise.all(values.map((value) => ensurePlayer(value)));
      const match = await createMatch(teamA, teamB);
      router.push(`/partida/${match.id}`);
    } catch (submissionError) {
      setError(
        submissionError instanceof Error
          ? submissionError.message
          : "Nao foi possivel iniciar a partida agora.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="flex w-full flex-col gap-8">
      <section className="max-w-3xl">
        <p className="text-xs uppercase tracking-[0.34em] text-stone-500 dark:text-stone-400">
          Nova queda
        </p>
        <h1 className="mt-3 font-display text-6xl leading-none tracking-[0.12em] text-stone-950 dark:text-stone-50">
          Monte as duplas e abra a mesa.
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-stone-700 dark:text-stone-300">
          Use nomes já conhecidos para agilizar o preenchimento e aproveite as duplas recorrentes quando elas aparecerem.
        </p>
      </section>

      <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-2">
        <section className="space-y-5 rounded-[2rem] border border-black/10 bg-surface p-6 shadow-[0_24px_100px_rgba(15,23,42,0.10)] dark:border-white/10">
          <div>
            <p className="text-xs uppercase tracking-[0.34em] text-stone-500 dark:text-stone-400">Dupla A</p>
            <h2 className="mt-2 font-display text-4xl tracking-[0.12em] text-stone-950 dark:text-stone-50">
              Primeira dupla
            </h2>
          </div>

          <PlayerInput
            id="a1"
            label="Jogador 1 da Dupla A"
            placeholder="Ex.: Ana"
            value={form.a1}
            suggestions={getSuggestions(form.a1)}
            onChange={(value) => updateField("a1", value)}
          />
          <PlayerInput
            id="a2"
            label="Jogador 2 da Dupla A"
            placeholder="Ex.: Carlos"
            value={form.a2}
            suggestions={getSuggestions(form.a2)}
            onChange={(value) => updateField("a2", value)}
          />

          {suggestions.length > 0 ? (
            <div className="space-y-3">
              <p className="text-xs uppercase tracking-[0.28em] text-stone-500 dark:text-stone-400">
                Duplas recorrentes
              </p>
              <div className="grid gap-3">
                {suggestions.slice(0, 3).map((suggestion) => (
                  <TeamSuggestion
                    key={`team-a-${suggestion.key}`}
                    stats={suggestion}
                    onSelect={(stats) => applyTeamSuggestion("A", stats.player1, stats.player2)}
                  />
                ))}
              </div>
            </div>
          ) : null}
        </section>

        <section className="space-y-5 rounded-[2rem] border border-black/10 bg-surface p-6 shadow-[0_24px_100px_rgba(15,23,42,0.10)] dark:border-white/10">
          <div>
            <p className="text-xs uppercase tracking-[0.34em] text-stone-500 dark:text-stone-400">Dupla B</p>
            <h2 className="mt-2 font-display text-4xl tracking-[0.12em] text-stone-950 dark:text-stone-50">
              Segunda dupla
            </h2>
          </div>

          <PlayerInput
            id="b1"
            label="Jogador 1 da Dupla B"
            placeholder="Ex.: Bruno"
            value={form.b1}
            suggestions={getSuggestions(form.b1)}
            onChange={(value) => updateField("b1", value)}
          />
          <PlayerInput
            id="b2"
            label="Jogador 2 da Dupla B"
            placeholder="Ex.: Duda"
            value={form.b2}
            suggestions={getSuggestions(form.b2)}
            onChange={(value) => updateField("b2", value)}
          />

          {suggestions.length > 0 ? (
            <div className="space-y-3">
              <p className="text-xs uppercase tracking-[0.28em] text-stone-500 dark:text-stone-400">
                Duplas recorrentes
              </p>
              <div className="grid gap-3">
                {suggestions.slice(0, 3).map((suggestion) => (
                  <TeamSuggestion
                    key={`team-b-${suggestion.key}`}
                    stats={suggestion}
                    onSelect={(stats) => applyTeamSuggestion("B", stats.player1, stats.player2)}
                  />
                ))}
              </div>
            </div>
          ) : null}
        </section>

        <section className="lg:col-span-2">
          <div className="rounded-[2rem] border border-black/10 bg-white/70 p-6 dark:border-white/10 dark:bg-white/5">
            {error ? <p className="text-sm font-semibold text-red-700 dark:text-red-300">{error}</p> : null}
            <div className="mt-4 flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex h-14 items-center justify-center rounded-full bg-stone-950 px-6 text-sm font-semibold uppercase tracking-[0.22em] text-stone-50 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-amber-400 dark:text-stone-950"
              >
                {isSubmitting ? "Preparando..." : "Iniciar Partida"}
              </button>
            </div>
          </div>
        </section>
      </form>
    </div>
  );
}
