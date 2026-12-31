import { useEffect, useRef, useState } from "react";
import { playTabooSound } from "../audio/tabooSound.js";
import { getDieFace } from "../engine/die.js";
import { formatTimer } from "../engine/round.js";
import styles from "./ActiveRoundScreen.module.css";

const WARNING_THRESHOLD_MS = 10_000;
const EXIT_DURATION_MS = 230;
const SWIPE_X_THRESHOLD = 80;
const SWIPE_UP_THRESHOLD = 70;
const OUTCOME_DIRECTION = Object.freeze({
  taboo: "left",
  pass: "up",
  correct: "right"
});

function CardFace({ card, teamColor, isActive = true }) {
  return (
    <>
      <div className={`${styles.cardHeader} ${styles[`color_${teamColor}`]}`}>
        <span className={styles.cornerIndex} aria-hidden="true">
          T
        </span>
        {isActive ? (
          <h1 className={styles.targetWord}>{card.word}</h1>
        ) : (
          <p className={styles.targetWord}>{card.word}</p>
        )}
        <span className={styles.cornerIndex} aria-hidden="true">
          T
        </span>
      </div>
      <div className={styles.cardBody}>
        <ul
          className={styles.tabooList}
          aria-label={isActive ? "Cuvinte tabu" : undefined}
        >
          {card.tabooWords.map((word) => (
            <li key={word} className={styles.tabooWord}>
              {word}
            </li>
          ))}
        </ul>
      </div>
      <div className={styles.cardFooter} aria-hidden="true">
        <span className={styles.cornerFooter}>T</span>
        <span className={styles.cardBrand}>TABOO</span>
        <span className={styles.cornerFooter}>T</span>
      </div>
    </>
  );
}

