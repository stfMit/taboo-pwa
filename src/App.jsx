import { useState } from "react";
import AppShell from "./components/AppShell.jsx";
import HomeScreen from "./screens/HomeScreen.jsx";
import SetupScreen from "./screens/SetupScreen.jsx";
import cards from "./data/cards.ro.json";
import { createMatch, TEAM_COLOR_LABELS } from "./engine/match.js";
import {
  loadSettings,
  saveActiveMatch,
  saveSettings
} from "./storage/storage.js";
import styles from "./App.module.css";

function formatEndCondition(endCondition) {
  if (endCondition.type === "rounds") {
    return `${endCondition.value} runde / echipă`;
  }
  if (endCondition.type === "score") {
    return `Scor țintă: ${endCondition.value} puncte`;
  }
  return `Timp total: ${endCondition.value} min`;
}

// TODO(TD-game-setup-1): replace with HandoffScreen in core-round-gameplay
function HandoffPlaceholder({ match, onBackHome }) {
  const activeTeam = match.teams[match.activeTeamIndex];

  return (
    <section className={styles.placeholder}>
      <h1 className={styles.title}>Urmează: {activeTeam.name}</h1>
      <p className={styles.notice}>
        Jocul a fost pregătit. Runda activă va fi disponibilă în următoarea
        versiune.
      </p>
      <ul className={styles.summaryList}>
        {match.teams.map((team) => (
          <li key={team.id}>
            {team.name} ({TEAM_COLOR_LABELS[team.color]})
          </li>
        ))}
      </ul>
      <p className={styles.notice}>
        Durata rundei: {match.config.roundDurationSeconds}s ·{" "}
        {formatEndCondition(match.config.endCondition)}
      </p>
      <button type="button" className={styles.backButton} onClick={onBackHome}>
        Înapoi la început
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
    setScreen("handoff");
  }

  return (
    <AppShell>
      {screen === "home" ? (
        <HomeScreen onStartNewGame={() => setScreen("setup")} />
      ) : screen === "setup" ? (
        <SetupScreen
          initialRoundSeconds={loadSettings().defaultRoundSeconds}
          onBack={() => setScreen("home")}
          onStartMatch={handleStartMatch}
        />
      ) : (
        <HandoffPlaceholder
          match={activeMatch}
          onBackHome={() => setScreen("home")}
        />
      )}
    </AppShell>
  );
}
