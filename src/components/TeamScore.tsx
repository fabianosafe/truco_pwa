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
      className={`relative overflow-hidden rounded-[1.35rem] border border-black/10 bg-white/75 p-3 shadow-[0_18px_60px_rgba(15,23,42,0.10)] sm:rounded-[1.6rem] sm:p-4 lg:rounded-[2rem] lg:p-6 lg:shadow-[0_24px_100px_rgba(15,23,42,0.10)] dark:border-white/10 dark:bg-white/6 ${accentClassName}`}
    >
      <div className="pointer-events-none absolute inset-x-3 top-3 h-px bg-black/8 sm:inset-x-4 sm:top-4 lg:inset-x-5 lg:top-5 dark:bg-white/8" />
      <p className="text-[0.6rem] uppercase tracking-[0.28em] text-stone-500 sm:text-[0.68rem] sm:tracking-[0.32em] dark:text-stone-400">
        Dupla {teamId}
      </p>
      <h2 className="mt-2 font-display text-[1.6rem] leading-none tracking-[0.08em] text-stone-950 sm:text-[2rem] lg:mt-4 lg:text-4xl lg:tracking-[0.12em] dark:text-stone-50">
        {label}
      </h2>
      <p className="mt-1.5 text-[0.62rem] uppercase tracking-[0.16em] text-stone-500 sm:text-[0.68rem] sm:tracking-[0.2em] lg:mt-3 lg:text-sm lg:tracking-[0.28em] dark:text-stone-400">
        {wins} vitórias acumuladas
      </p>

      <div className="mt-3 rounded-[1rem] border border-black/8 bg-black/[0.035] px-2 py-3 text-center sm:mt-4 sm:px-3 sm:py-4 lg:mt-8 lg:rounded-[1.6rem] lg:px-6 lg:py-8 dark:border-white/8 dark:bg-white/[0.03]">
        <div className="font-display text-[4.25rem] leading-none tracking-[0.12em] text-stone-950 transition-transform duration-200 motion-safe:animate-[score-pop_220ms_ease-out] sm:text-[4.8rem] lg:text-[6rem] lg:tracking-[0.18em] dark:text-stone-50">
          {score}
        </div>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2 sm:mt-4 lg:mt-6 lg:gap-3">
        <button
          type="button"
          aria-label={`Diminuir Dupla ${teamId}`}
          disabled={disableDecrement}
          onClick={onDecrement}
          className="h-10 rounded-[0.95rem] border border-black/10 bg-white/80 text-xl font-bold text-stone-950 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-40 sm:h-11 lg:h-14 lg:rounded-2xl lg:text-2xl dark:border-white/10 dark:bg-white/8 dark:text-stone-50"
        >
          -1
        </button>
        <button
          type="button"
          aria-label={`Somar para Dupla ${teamId}`}
          disabled={disableIncrement}
          onClick={onIncrement}
          className="h-10 rounded-[0.95rem] bg-stone-950 text-xl font-bold text-stone-50 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-40 sm:h-11 lg:h-14 lg:rounded-2xl lg:text-2xl dark:bg-amber-400 dark:text-stone-950"
        >
          +1
        </button>
      </div>
    </section>
  );
}