export default function ActiveRoundScreen({
  team,
  teams = [],
  card,
  durationSeconds,
  activeDieRule = "standard",
  onOutcome,
  onTimeUp,
  onRestartRound,
  onExitToHome
}) {
  const totalMs = durationSeconds * 1000;
  const [remainingMs, setRemainingMs] = useState(totalMs);
  const [isPaused, setIsPaused] = useState(false);
  const [outgoing, setOutgoing] = useState(null);
  const [drag, setDrag] = useState({ dx: 0, dy: 0, active: false });
  const remainingMsRef = useRef(totalMs);
  const finishedRef = useRef(false);
  const onTimeUpRef = useRef(onTimeUp);
  const exitTimerRef = useRef(null);
  const animKeyRef = useRef(0);
  const pointerStartRef = useRef(null);

  useEffect(() => {
    onTimeUpRef.current = onTimeUp;
  }, [onTimeUp]);

  useEffect(() => {
    return () => {
      if (exitTimerRef.current) {
        clearTimeout(exitTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (isPaused || finishedRef.current) {
      return undefined;
    }
    const endTime = Date.now() + remainingMsRef.current;

    const id = setInterval(() => {
      const nextRemaining = Math.max(0, endTime - Date.now());
      remainingMsRef.current = nextRemaining;
      setRemainingMs(nextRemaining);
      if (nextRemaining <= 0 && !finishedRef.current) {
        finishedRef.current = true;
        clearInterval(id);
        onTimeUpRef.current();
      }
    }, 200);

    return () => clearInterval(id);
  }, [isPaused]);

  function handleOutcome(outcome, scoringTeamId = null) {
    if (outcome === "taboo") {
      playTabooSound();
    }
    if (exitTimerRef.current) {
      clearTimeout(exitTimerRef.current);
    }
    animKeyRef.current += 1;
    setOutgoing({
      key: animKeyRef.current,
      card,
      direction: OUTCOME_DIRECTION[outcome] ?? "right"
    });
    exitTimerRef.current = setTimeout(() => {
      setOutgoing(null);
      exitTimerRef.current = null;
    }, EXIT_DURATION_MS);
    onOutcome(outcome, scoringTeamId);
  }

  function handlePointerDown(event) {
    pointerStartRef.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY
    };
    event.currentTarget.setPointerCapture?.(event.pointerId);
    setDrag({ dx: 0, dy: 0, active: true });
  }

  function handlePointerMove(event) {
    const start = pointerStartRef.current;
    if (!start || event.pointerId !== start.id) {
      return;
    }
    setDrag({
      dx: event.clientX - start.x,
      dy: event.clientY - start.y,
      active: true
    });
  }

  function handlePointerEnd(event) {
    const start = pointerStartRef.current;
    if (!start || event.pointerId !== start.id) {
      return;
    }
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    pointerStartRef.current = null;
    setDrag({ dx: 0, dy: 0, active: false });

    if (Math.abs(dx) >= Math.abs(dy)) {
      if (dx <= -SWIPE_X_THRESHOLD) {
        handleOutcome("taboo");
      } else if (dx >= SWIPE_X_THRESHOLD && !isBothTeams) {
        handleOutcome("correct");
      }
    } else if (dy <= -SWIPE_UP_THRESHOLD) {
      handleOutcome("pass");
    }
  }

  function handlePointerCancel() {
    pointerStartRef.current = null;
    setDrag({ dx: 0, dy: 0, active: false });
  }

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
          <div className={styles.topRight}>
            <span
              className={`${styles.timer} ${isWarning ? styles.timerWarning : ""}`}
              aria-label="Timp rămas"
            >
              {formatTimer(remainingMs)}
            </span>
            <button
              type="button"
              className={styles.pauseButton}
              aria-label="Pauză"
              onClick={() => setIsPaused(true)}
            >
              ⏸
            </button>
          </div>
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

      {isPaused ? (
        <div
          className={styles.pauseMenu}
          role="dialog"
          aria-modal="true"
          aria-label="Joc în pauză"
        >
          <h2 className={styles.pauseTitle}>Pauză</h2>
          <p className={styles.pauseHint}>
            Cronometrul este oprit, iar cartonașul este ascuns.
          </p>
          <div className={styles.pauseActions}>
            <button
              type="button"
              className={styles.resumeButton}
              onClick={() => setIsPaused(false)}
            >
              Continuă runda
            </button>
            <button
              type="button"
              className={styles.restartButton}
              onClick={onRestartRound}
            >
              Reia runda de la început
            </button>
            <button
              type="button"
              className={styles.exitButton}
              onClick={onExitToHome}
            >
              Meniu principal
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className={styles.cardStage}>
            <div className={styles.deckLayerBack} aria-hidden="true" />
            <div className={styles.deckLayerMid} aria-hidden="true" />

            <article
              key={card.id}
              className={`${styles.tabooCard} ${drag.active ? styles.dragging : ""}`}
              style={
                drag.active
                  ? {
                      transform: `translate3d(${drag.dx}px, ${drag.dy}px, 0) rotate(${drag.dx * 0.04}deg)`
                    }
                  : undefined
              }
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerEnd}
              onPointerCancel={handlePointerCancel}
            >
              <CardFace card={card} teamColor={team.color} isActive />
            </article>

            {outgoing ? (
              <div
                key={outgoing.key}
                className={`${styles.tabooCard} ${styles.outgoingCard} ${styles[`swipe_${outgoing.direction}`]}`}
                data-swipe-direction={outgoing.direction}
                aria-hidden="true"
              >
                <CardFace card={outgoing.card} teamColor={team.color} isActive={false} />
              </div>
            ) : null}
          </div>

          {isBothTeams ? (
            <div className={styles.bothTeamsControls}>
              <div className={styles.teamButtons}>
                {teams.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`${styles.actionButton} ${styles[`color_${item.color}`]}`}
                    onClick={() => handleOutcome("correct", item.id)}
                  >
                    {item.name} (+1)
                  </button>
                ))}
              </div>
              <div className={styles.secondaryControls}>
                <button
                  type="button"
                  className={`${styles.actionButton} ${styles.tabooButton}`}
                  onClick={() => handleOutcome("taboo")}
                >
                  Tabu (-1)
                </button>
                <button
                  type="button"
                  className={`${styles.actionButton} ${styles.passButton}`}
                  onClick={() => handleOutcome("pass")}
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
                onClick={() => handleOutcome("taboo")}
              >
                Tabu (-1)
              </button>
              <button
                type="button"
                className={`${styles.actionButton} ${styles.passButton}`}
                onClick={() => handleOutcome("pass")}
              >
                Pas (0)
              </button>
              <button
                type="button"
                className={`${styles.actionButton} ${styles.correctButton}`}
                onClick={() => handleOutcome("correct")}
              >
                Corect (+1)
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
