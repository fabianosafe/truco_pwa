export interface Player {
  id?: number;
  name: string;
}

export interface Team {
  player1: string;
  player2: string;
}

export interface Match {
  id?: number;
  teamA: Team;
  teamB: Team;
  scoreA: number;
  scoreB: number;
  winner: "A" | "B" | null;
  startedAt: string;
  finishedAt: string | null;
}

export interface TeamStats {
  key: string;
  player1: string;
  player2: string;
  wins: number;
  matches: number;
}

export type ThemeMode = "light" | "dark";

export interface StoredPlayer extends Player {
  normalizedName: string;
}

export type InstallPlatform = "android" | "ios" | "other";

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{
    outcome: "accepted" | "dismissed";
    platform: string;
  }>;
}

export interface InstalledRelatedApp {
  platform: string;
  url: string;
  id?: string;
  version?: string;
}
