import Link from "next/link";

import { ThemeToggle } from "@/components/ThemeToggle";

export function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-black/10 bg-stone-50/85 backdrop-blur dark:border-white/10 dark:bg-stone-950/80">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <div>
          <Link href="/" className="font-display text-3xl tracking-[0.28em] text-stone-950 dark:text-stone-50">
            TRUCO
          </Link>
          <p className="text-xs uppercase tracking-[0.32em] text-stone-600 dark:text-stone-400">
            marcador offline
          </p>
        </div>

        <nav className="hidden items-center gap-3 text-sm font-medium text-stone-700 md:flex dark:text-stone-200">
          <Link href="/" className="rounded-full px-3 py-2 transition hover:bg-black/5 dark:hover:bg-white/5">
            Inicio
          </Link>
          <Link
            href="/nova-partida"
            className="rounded-full px-3 py-2 transition hover:bg-black/5 dark:hover:bg-white/5"
          >
            Nova Partida
          </Link>
          <Link
            href="/historico"
            className="rounded-full px-3 py-2 transition hover:bg-black/5 dark:hover:bg-white/5"
          >
            Historico
          </Link>
        </nav>

        <ThemeToggle />
      </div>
    </header>
  );
}
