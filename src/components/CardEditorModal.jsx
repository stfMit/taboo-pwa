import { useState } from "react";
import { CheckIcon, CloseIcon } from "./DeckIcons.jsx";
import styles from "../screens/DecksScreen.module.css";

const EMPTY_TABOO = ["", "", "", "", ""];

export default function CardEditorModal({ initialCard, title, onSave, onClose }) {
  const [word, setWord] = useState(initialCard?.word ?? "");
  const [tabooWords, setTabooWords] = useState(
    initialCard?.tabooWords?.length === 5
      ? [...initialCard.tabooWords]
      : [...EMPTY_TABOO]
  );
  const [error, setError] = useState(null);

  function handleTabooChange(index, value) {
    setError(null);
    setTabooWords((current) =>
      current.map((item, idx) => (idx === index ? value : item))
    );
  }

  function handleSubmit(event) {
    event.preventDefault();
    const nextError = onSave({ word, tabooWords });
    if (nextError) {
      setError(nextError);
      return;
    }
    onClose();
  }

  return (
    <div
      className={styles.modalBackdrop}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <form className={styles.modalCard} onSubmit={handleSubmit} noValidate>
        <div className={styles.modalHeader}>
          <h2 className={styles.modalTitle}>{title}</h2>
          <button
            type="button"
            className={styles.iconButton}
            aria-label="Anulează"
            title="Anulează"
            onClick={onClose}
          >
            <CloseIcon />
          </button>
        </div>

        <input
          type="text"
          className={styles.modalWordInput}
          value={word}
          placeholder="Cuvânt țintă"
          aria-label="Cuvânt țintă"
          onChange={(event) => {
            setError(null);
            setWord(event.target.value);
          }}
        />

        <div className={styles.tabooFields}>
          {tabooWords.map((taboo, index) => (
            <input
              key={index}
              type="text"
              className={styles.input}
              value={taboo}
              placeholder={`Cuvânt interzis ${index + 1}`}
              aria-label={`Cuvânt interzis ${index + 1}`}
              onChange={(event) => handleTabooChange(index, event.target.value)}
            />
          ))}
        </div>

        {error ? (
          <p className={styles.error} role="alert">
            {error}
          </p>
        ) : null}

        <div className={styles.modalActions}>
          <button
            type="submit"
            className={`${styles.pillAction} ${styles.pillActionPrimary} ${styles.modalSaveButton}`}
          >
            <CheckIcon />
            <span>Salvează</span>
          </button>
        </div>
      </form>
    </div>
  );
}
