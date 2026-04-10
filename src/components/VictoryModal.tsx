import Link from "next/link";

interface VictoryModalProps {
  open: boolean;
  winnerLabel: string;
  scoreLine: string;
  onClose: () => void;
}

export function VictoryModal({ onClose, open, scoreLine, winnerLabel }: VictoryModalProps) {
  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/70 px-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-[2rem] border border-white/10 bg-stone-950 p-8 text-stone-50 shadow-[0_40px_120px_rgba(15,23,42,0.45)]">
        <p className="text-xs uppercase tracking-[0.34em] text-amber-300">Partida encerrada</p>
        <h2 className="mt-4 font-display text-5xl tracking-[0.12em]">{winnerLabel}</h2>
        <p className="mt-4 text-base leading-7 text-stone-300">{scoreLine}</p>

        <div className="mt-8 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-12 items-center justify-center rounded-full border border-white/12 px-5 text-sm font-semibold uppercase tracking-[0.2em] text-stone-50"
          >
            Fechar
          </button>
          <Link
            href="/historico"
            className="inline-flex h-12 items-center justify-center rounded-full bg-amber-400 px-5 text-sm font-semibold uppercase tracking-[0.2em] text-stone-950"
          >
            Ver historico
          </Link>
        </div>
      </div>
    </div>
  );
}
