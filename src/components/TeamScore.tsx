interface TeamScoreProps {
  teamId: "A" | "B";
  accentClassName: string;
  label: string;
  wins: number;
  score: number;
  onIncrement: () => void;
  onDecrement: () => void;
  disableIncrement: boolean;
  disableDecrement: boolean;
}

export function TeamScore({
  accentClassName,
  disableDecrement,
  disableIncrement,
  label,
  onDecrement,
  onIncrement,
  score,
  teamId,
  wins,
}: TeamScoreProps) {
  return (
    <section
      className={`relative overflow-hidden rounded-[2rem] border border-black/10 bg-white/75 p-6 shadow-[0_24px_100px_rgba(15,23,42,0.10)] dark:border-white/10 dark:bg-white/6 ${accentClassName}`}
    >
      <div className="pointer-events-none absolute inset-x-5 top-5 h-px bg-black/8 dark:bg-white/8" />
      <p className="text-xs uppercase tracking-[0.34em] text-stone-500 dark:text-stone-400">Dupla {teamId}</p>
      <h2 className="mt-4 font-display text-4xl leading-none tracking-[0.12em] text-stone-950 dark:text-stone-50">
        {label}
      </h2>
      <p className="mt-3 text-sm uppercase tracking-[0.28em] text-stone-500 dark:text-stone-400">
        {wins} vitórias acumuladas
      </p>

      <div className="mt-8 rounded-[1.6rem] border border-black/8 bg-black/[0.035] px-6 py-8 text-center dark:border-white/8 dark:bg-white/[0.03]">
        <div className="font-display text-[6rem] leading-none tracking-[0.18em] text-stone-950 transition-transform duration-200 motion-safe:animate-[score-pop_220ms_ease-out] dark:text-stone-50">
          {score}
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3">
        <button
          type="button"
          aria-label={`Diminuir Dupla ${teamId}`}
          disabled={disableDecrement}
          onClick={onDecrement}
          className="h-14 rounded-2xl border border-black/10 bg-white/80 text-2xl font-bold text-stone-950 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/10 dark:bg-white/8 dark:text-stone-50"
        >
          -1
        </button>
        <button
          type="button"
          aria-label={`Somar para Dupla ${teamId}`}
          disabled={disableIncrement}
          onClick={onIncrement}
          className="h-14 rounded-2xl bg-stone-950 text-2xl font-bold text-stone-50 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-amber-400 dark:text-stone-950"
        >
          +1
        </button>
      </div>
    </section>
  );
}
