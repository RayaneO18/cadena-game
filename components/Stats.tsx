import { formatTime } from "../lib/game";

export type StatsData = {
  played: number;
  won: number;
  streak: number;
  bestStreak: number;
  best: Record<string, number>;
};

export const EMPTY_STATS: StatsData = { played: 0, won: 0, streak: 0, bestStreak: 0, best: {} };

export default function Stats({ stats, size }: { stats: StatsData; size: number }) {
  const best = stats.best[String(size)];
  return (
    <section className="stats" aria-label="Statistiques">
      <dl>
        <div>
          <dt>Série en cours</dt>
          <dd>
            {stats.streak}
            <small> (record {stats.bestStreak})</small>
          </dd>
        </div>
        <div>
          <dt>Meilleur temps, {size} chiffres</dt>
          <dd>{best ? formatTime(best) : "–"}</dd>
        </div>
      </dl>
    </section>
  );
}
