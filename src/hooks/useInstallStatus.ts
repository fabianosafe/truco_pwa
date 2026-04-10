"use client";

import { useEffect, useMemo, useState } from "react";

import type { BeforeInstallPromptEvent, InstallPlatform } from "@/lib/types";

function detectPlatform(userAgent: string): InstallPlatform {
  const normalizedUserAgent = userAgent.toLocaleLowerCase();

  if (/iphone|ipad|ipod/.test(normalizedUserAgent)) {
    return "ios";
  }

  if (/android/.test(normalizedUserAgent)) {
    return "android";
  }

  return "other";
}

export function isStandalone() {
  if (typeof window === "undefined") {
    return false;
  }

  if ("standalone" in navigator && (navigator as Navigator & { standalone?: boolean }).standalone) {
    return true;
  }

  return window.matchMedia("(display-mode: standalone)").matches;
}

export function useInstallStatus() {
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [standalone, setStandalone] = useState(() => isStandalone());

  const platform = useMemo(
    () => (typeof navigator === "undefined" ? "other" : detectPlatform(navigator.userAgent)),
    [],
  );

  useEffect(() => {
    const media = window.matchMedia("(display-mode: standalone)");
    const syncStandalone = () => {
      setStandalone(isStandalone());
    };
    const captureInstallPrompt = (event: Event) => {
      const beforeInstallPromptEvent = event as BeforeInstallPromptEvent;
      beforeInstallPromptEvent.preventDefault();
      setInstallPrompt(beforeInstallPromptEvent);
    };

    media.addEventListener("change", syncStandalone);
    window.addEventListener("beforeinstallprompt", captureInstallPrompt);

    return () => {
      media.removeEventListener("change", syncStandalone);
      window.removeEventListener("beforeinstallprompt", captureInstallPrompt);
    };
  }, []);

  async function promptInstall() {
    if (!installPrompt) {
      return false;
    }

    await installPrompt.prompt();
    const result = await installPrompt.userChoice;
    setInstallPrompt(null);
    return result.outcome === "accepted";
  }

  return {
    isStandalone: standalone,
    canInstall: !standalone && installPrompt !== null,
    platform,
    instructions:
      platform === "ios"
        ? "Toque em Compartilhar e depois em Adicionar a Tela de Inicio."
        : 'Use o botao "Instalar" ou abra o menu do navegador e escolha "Adicionar a tela inicial".',
    promptInstall,
  };
}
