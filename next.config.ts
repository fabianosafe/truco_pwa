import withPWAInit from "@ducanh2912/next-pwa";
import type { NextConfig } from "next";

const withPWA = withPWAInit({
  dest: "public",
  disable: process.env.NODE_ENV === "development",

  // Cacheia payloads RSC durante navegações client-side (Link / router.push)
  cacheOnFrontEndNav: true,

  // Cacheia respostas RSC de forma mais agressiva para funcionamento offline
  aggressiveFrontEndNavCaching: true,

  // NÃO recarregar ao voltar online: o reload via location.reload() pode bater num
  // estado offline momentâneo durante a instalação da PWA e exibir a tela nativa de
  // "sem conexão" do browser, que a service worker não consegue interceptar.
  reloadOnOnline: false,

  // App Shell model: se uma navegação HTML falhar offline (rota não cacheada ainda),
  // serve o shell "/" do cache. O roteador client-side do Next.js exibe a tela correta.
  fallbacks: {
    document: "/",
  },

  workboxOptions: {
    runtimeCaching: [
      {
        urlPattern: /\.(?:js|css|png|jpg|jpeg|svg|gif|webp|mp3|woff2?)$/i,
        handler: "CacheFirst",
        method: "GET",
        options: {
          cacheName: "static-assets",
          expiration: {
            maxEntries: 64,
            maxAgeSeconds: 60 * 60 * 24 * 30,
          },
        },
      },
    ],
  },
});

const nextConfig: NextConfig = {
  reactStrictMode: true,
};

export default withPWA(nextConfig);
