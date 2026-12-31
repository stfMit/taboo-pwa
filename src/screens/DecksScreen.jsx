import { useState } from "react";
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
        <button type="button" className={styles.backButton} onClick={onBack}>
          Înapoi
        </button>
        <h1 className={styles.title}>Pachete</h1>
      </header>

      <form className={styles.createForm} onSubmit={handleSubmit} noValidate>
        <input
          type="text"
          className={styles.input}
          value={newName}
          placeholder="Nume pachet nou..."
          aria-label="Nume pachet nou"
          onChange={(event) => {
            setError(null);
            setNewName(event.target.value);
          }}
        />
        <button type="submit" className={styles.primaryButton}>
          Adaugă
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
              <span className={styles.deckCount}>{deck.cards.length} cărți</span>
            </button>
            {deck.isBase ? (
              <button
                type="button"
                className={styles.secondaryAction}
                onClick={onResetBaseDeck}
              >
                Resetează la implicit
              </button>
            ) : (
              <button
                type="button"
                className={styles.dangerAction}
                aria-label={`Șterge ${deck.name}`}
                onClick={() => onDeleteDeck(deck.id)}
              >
                Șterge
              </button>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
