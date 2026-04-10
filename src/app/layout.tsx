import type { Metadata } from "next";
import { Chivo, Teko } from "next/font/google";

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

const themeBootScript = `
  (function() {
    try {
      var key = 'truco-pwa-theme';
      var stored = window.localStorage.getItem(key);
      var isDark = stored ? stored === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
      document.documentElement.classList.toggle('dark', isDark);
      document.documentElement.dataset.theme = isDark ? 'dark' : 'light';
    } catch (error) {
      document.documentElement.classList.remove('dark');
      document.documentElement.dataset.theme = 'light';
    }
  })();
`;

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
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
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
