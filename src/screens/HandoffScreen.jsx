import { TEAM_COLOR_LABELS } from "../engine/match.js";
import styles from "./HandoffScreen.module.css";

export default function HandoffScreen({ match, onStartRound, onBackHome }) {
  const activeTeam = match.teams[match.activeTeamIndex];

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
          Durata rundei: {match.config.roundDurationSeconds}s
        </p>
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
