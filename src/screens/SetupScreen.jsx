import { useRef, useState } from "react";
import { BASE_DECK_ID, combineSelectedDeckCards } from "../engine/decks.js";
import {
  END_CONDITION_DEFAULTS,
  END_CONDITION_PRESETS,
  MAX_TEAMS,
  MIN_TEAMS,
  ROUND_DURATION_PRESETS,
  TEAM_COLORS,
  TEAM_COLOR_LABELS,
  validateSetupConfig
} from "../engine/match.js";
import styles from "./SetupScreen.module.css";

const DEFAULT_DECKS = [
  {
    id: BASE_DECK_ID,
    name: "Pachet de bază",
    isBase: true,
    cards: [{ id: "default", word: "Taboo", tabooWords: ["1", "2", "3", "4", "5"] }]
  }
];

const END_CONDITION_MODES = [
  { type: "rounds", label: "Runde / echipă", unit: "runde" },
  { type: "score", label: "Scor țintă", unit: "puncte" },
  { type: "time", label: "Timp total", unit: "min" }
];

function createInitialTeams() {
  return [
    { id: "team-1", name: "Echipa 1", color: "rosu" },
    { id: "team-2", name: "Echipa 2", color: "albastru" }
  ];
}

export default function SetupScreen({
  initialRoundSeconds = 60,
  decks = DEFAULT_DECKS,
  onBack,
  onStartMatch
}) {
  const nextTeamNumberRef = useRef(3);
  const [teams, setTeams] = useState(createInitialTeams);
  const [roundDurationSeconds, setRoundDurationSeconds] = useState(() =>
    ROUND_DURATION_PRESETS.includes(initialRoundSeconds)
      ? initialRoundSeconds
      : 60
  );
  const [endType, setEndType] = useState("rounds");
  const [endValue, setEndValue] = useState(END_CONDITION_DEFAULTS.rounds);
  const [useRuleDie, setUseRuleDie] = useState(true);
  const [selectedDeckIds, setSelectedDeckIds] = useState(() =>
    decks.some((d) => d.id === BASE_DECK_ID)
      ? [BASE_DECK_ID]
      : decks.slice(0, 1).map((d) => d.id)
  );
  const [error, setError] = useState(null);

  const activeMode = END_CONDITION_MODES.find((mode) => mode.type === endType);

  function handleNameChange(teamId, value) {
    setError(null);
    setTeams((current) =>
      current.map((team) =>
        team.id === teamId ? { ...team, name: value } : team
      )
    );
  }

  function handleColorSelect(teamId, nextColor) {
    setError(null);
    setTeams((current) => {
      const target = current.find((team) => team.id === teamId);
      if (!target || target.color === nextColor) {
        return current;
      }
      const holder = current.find((team) => team.color === nextColor);
      return current.map((team) => {
        if (team.id === teamId) {
          return { ...team, color: nextColor };
        }
        if (holder && team.id === holder.id) {
          return { ...team, color: target.color };
        }
        return team;
      });
    });
  }

  function handleAddTeam() {
    if (teams.length >= MAX_TEAMS) {
      return;
    }
    setError(null);
    const usedColors = new Set(teams.map((team) => team.color));
    const availableColor =
      TEAM_COLORS.find((color) => !usedColors.has(color)) ?? TEAM_COLORS[0];
    const teamNumber = nextTeamNumberRef.current;
    nextTeamNumberRef.current += 1;

    setTeams((current) => [
      ...current,
      {
        id: `team-${teamNumber}`,
        name: `Echipa ${teamNumber}`,
        color: availableColor
      }
    ]);
  }

  function handleRemoveTeam(teamId) {
    if (teams.length <= MIN_TEAMS) {
      return;
    }
    setError(null);
    setTeams((current) => current.filter((team) => team.id !== teamId));
  }

  function handleEndTypeChange(nextType) {
    setError(null);
    setEndType(nextType);
    setEndValue(END_CONDITION_DEFAULTS[nextType]);
  }

  function handleToggleDeck(deckId) {
    setError(null);
    setSelectedDeckIds((current) =>
      current.includes(deckId)
        ? current.filter((id) => id !== deckId)
        : [...current, deckId]
    );
  }

  function handleSubmit(event) {
    event.preventDefault();
    const config = {
      teams,
      roundDurationSeconds,
      useRuleDie,
      selectedDeckIds,
      endCondition: { type: endType, value: endValue }
    };
    const result = validateSetupConfig(config);
    if (!result.valid) {
      setError(result.errors[0]);
      return;
    }
    if (combineSelectedDeckCards(decks, selectedDeckIds).length === 0) {
      setError("Selectează cel puțin un pachet cu cărți.");
      return;
    }
    onStartMatch(config);
  }

  return (
    <section className={styles.setup}>
      <header className={styles.header}>
        <button type="button" className={styles.backButton} onClick={onBack}>
          Înapoi
        </button>
        <h1 className={styles.title}>Pregătire joc</h1>
      </header>

      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        <fieldset className={styles.section}>
          <legend className={styles.legend}>Echipe ({teams.length}/{MAX_TEAMS})</legend>
          <ul className={styles.teamList}>
            {teams.map((team, index) => (
              <li key={team.id} className={styles.teamCard}>
                <div className={styles.teamRow}>
                  <input
                    type="text"
                    className={styles.teamInput}
                    value={team.name}
                    aria-label={`Numele echipei ${index + 1}`}
                    onChange={(event) =>
                      handleNameChange(team.id, event.target.value)
                    }
                  />
                  {teams.length > MIN_TEAMS ? (
                    <button
                      type="button"
                      className={styles.removeButton}
                      aria-label={`Șterge ${team.name || `echipa ${index + 1}`}`}
                      onClick={() => handleRemoveTeam(team.id)}
                    >
                      Șterge
                    </button>
                  ) : null}
                </div>
                <div
                  className={styles.colorRow}
                  role="group"
                  aria-label={`Culoare pentru ${team.name || `echipa ${index + 1}`}`}
                >
                  {TEAM_COLORS.map((color) => (
                    <button
                      key={color}
                      type="button"
                      className={`${styles.colorChip} ${styles[`color_${color}`]}`}
                      aria-label={TEAM_COLOR_LABELS[color]}
                      aria-pressed={team.color === color}
                      onClick={() => handleColorSelect(team.id, color)}
                    >
                      {TEAM_COLOR_LABELS[color]}
                    </button>
                  ))}
                </div>
              </li>
            ))}
          </ul>
          {teams.length < MAX_TEAMS ? (
            <button
              type="button"
              className={styles.addButton}
              onClick={handleAddTeam}
            >
              + Adaugă echipă
            </button>
          ) : null}
        </fieldset>

        <fieldset className={styles.section}>
          <legend className={styles.legend}>Durata rundei</legend>
          <div className={styles.chipRow} role="group" aria-label="Durata rundei">
            {ROUND_DURATION_PRESETS.map((seconds) => (
              <button
                key={seconds}
                type="button"
                className={styles.chip}
                aria-pressed={roundDurationSeconds === seconds}
                onClick={() => setRoundDurationSeconds(seconds)}
              >
                {seconds}s
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className={styles.section}>
          <legend className={styles.legend}>Condiție de final</legend>
          <div className={styles.chipRow} role="group" aria-label="Tip final joc">
            {END_CONDITION_MODES.map((mode) => (
              <button
                key={mode.type}
                type="button"
                className={styles.chip}
                aria-pressed={endType === mode.type}
                onClick={() => handleEndTypeChange(mode.type)}
              >
                {mode.label}
              </button>
            ))}
          </div>
          <div className={styles.chipRow} role="group" aria-label="Valoare final joc">
            {END_CONDITION_PRESETS[endType].map((value) => (
              <button
                key={value}
                type="button"
                className={styles.chip}
                aria-pressed={endValue === value}
                onClick={() => setEndValue(value)}
              >
                {value} {activeMode.unit}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className={styles.section}>
          <legend className={styles.legend}>Pachete</legend>
          <div className={styles.chipRow} role="group" aria-label="Pachete">
            {decks.map((deck) => (
              <button
                key={deck.id}
                type="button"
                className={styles.chip}
                aria-pressed={selectedDeckIds.includes(deck.id)}
                onClick={() => handleToggleDeck(deck.id)}
              >
                {deck.name} ({deck.cards.length})
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className={styles.section}>
          <legend className={styles.legend}>Zar reguli</legend>
          <div className={styles.chipRow} role="group" aria-label="Zar reguli">
            <button
              type="button"
              className={styles.chip}
              aria-pressed={useRuleDie}
              onClick={() => setUseRuleDie(true)}
            >
              Activat
            </button>
            <button
              type="button"
              className={styles.chip}
              aria-pressed={!useRuleDie}
              onClick={() => setUseRuleDie(false)}
            >
              Dezactivat
            </button>
          </div>
        </fieldset>

        {error ? (
          <p className={styles.error} role="alert">
            {error}
          </p>
        ) : null}

        <button type="submit" className={styles.startButton}>
          Începe jocul
        </button>
      </form>
    </section>
  );
}
