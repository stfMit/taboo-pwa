import { useEffect, useRef, useState } from "react";
import { getDieFace } from "../engine/die.js";
import { formatTimer } from "../engine/round.js";
import styles from "./ActiveRoundScreen.module.css";

const WARNING_THRESHOLD_MS = 10_000;

export default function ActiveRoundScreen({
  team,
  teams = [],
  card,
  durationSeconds,
  activeDieRule = "standard",
  onOutcome,
  onTimeUp
}) {
  const totalMs = durationSeconds * 1000;
  const [remainingMs, setRemainingMs] = useState(totalMs);
  const finishedRef = useRef(false);
  const onTimeUpRef = useRef(onTimeUp);

  useEffect(() => {
    onTimeUpRef.current = onTimeUp;
  }, [onTimeUp]);

  useEffect(() => {
    finishedRef.current = false;
    const endTime = Date.now() + totalMs;

    const id = setInterval(() => {
      const nextRemaining = Math.max(0, endTime - Date.now());
      setRemainingMs(nextRemaining);
      if (nextRemaining <= 0 && !finishedRef.current) {
        finishedRef.current = true;
        clearInterval(id);
        onTimeUpRef.current();
      }
    }, 200);

    return () => clearInterval(id);
  }, [totalMs]);

  const progressPercent = totalMs > 0 ? Math.round((remainingMs / totalMs) * 100) : 0;
  const isWarning = remainingMs <= WARNING_THRESHOLD_MS;
  const dieFace = getDieFace(activeDieRule);
  const isBothTeams = activeDieRule === "both_teams";

  return (
    <section className={styles.round}>
      <header className={styles.topBar}>
        <div className={styles.topRow}>
          <span className={`${styles.teamBadge} ${styles[`color_${team.color}`]}`}>
            {team.name}
          </span>
          <span
            className={`${styles.timer} ${isWarning ? styles.timerWarning : ""}`}
            aria-label="Timp rămas"
          >
            {formatTimer(remainingMs)}
          </span>
        </div>
        <div
          className={styles.progressTrack}
          role="progressbar"
          aria-label="Progres timp rundă"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progressPercent}
        >
          <div
            className={`${styles.progressFill} ${isWarning ? styles.progressWarning : ""}`}
            style={{ width: `${progressPercent}%` }}
          />
        </div>
        {activeDieRule !== "standard" ? (
          <div className={styles.ruleBanner} role="status">
            <strong>{dieFace.label}:</strong> {dieFace.description}
          </div>
        ) : null}
      </header>

      <article className={styles.tabooCard}>
        <h1 className={styles.targetWord}>{card.word}</h1>
        <ul className={styles.tabooList} aria-label="Cuvinte tabu">
          {card.tabooWords.map((word) => (
            <li key={word} className={styles.tabooWord}>
              {word}
            </li>
          ))}
        </ul>
      </article>

      {isBothTeams ? (
        <div className={styles.bothTeamsControls}>
          <div className={styles.teamButtons}>
            {teams.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`${styles.actionButton} ${styles[`color_${item.color}`]}`}
                onClick={() => onOutcome("correct", item.id)}
              >
                {item.name} (+1)
              </button>
            ))}
          </div>
          <div className={styles.secondaryControls}>
            <button
              type="button"
              className={`${styles.actionButton} ${styles.tabooButton}`}
              onClick={() => onOutcome("taboo")}
            >
              Tabu (-1)
            </button>
            <button
              type="button"
              className={`${styles.actionButton} ${styles.passButton}`}
              onClick={() => onOutcome("pass")}
            >
              Pas (0)
            </button>
          </div>
        </div>
      ) : (
        <div className={styles.controls}>
          <button
            type="button"
            className={`${styles.actionButton} ${styles.tabooButton}`}
            onClick={() => onOutcome("taboo")}
          >
            Tabu (-1)
          </button>
          <button
            type="button"
            className={`${styles.actionButton} ${styles.passButton}`}
            onClick={() => onOutcome("pass")}
          >
            Pas (0)
          </button>
          <button
            type="button"
            className={`${styles.actionButton} ${styles.correctButton}`}
            onClick={() => onOutcome("correct")}
          >
            Corect (+1)
          </button>
        </div>
      )}
    </section>
  );
}
