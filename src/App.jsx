import { useState } from "react";
import AppShell from "./components/AppShell.jsx";
import HomeScreen from "./screens/HomeScreen.jsx";
import SetupScreen from "./screens/SetupScreen.jsx";
import HandoffScreen from "./screens/HandoffScreen.jsx";
import ActiveRoundScreen from "./screens/ActiveRoundScreen.jsx";
import cards from "./data/cards.ro.json";
import { rollRuleDie } from "./engine/die.js";
import { createMatch } from "./engine/match.js";
import {
  advanceToNextTeam,
  applyCardOutcome,
  finishRound,
  getRoundDurationSeconds,
  setActiveDieRule,
  startRound,
  summarizeRoundEvents
} from "./engine/round.js";
import {
  loadSettings,
  saveActiveMatch,
  saveSettings
} from "./storage/storage.js";
import styles from "./App.module.css";

// TODO(TD-core-round-gameplay-1): replace with RoundSummaryScreen in round-summary-and-scoreboard
function RoundEndPlaceholder({ match, onNextTeam }) {
  const activeTeam = match.teams[match.activeTeamIndex];
  const summary = summarizeRoundEvents(match.currentRound?.events);

  return (
    <section className={styles.placeholder}>
      <h1 className={styles.title}>Timpul a expirat!</h1>
      <p className={styles.notice}>
        {activeTeam.name} · Scor rundă: {summary.netPoints >= 0 ? `+${summary.netPoints}` : summary.netPoints}
      </p>
      <ul className={styles.summaryList}>
        <li>Corect: {summary.correct}</li>
        <li>Pas: {summary.pass}</li>
        <li>Tabu: {summary.taboo}</li>
      </ul>
      <button type="button" className={styles.backButton} onClick={onNextTeam}>
        Următoarea echipă
      </button>
    </section>
  );
}

export default function App() {
  const [screen, setScreen] = useState("home");
  const [activeMatch, setActiveMatch] = useState(null);

  function handleStartMatch(config) {
    const match = createMatch(config, cards);
    saveActiveMatch(match);
    const currentSettings = loadSettings();
    saveSettings({
      ...currentSettings,
      defaultRoundSeconds: config.roundDurationSeconds
    });
    setActiveMatch(match);
    setScreen("match");
  }

  function handleRollDie() {
    setActiveMatch((current) =>
      current ? setActiveDieRule(current, rollRuleDie().id) : current
    );
  }

  function handleStartRound() {
    setActiveMatch((current) => (current ? startRound(current, cards) : current));
  }

  function handleOutcome(outcome, scoringTeamId = null) {
    setActiveMatch((current) =>
      current
        ? applyCardOutcome(current, outcome, cards, { scoringTeamId })
        : current
    );
  }

  function handleTimeUp() {
    setActiveMatch((current) => (current ? finishRound(current) : current));
  }

  function handleNextTeam() {
    if (!activeMatch) {
      return;
    }
    const nextMatch = advanceToNextTeam(activeMatch);
    saveActiveMatch(nextMatch);
    setActiveMatch(nextMatch);
  }

  function renderScreen() {
    if (screen === "home") {
      return <HomeScreen onStartNewGame={() => setScreen("setup")} />;
    }
    if (screen === "setup") {
      return (
        <SetupScreen
          initialRoundSeconds={loadSettings().defaultRoundSeconds}
          onBack={() => setScreen("home")}
          onStartMatch={handleStartMatch}
        />
      );
    }
    if (activeMatch?.phase === "round" && activeMatch.currentRound?.card) {
      return (
        <ActiveRoundScreen
          team={activeMatch.teams[activeMatch.activeTeamIndex]}
          teams={activeMatch.teams}
          card={activeMatch.currentRound.card}
          durationSeconds={getRoundDurationSeconds(activeMatch)}
          activeDieRule={activeMatch.activeDieRule}
          onOutcome={handleOutcome}
          onTimeUp={handleTimeUp}
        />
      );
    }
    if (activeMatch?.phase === "summary") {
      return (
        <RoundEndPlaceholder
          match={activeMatch}
          onNextTeam={handleNextTeam}
        />
      );
    }
    return (
      <HandoffScreen
        match={activeMatch}
        onRollDie={handleRollDie}
        onStartRound={handleStartRound}
        onBackHome={() => setScreen("home")}
      />
    );
  }

  return <AppShell>{renderScreen()}</AppShell>;
}
