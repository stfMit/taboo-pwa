import { useEffect, useRef, useState } from "react";
import AppShell from "./components/AppShell.jsx";
import HomeScreen from "./screens/HomeScreen.jsx";
import SetupScreen from "./screens/SetupScreen.jsx";
import DecksScreen from "./screens/DecksScreen.jsx";
import DeckDetailScreen from "./screens/DeckDetailScreen.jsx";
import HandoffScreen from "./screens/HandoffScreen.jsx";
import ActiveRoundScreen from "./screens/ActiveRoundScreen.jsx";
import RoundSummaryScreen from "./screens/RoundSummaryScreen.jsx";
import GameOverScreen from "./screens/GameOverScreen.jsx";
import cards from "./data/cards.ro.json";
import {
  BASE_DECK_ID,
  addCardToDeck,
  combineSelectedDeckCards,
  copyCardsToDeck,
  createCustomDeck,
  deleteDeck,
  moveCardsToDeck,
  parseImportedDeck,
  removeCardsFromDeck,
  resetBaseDeck,
  updateCardInDeck
} from "./engine/decks.js";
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
  loadDecks,
  loadSettings,
  saveActiveMatch,
  saveDecks,
  saveSettings
} from "./storage/storage.js";

export default function App() {
  const [screen, setScreen] = useState("home");
  const [decks, setDecks] = useState(() => loadDecks(cards));
  const [selectedDeckId, setSelectedDeckId] = useState(null);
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

  const activeDeckIds = activeMatch?.config?.selectedDeckIds ?? [BASE_DECK_ID];
  const resolvedMatchCards = combineSelectedDeckCards(decks, activeDeckIds);
  const matchCards = resolvedMatchCards.length > 0 ? resolvedMatchCards : cards;

  function handleCreateDeck(name) {
    const result = createCustomDeck(decks, name);
    if (result.error) {
      return result.error;
    }
    setDecks(result.decks);
    saveDecks(result.decks);
    return null;
  }

  function handleDeleteDeck(deckId) {
    const nextDecks = deleteDeck(decks, deckId);
    setDecks(nextDecks);
    saveDecks(nextDecks);
  }

  function handleResetBaseDeck() {
    const nextDecks = resetBaseDeck(decks, cards);
    setDecks(nextDecks);
    saveDecks(nextDecks);
  }

  function handleImportDeck(rawJson) {
    const result = parseImportedDeck(rawJson, decks);
    if (result.error) {
      return { error: result.error, deck: null };
    }
    setDecks(result.decks);
    saveDecks(result.decks);
    return { error: null, deck: result.deck };
  }

  function handleAddCard(deckId, draft) {
    const result = addCardToDeck(decks, deckId, draft);
    if (result.error) {
      return result.error;
    }
    setDecks(result.decks);
    saveDecks(result.decks);
    return null;
  }

  function handleUpdateCard(deckId, cardId, draft) {
    const result = updateCardInDeck(decks, deckId, cardId, draft);
    if (result.error) {
      return result.error;
    }
    setDecks(result.decks);
    saveDecks(result.decks);
    return null;
  }

  function handleRemoveCards(deckId, cardIds) {
    const nextDecks = removeCardsFromDeck(decks, deckId, cardIds);
    setDecks(nextDecks);
    saveDecks(nextDecks);
  }

  function handleCopyCards(sourceDeckId, targetDeckId, cardIds) {
    const nextDecks = copyCardsToDeck(decks, sourceDeckId, targetDeckId, cardIds);
    setDecks(nextDecks);
    saveDecks(nextDecks);
  }

  function handleMoveCards(sourceDeckId, targetDeckId, cardIds) {
    const nextDecks = moveCardsToDeck(decks, sourceDeckId, targetDeckId, cardIds);
    setDecks(nextDecks);
    saveDecks(nextDecks);
  }

  function handleStartMatch(config) {
    const selectedCards = combineSelectedDeckCards(
      decks,
      config.selectedDeckIds ?? [BASE_DECK_ID]
    );
    const match = createMatch(
      config,
      selectedCards.length > 0 ? selectedCards : cards
    );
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
    setActiveMatch((current) =>
      current ? startRound(current, matchCards) : current
    );
  }

  function handleOutcome(outcome, scoringTeamId = null) {
    setActiveMatch((current) =>
      current
        ? applyCardOutcome(current, outcome, matchCards, { scoringTeamId })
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
          onOpenDecks={() => setScreen("decks")}
          hasSavedMatch={hasSavedMatch}
          onResumeGame={handleResumeGame}
          updateAvailable={updateAvailable}
          onApplyUpdate={() => updateSwRef.current?.(true)}
        />
      );
    }
    if (screen === "decks") {
      return (
        <DecksScreen
          decks={decks}
          onBack={() => setScreen("home")}
          onOpenDeck={(deckId) => {
            setSelectedDeckId(deckId);
            setScreen("deckDetail");
          }}
          onCreateDeck={handleCreateDeck}
          onDeleteDeck={handleDeleteDeck}
          onResetBaseDeck={handleResetBaseDeck}
          onImportDeck={handleImportDeck}
        />
      );
    }
    if (screen === "deckDetail") {
      const selectedDeck = decks.find((deck) => deck.id === selectedDeckId) ?? decks[0];
      const otherDecks = decks.filter((deck) => deck.id !== selectedDeck.id);
      return (
        <DeckDetailScreen
          deck={selectedDeck}
          otherDecks={otherDecks}
          onBack={() => setScreen("decks")}
          onAddCard={handleAddCard}
          onUpdateCard={handleUpdateCard}
          onRemoveCards={handleRemoveCards}
          onCopyCards={handleCopyCards}
          onMoveCards={handleMoveCards}
        />
      );
    }
    if (screen === "setup") {
      return (
        <SetupScreen
          initialRoundSeconds={loadSettings().defaultRoundSeconds}
          decks={decks}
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
