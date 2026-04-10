"use client";

import { useEffect, useMemo, useState } from "react";

import type {
  BeforeInstallPromptEvent,
  InstallPlatform,
  InstalledRelatedApp,
} from "@/lib/types";

const INSTALLED_APP_STORAGE_KEY = "truco-pwa-installed";
const WEB_APP_MANIFEST_ID = "/";
const WEB_APP_MANIFEST_URL = "/manifest.webmanifest";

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

interface InstallGateStateInput {
  isStandalone: boolean;
  platform: InstallPlatform;
  nodeEnv?: string;
}

export function getInstallGateState({
  isStandalone: standalone,
  nodeEnv = process.env.NODE_ENV,
  platform,
}: InstallGateStateInput) {
  if (standalone) {
    return false;
  }

  if (nodeEnv !== "production") {
    return false;
  }

  return platform === "android" || platform === "ios";
}

function getStoredInstalledAppFlag() {
  if (typeof window === "undefined") {
    return false;
  }

  return window.localStorage.getItem(INSTALLED_APP_STORAGE_KEY) === "true";
}

function setStoredInstalledAppFlag(value: boolean) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(INSTALLED_APP_STORAGE_KEY, value ? "true" : "false");
}

function hasInstalledRelatedWebApp(apps: InstalledRelatedApp[]) {
  return apps.some(
    (app) =>
      app.platform === "webapp" &&
      (app.id === WEB_APP_MANIFEST_ID || app.url === WEB_APP_MANIFEST_URL),
  );
}

export function useInstallStatus() {
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [standalone, setStandalone] = useState(() => isStandalone());
  const [hasInstalledApp, setHasInstalledApp] = useState(() => getStoredInstalledAppFlag());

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
    const captureAppInstalled = () => {
      setHasInstalledApp(true);
      setStoredInstalledAppFlag(true);
      setInstallPrompt(null);
    };

    async function syncInstalledApps() {
      const getInstalledRelatedApps = (
        navigator as Navigator & {
          getInstalledRelatedApps?: () => Promise<InstalledRelatedApp[]>;
        }
      ).getInstalledRelatedApps;

      if (!getInstalledRelatedApps) {
        return;
      }

      try {
        const installedApps = await getInstalledRelatedApps();
        const installed = hasInstalledRelatedWebApp(installedApps);

        setHasInstalledApp(installed);
        setStoredInstalledAppFlag(installed);
      } catch {
        // Keep the local fallback state when the browser doesn't complete detection.
      }
    }

    media.addEventListener("change", syncStandalone);
    window.addEventListener("beforeinstallprompt", captureInstallPrompt);
    window.addEventListener("appinstalled", captureAppInstalled);
    void syncInstalledApps();

    return () => {
      media.removeEventListener("change", syncStandalone);
      window.removeEventListener("beforeinstallprompt", captureInstallPrompt);
      window.removeEventListener("appinstalled", captureAppInstalled);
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

  function openInstalledApp() {
    window.location.assign("/");
  }

  return {
    isStandalone: standalone,
    canInstall: !standalone && !hasInstalledApp && installPrompt !== null,
    canOpenInstalledApp: !standalone && hasInstalledApp,
    shouldBlock: getInstallGateState({
      isStandalone: standalone,
      platform,
    }),
    platform,
    instructions:
      hasInstalledApp
        ? "O aplicativo já está instalado neste dispositivo. Toque abaixo para tentar abrir a versão instalada."
        : platform === "ios"
        ? "Toque em Compartilhar e depois em Adicionar a Tela de Inicio."
        : 'Use o botao "Instalar" ou abra o menu do navegador e escolha "Adicionar a tela inicial".',
    openInstalledApp,
    promptInstall,
  };
}
