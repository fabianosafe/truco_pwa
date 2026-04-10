import type { Metadata } from "next";
import { Chivo, Teko } from "next/font/google";
import Script from "next/script";

import { Header } from "@/components/Header";
import { InstallGate } from "@/components/InstallGate";

import "./globals.css";

const bodyFont = Chivo({
  variable: "--font-body",
  subsets: ["latin"],
});

const displayFont = Teko({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Truco PWA",
  description: "Marcador de truco instalável, offline e sem backend.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" suppressHydrationWarning className={`${bodyFont.variable} ${displayFont.variable}`}>
      <body className="font-sans antialiased">
        {/*
          Strategy "beforeInteractive" + dangerouslySetInnerHTML é o padrão suportado
          no App Router para scripts inline que precisam rodar antes da hidratação.
          Usar src="/theme-boot.js" causa console.error no React 19 — apenas inline funciona.
        */}
        <Script
          id="theme-boot"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var k="truco-pwa-theme",s=localStorage.getItem(k),d=s?s==="dark":window.matchMedia("(prefers-color-scheme: dark)").matches;document.documentElement.classList.toggle("dark",d);document.documentElement.dataset.theme=d?"dark":"light"}catch(e){document.documentElement.classList.remove("dark");document.documentElement.dataset.theme="light"}})();`,
          }}
        />
        <InstallGate>
          <div className="relative min-h-screen">
            <Header />
            <main className="mx-auto flex w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
          </div>
        </InstallGate>
      </body>
    </html>
  );
}
