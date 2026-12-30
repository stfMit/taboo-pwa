import { useState } from "react";
import AppShell from "./components/AppShell.jsx";
import HomeScreen from "./screens/HomeScreen.jsx";
import styles from "./App.module.css";

// TODO(TD-app-foundation-1): replace with SetupScreen in game-setup
function SetupPlaceholder({ onBack }) {
  return (
    <section className={styles.placeholder}>
      <h1 className={styles.title}>Pregătire joc</h1>
      <p className={styles.notice}>
        Configurarea echipelor și a regulilor va fi disponibilă în următoarea
        versiune.
      </p>
      <button type="button" className={styles.backButton} onClick={onBack}>
        Înapoi
      </button>
    </section>
  );
}

export default function App() {
  const [screen, setScreen] = useState("home");

  return (
    <AppShell>
      {screen === "home" ? (
        <HomeScreen onStartNewGame={() => setScreen("setup")} />
      ) : (
        <SetupPlaceholder onBack={() => setScreen("home")} />
      )}
    </AppShell>
  );
}
