import { TeamScore } from "@/components/TeamScore";
import type { Match, TeamStats } from "@/lib/types";
import { formatTeamLabel } from "@/lib/utils";

interface ScoreBoardProps {
  match: Match;
  teamAStats: TeamStats | null;
  teamBStats: TeamStats | null;
  onScoreChange: (team: "A" | "B", delta: number) => void;
}

export function ScoreBoard({ match, onScoreChange, teamAStats, teamBStats }: ScoreBoardProps) {
  return (
    <div
      data-testid="scoreboard-grid"
      className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-[1fr_auto_1fr] lg:items-stretch lg:gap-5"
    >
      <TeamScore
        teamId="A"
        label={formatTeamLabel(match.teamA)}
        score={match.scoreA}
        wins={teamAStats?.wins ?? 0}
        onIncrement={() => onScoreChange("A", 1)}
        onDecrement={() => onScoreChange("A", -1)}
        disableIncrement={match.scoreA >= 12}
        disableDecrement={match.scoreA <= 0}
        accentClassName="before:absolute before:-right-8 before:top-0 before:h-32 before:w-32 before:rounded-full before:bg-amber-400/20 before:blur-2xl"
      />

      <div className="hidden items-center justify-center lg:flex">
        <span className="font-display text-5xl tracking-[0.5em] text-stone-400 dark:text-stone-600">X</span>
      </div>

      <TeamScore
        teamId="B"
        label={formatTeamLabel(match.teamB)}
        score={match.scoreB}
        wins={teamBStats?.wins ?? 0}
        onIncrement={() => onScoreChange("B", 1)}
        onDecrement={() => onScoreChange("B", -1)}
        disableIncrement={match.scoreB >= 12}
        disableDecrement={match.scoreB <= 0}
        accentClassName="before:absolute before:-left-8 before:bottom-0 before:h-32 before:w-32 before:rounded-full before:bg-teal-400/20 before:blur-2xl"
      />
    </div>
  );
}
