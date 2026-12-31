import { getMatchWinners } from "../engine/round.js";
import styles from "./GameOverScreen.module.css";

export default function GameOverScreen({ teams, onNewGame, onBackHome }) {
  const { sorted, winners, isTie } = getMatchWinners(teams);

  return (
    <section className={styles.gameOver}>
      <div className={styles.card}>
        <p className={styles.eyebrow}>Final de joc</p>
        <h1 className={styles.title}>
          {isTie
            ? "Egalitate!"
            : winners[0]
              ? `Câștigător: ${winners[0].name}`
              : "Final de joc"}
        </h1>
        {isTie ? (
          <p className={styles.subtitle}>
            {winners.map((team) => team.name).join(" & ")} ({winners[0].score} pct)
          </p>
        ) : null}

        <ol className={styles.leaderboard} aria-label="Clasament final">
          {sorted.map((team, index) => (
            <li key={team.id} className={styles.row}>
              <span className={styles.rank}>#{index + 1}</span>
              <span className={`${styles.dot} ${styles[`color_${team.color}`]}`} />
              <span className={styles.name}>{team.name}</span>
              <strong className={styles.score}>{team.score} pct</strong>
            </li>
          ))}
        </ol>
      </div>

      <div className={styles.actions}>
        <button type="button" className={styles.primaryButton} onClick={onNewGame}>
          Joc nou
        </button>
        <button type="button" className={styles.secondaryButton} onClick={onBackHome}>
          Înapoi la început
        </button>
      </div>
    </section>
  );
}
