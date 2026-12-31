import { useEffect, useRef, useState } from "react";
import AppShell from "./components/AppShell.jsx";
import HomeScreen from "./screens/HomeScreen.jsx";
import SetupScreen from "./screens/SetupScreen.jsx";
import HandoffScreen from "./screens/HandoffScreen.jsx";
import ActiveRoundScreen from "./screens/ActiveRoundScreen.jsx";
import RoundSummaryScreen from "./screens/RoundSummaryScreen.jsx";
import GameOverScreen from "./screens/GameOverScreen.jsx";
import cards from "./data/cards.ro.json";
import { rollRuleDie } from "./engine/die.js";
import { createMatch } from "./engine/match.js";
import {
  applyCardOutcome,
  completeRoundSummary,
  cycleRoundEventOutcome,
  finishRound,
  getRoundDurationSeconds,
  restartCurrentRound,
  setActiveDieRule,
  startRound
} from "./engine/round.js";
import { registerPwaUpdate } from "./pwa/registerPwa.js";
import {
  clearActiveMatch,
  loadActiveMatch,
  loadSettings,
  saveActiveMatch,
  saveSettings
} from "./storage/storage.js";

export default function App() {
  const [screen, setScreen] = useState("home");
  const [activeMatch, setActiveMatch] = useState(null);
  const [updateAvailable, setUpdateAvailable] = useState(false);
  const updateSwRef = useRef(null);

  useEffect(() => {
    let active = true;
    registerPwaUpdate(() => {
      if (active) {
        setUpdateAvailable(true);
      }
    }).then((updateFn) => {
      if (active) {
        updateSwRef.current = updateFn;
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const savedMatch = screen === "home" ? loadActiveMatch() : null;
  const hasSavedMatch = Boolean(savedMatch && savedMatch.phase !== "gameover");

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

  function handleResumeGame() {
    const saved = loadActiveMatch();
    if (!saved || saved.phase === "gameover") {
      return;
    }
    setActiveMatch(saved);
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

  function handleRestartRound() {
    if (!activeMatch) {
      return;
    }
    const nextMatch = restartCurrentRound(activeMatch);
    saveActiveMatch(nextMatch);
    setActiveMatch(nextMatch);
  }

  function handleExitFromRound() {
    if (activeMatch) {
      const nextMatch = restartCurrentRound(activeMatch);
      saveActiveMatch(nextMatch);
      setActiveMatch(nextMatch);
    }
    setScreen("home");
  }

  function handleCycleOutcome(eventId) {
    setActiveMatch((current) =>
      current ? cycleRoundEventOutcome(current, eventId) : current
    );
  }

  function handleContinueSummary() {
    if (!activeMatch) {
      return;
    }
    const nextMatch = completeRoundSummary(activeMatch);
    if (nextMatch.phase === "gameover") {
      clearActiveMatch();
    } else {
      saveActiveMatch(nextMatch);
    }
    setActiveMatch(nextMatch);
  }

  function renderScreen() {
    if (screen === "home") {
      return (
        <HomeScreen
          onStartNewGame={() => setScreen("setup")}
          hasSavedMatch={hasSavedMatch}
          onResumeGame={handleResumeGame}
          updateAvailable={updateAvailable}
          onApplyUpdate={() => updateSwRef.current?.(true)}
        />
      );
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
          onRestartRound={handleRestartRound}
          onExitToHome={handleExitFromRound}
        />
      );
    }
    if (activeMatch?.phase === "summary") {
      return (
        <RoundSummaryScreen
          match={activeMatch}
          onCycleOutcome={handleCycleOutcome}
          onContinue={handleContinueSummary}
        />
      );
    }
    if (activeMatch?.phase === "gameover") {
      return (
        <GameOverScreen
          teams={activeMatch.teams}
          onNewGame={() => setScreen("setup")}
          onBackHome={() => setScreen("home")}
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
