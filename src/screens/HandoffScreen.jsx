import { TEAM_COLOR_LABELS } from "../engine/match.js";
import { getDieFace } from "../engine/die.js";
import { getRoundDurationSeconds } from "../engine/round.js";
import styles from "./HandoffScreen.module.css";

export default function HandoffScreen({
  match,
  onRollDie,
  onStartRound,
  onBackHome
}) {
  const activeTeam = match.teams[match.activeTeamIndex];
  const dieFace = getDieFace(match.activeDieRule);
  const roundSeconds = getRoundDurationSeconds(match);

  return (
    <section className={styles.handoff}>
      <div className={styles.card}>
        <span className={`${styles.badge} ${styles[`color_${activeTeam.color}`]}`}>
          {TEAM_COLOR_LABELS[activeTeam.color]} · Runda {match.roundNumber}
        </span>
        <h1 className={styles.title}>Urmează: {activeTeam.name}</h1>
        <p className={styles.notice}>
          Dă telefonul celui care explică. Un adversar stă lângă el pentru a
          supraveghea cuvintele tabu.
        </p>
        <p className={styles.meta}>
          Durata rundei: {roundSeconds}s
        </p>
        <ul className={styles.scoreboard} aria-label="Clasament">
          {match.teams.map((team) => (
            <li key={team.id} className={styles.scoreRow}>
              <span className={`${styles.dot} ${styles[`color_${team.color}`]}`} />
              <span className={styles.teamName}>{team.name}</span>
              <strong className={styles.teamScore}>{team.score} pct</strong>
            </li>
          ))}
        </ul>
        {match.config.useRuleDie ? (
          <div className={styles.dieBox}>
            <p className={styles.dieLabel}>Zar: {dieFace.label}</p>
            <p className={styles.dieDesc}>{dieFace.description}</p>
            <button
              type="button"
              className={styles.dieButton}
              onClick={onRollDie}
            >
              Aruncă zarul
            </button>
          </div>
        ) : null}
      </div>

      <div className={styles.actions}>
        <button
          type="button"
          className={styles.startButton}
          onClick={onStartRound}
        >
          Începe runda
        </button>
        <button
          type="button"
          className={styles.backButton}
          onClick={onBackHome}
        >
          Înapoi la început
        </button>
      </div>
    </section>
  );
}
