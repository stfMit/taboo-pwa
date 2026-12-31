import { useState } from "react";
import {
  BackIcon,
  PlusIcon,
  ResetIcon,
  TrashIcon
} from "../components/DeckIcons.jsx";
import styles from "./DecksScreen.module.css";

export default function DecksScreen({
  decks,
  onBack,
  onOpenDeck,
  onCreateDeck,
  onDeleteDeck,
  onResetBaseDeck
}) {
  const [newName, setNewName] = useState("");
  const [error, setError] = useState(null);

  function handleSubmit(event) {
    event.preventDefault();
    const nextError = onCreateDeck(newName);
    if (nextError) {
      setError(nextError);
      return;
    }
    setNewName("");
    setError(null);
  }

  return (
    <section className={styles.screen}>
      <header className={styles.header}>
        <button
          type="button"
          className={styles.iconButton}
          aria-label="Înapoi"
          title="Înapoi"
          onClick={onBack}
        >
          <BackIcon />
        </button>
        <h1 className={styles.title}>Pachete</h1>
      </header>

      <form className={styles.createForm} onSubmit={handleSubmit} noValidate>
        <input
          type="text"
          className={styles.input}
          value={newName}
          placeholder="Pachet nou..."
          aria-label="Nume pachet nou"
          onChange={(event) => {
            setError(null);
            setNewName(event.target.value);
          }}
        />
        <button
          type="submit"
          className={`${styles.iconButton} ${styles.iconButtonPrimary}`}
          aria-label="Adaugă"
          title="Adaugă"
        >
          <PlusIcon />
        </button>
      </form>

      {error ? (
        <p className={styles.error} role="alert">
          {error}
        </p>
      ) : null}

      <ul className={styles.deckList}>
        {decks.map((deck) => (
          <li key={deck.id} className={styles.deckItem}>
            <button
              type="button"
              className={styles.deckOpenButton}
              onClick={() => onOpenDeck(deck.id)}
            >
              <span className={styles.deckName}>{deck.name}</span>
              <span className={styles.countPill}>
                <span aria-hidden="true">🃏</span> {deck.cards.length}
              </span>
            </button>
            {deck.isBase ? (
              <button
                type="button"
                className={styles.iconButton}
                aria-label="Resetează la implicit"
                title="Resetează la implicit"
                onClick={onResetBaseDeck}
              >
                <ResetIcon />
              </button>
            ) : (
              <button
                type="button"
                className={`${styles.iconButton} ${styles.iconButtonDanger}`}
                aria-label={`Șterge ${deck.name}`}
                title={`Șterge ${deck.name}`}
                onClick={() => onDeleteDeck(deck.id)}
              >
                <TrashIcon />
              </button>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
