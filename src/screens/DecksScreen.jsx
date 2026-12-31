import { useRef, useState } from "react";
import {
  BackIcon,
  ImportIcon,
  PlusIcon,
  ResetIcon,
  ShareIcon,
  TrashIcon
} from "../components/DeckIcons.jsx";
import { shareOrDownloadDeck } from "../storage/deckTransfer.js";
import styles from "./DecksScreen.module.css";

async function readFileText(file) {
  if (typeof file.text === "function") {
    return file.text();
  }
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ""));
    reader.onerror = () => reject(new Error("read failed"));
    reader.readAsText(file);
  });
}

export default function DecksScreen({
  decks,
  onBack,
  onOpenDeck,
  onCreateDeck,
  onDeleteDeck,
  onResetBaseDeck,
  onImportDeck
}) {
  const [newName, setNewName] = useState("");
  const [error, setError] = useState(null);
  const [status, setStatus] = useState(null);
  const fileInputRef = useRef(null);

  function handleSubmit(event) {
    event.preventDefault();
    setStatus(null);
    const nextError = onCreateDeck(newName);
    if (nextError) {
      setError(nextError);
      return;
    }
    setNewName("");
    setError(null);
  }

  async function handleShare(deck) {
    setError(null);
    try {
      const outcome = await shareOrDownloadDeck(deck);
      if (outcome === "shared") {
        setStatus(`Pachetul „${deck.name}“ a fost distribuit.`);
      } else if (outcome === "downloaded") {
        setStatus(`Pachetul „${deck.name}“ a fost descărcat.`);
      }
    } catch {
      setError("Nu am putut distribui pachetul.");
    }
  }

  async function handleFileChange(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || !onImportDeck) {
      return;
    }
    setError(null);
    setStatus(null);
    try {
      const rawText = await readFileText(file);
      const result = onImportDeck(rawText);
      if (result?.error) {
        setError(result.error);
        return;
      }
      if (result?.deck) {
        setStatus(`Pachetul „${result.deck.name}“ a fost importat.`);
      }
    } catch {
      setError("Nu am putut citi fișierul selectat.");
    }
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
        {onImportDeck ? (
          <>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              style={{ display: "none" }}
              aria-label="Fișier pachet JSON"
              onChange={handleFileChange}
            />
            <button
              type="button"
              className={styles.iconButton}
              style={{ marginLeft: "auto" }}
              aria-label="Importă pachet"
              title="Importă pachet"
              onClick={() => fileInputRef.current?.click()}
            >
              <ImportIcon />
            </button>
          </>
        ) : null}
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

      {status ? (
        <p className={styles.subtitle} role="status">
          {status}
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
            <button
              type="button"
              className={styles.iconButton}
              aria-label="Distribuie"
              title={`Distribuie ${deck.name}`}
              onClick={() => handleShare(deck)}
            >
              <ShareIcon />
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
