import { useState } from "react";
import { filterCardsByWord } from "../engine/decks.js";
import styles from "./DecksScreen.module.css";

export default function DeckDetailScreen({ deck, onBack }) {
  const [query, setQuery] = useState("");
  const visibleCards = filterCardsByWord(deck.cards, query);
  const isFiltered = query.trim().length > 0;

  return (
    <section className={styles.screen}>
      <header className={styles.header}>
        <button type="button" className={styles.backButton} onClick={onBack}>
          Înapoi
        </button>
        <div className={styles.headerText}>
          <h1 className={styles.title}>{deck.name}</h1>
          <p className={styles.subtitle}>
            {isFiltered
              ? `${visibleCards.length} / ${deck.cards.length} cărți`
              : `${deck.cards.length} cărți`}
          </p>
        </div>
      </header>

      <input
        type="search"
        className={styles.input}
        value={query}
        placeholder="Caută cuvânt..."
        aria-label="Caută cuvânt"
        onChange={(event) => setQuery(event.target.value)}
      />

      {visibleCards.length === 0 ? (
        <p className={styles.emptyState}>
          {deck.cards.length === 0
            ? "Acest pachet nu are încă nicio carte."
            : "Nicio carte nu corespunde căutării."}
        </p>
      ) : (
        <ul className={styles.cardGrid}>
          {visibleCards.map((card) => (
            <li key={card.id} className={styles.gridCard}>
              <h2 className={styles.cardWord}>{card.word}</h2>
              <ul className={styles.tabooList}>
                {card.tabooWords.map((word) => (
                  <li key={word} className={styles.tabooItem}>
                    {word}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
