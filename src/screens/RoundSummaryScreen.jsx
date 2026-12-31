import { isMatchFinished, summarizeRoundEvents } from "../engine/round.js";
import styles from "./RoundSummaryScreen.module.css";

const OUTCOME_LABELS = Object.freeze({
  correct: "Corect (+1)",
  pass: "Pas (0)",
  taboo: "Tabu (-1)"
});

export default function RoundSummaryScreen({ match, onCycleOutcome, onContinue }) {
  const activeTeam = match.teams[match.activeTeamIndex];
  const events = match.currentRound?.events ?? [];
  const summary = summarizeRoundEvents(events);
  const finished = isMatchFinished(match);

  return (
    <section className={styles.summary}>
      <header className={styles.header}>
        <h1 className={styles.title}>Timpul a expirat!</h1>
        <p className={styles.subtitle}>
          {activeTeam.name} · Scor rundă:{" "}
          {summary.netPoints >= 0 ? `+${summary.netPoints}` : summary.netPoints}
        </p>
        <div className={styles.stats}>
          <span>Corect: {summary.correct}</span>
          <span>Pas: {summary.pass}</span>
          <span>Tabu: {summary.taboo}</span>
        </div>
      </header>

      <ul className={styles.scoreboard} aria-label="Clasament">
        {match.teams.map((team) => (
          <li key={team.id} className={styles.scoreRow}>
            <span className={`${styles.dot} ${styles[`color_${team.color}`]}`} />
            <span className={styles.teamName}>{team.name}</span>
            <strong className={styles.teamScore}>{team.score} pct</strong>
          </li>
        ))}
      </ul>

      <div className={styles.reviewSection}>
        <p className={styles.reviewHint}>
          Atinge un cuvânt pentru a corecta rezultatul:
        </p>
        {events.length === 0 ? (
          <p className={styles.empty}>Niciun cartonaș jucat în această rundă.</p>
        ) : (
          <ul className={styles.eventList} aria-label="Cartonașe jucate">
            {events.map((event) => (
              <li key={event.id} className={styles.eventRow}>
                <span className={styles.eventWord}>{event.word}</span>
                <button
                  type="button"
                  className={`${styles.outcomeButton} ${styles[`outcome_${event.outcome}`]}`}
                  aria-label={`${event.word}: ${OUTCOME_LABELS[event.outcome]}`}
                  onClick={() => onCycleOutcome(event.id)}
                >
                  {OUTCOME_LABELS[event.outcome]}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <button type="button" className={styles.continueButton} onClick={onContinue}>
        {finished ? "Vezi clasamentul final" : "Următoarea echipă"}
      </button>
    </section>
  );
}
