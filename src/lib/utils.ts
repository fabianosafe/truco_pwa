import { MAX_SCORE } from "@/lib/constants";
import type { Team } from "@/lib/types";

function collapseWhitespace(value: string) {
  return value.trim().replace(/\s+/g, " ");
}

export function normalizeName(value: string) {
  return collapseWhitespace(value).toLocaleLowerCase("pt-BR");
}

export function formatPlayerName(value: string) {
  return collapseWhitespace(value);
}

export function hasDistinctPlayerNames(names: string[]) {
  const normalized = names.map(normalizeName).filter(Boolean);
  return normalized.length === new Set(normalized).size;
}

export function clampScore(score: number) {
  return Math.min(Math.max(Math.trunc(score), 0), MAX_SCORE);
}

export function sortTeamPlayers(team: Team) {
  return [formatPlayerName(team.player1), formatPlayerName(team.player2)].sort((left, right) =>
    normalizeName(left).localeCompare(normalizeName(right), "pt-BR"),
  );
}

export function buildTeamKey(team: Team) {
  return sortTeamPlayers(team).map(normalizeName).join("+");
}

export function formatTeamLabel(team: Team) {
  const [player1, player2] = sortTeamPlayers(team);
  return `${player1} e ${player2}`;
}

export function formatDateTime(value: string) {
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(value));
}
