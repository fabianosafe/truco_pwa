"use client";

import type { ReactNode } from "react";

import { useInstallStatus } from "@/hooks/useInstallStatus";

interface InstallGateProps {
  children: ReactNode;
}

export function InstallGate({ children }: InstallGateProps) {
  const {
    canInstall,
    canOpenInstalledApp,
    instructions,
    isStandalone,
    openInstalledApp,
    platform,
    promptInstall,
    shouldBlock,
  } = useInstallStatus();

  if (isStandalone || !shouldBlock) {
    return <>{children}</>;
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(249,115,22,0.18),_transparent_42%),radial-gradient(circle_at_bottom,_rgba(20,184,166,0.22),_transparent_38%)]" />
      <div className="relative w-full max-w-xl rounded-[2rem] border border-black/10 bg-stone-50/88 p-8 shadow-[0_30px_120px_rgba(15,23,42,0.14)] backdrop-blur dark:border-white/10 dark:bg-stone-950/84">
        <div className="mb-6 inline-flex rounded-full border border-amber-500/35 bg-amber-500/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.34em] text-amber-700 dark:text-amber-300">
          PWA obrigatorio
        </div>
        <h1 className="max-w-md font-display text-5xl leading-none tracking-[0.14em] text-stone-950 dark:text-stone-50">
          Instale o Truco PWA para jogar
        </h1>
        <p className="mt-5 max-w-lg text-base leading-7 text-stone-700 dark:text-stone-300">
          O app foi pensado para abrir como mesa dedicada: offline, sem distrações do navegador e com acesso rápido na tela inicial.
        </p>

        <div className="mt-8 rounded-[1.6rem] border border-black/8 bg-white/70 p-5 text-sm leading-6 text-stone-700 dark:border-white/10 dark:bg-white/5 dark:text-stone-200">
          <p className="font-semibold uppercase tracking-[0.25em] text-stone-500 dark:text-stone-400">
            {platform === "ios" ? "iPhone / iPad" : platform === "android" ? "Android" : "Navegador"}
          </p>
          <p className="mt-3">{instructions}</p>
        </div>

        {canOpenInstalledApp ? (
          <button
            type="button"
            onClick={openInstalledApp}
            className="mt-8 inline-flex h-14 items-center justify-center rounded-full bg-stone-950 px-6 font-semibold tracking-[0.2em] text-stone-50 transition hover:scale-[1.02] dark:bg-amber-400 dark:text-stone-950"
          >
            Abrir aplicativo
          </button>
        ) : null}

        {canInstall ? (
          <button
            type="button"
            onClick={() => {
              void promptInstall();
            }}
            className="mt-8 inline-flex h-14 items-center justify-center rounded-full bg-stone-950 px-6 font-semibold tracking-[0.2em] text-stone-50 transition hover:scale-[1.02] dark:bg-amber-400 dark:text-stone-950"
          >
            Instalar aplicativo
          </button>
        ) : null}
      </div>
    </div>
  );
}
