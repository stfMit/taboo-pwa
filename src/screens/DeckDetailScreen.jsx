import { useEffect, useRef, useState } from "react";
import CardEditorModal from "../components/CardEditorModal.jsx";
import {
  BackIcon,
  CloseIcon,
  PlusIcon,
  SearchIcon,
  TransferIcon,
  TrashIcon
} from "../components/DeckIcons.jsx";
import { filterCardsByWord } from "../engine/decks.js";
import styles from "./DecksScreen.module.css";

const LONG_PRESS_MS = 450;

export default function DeckDetailScreen({
  deck,
  otherDecks = [],
  onBack,
  onAddCard,
  onUpdateCard,
  onRemoveCards,
  onCopyCards,
  onMoveCards
}) {
  const [query, setQuery] = useState("");
  const [editingCard, setEditingCard] = useState(null);
  const [isAddingCard, setIsAddingCard] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);
  const [showTransferPicker, setShowTransferPicker] = useState(false);

  const longPressTimerRef = useRef(null);
  const longPressTriggeredRef = useRef(false);

  const visibleCards = filterCardsByWord(deck.cards, query);
  const isFiltered = query.trim().length > 0;
  const isSelecting = selectedIds.length > 0;

  function clearLongPress() {
    if (longPressTimerRef.current !== null) {
      clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  }

  useEffect(() => () => clearLongPress(), []);

  function startLongPress(cardId) {
    clearLongPress();
    longPressTriggeredRef.current = false;
    longPressTimerRef.current = setTimeout(() => {
      longPressTriggeredRef.current = true;
      setSelectedIds((prev) => (prev.includes(cardId) ? prev : [...prev, cardId]));
    }, LONG_PRESS_MS);
  }

  function handleCardClick(card) {
    if (longPressTriggeredRef.current) {
      longPressTriggeredRef.current = false;
      return;
    }
    if (isSelecting) {
      setSelectedIds((prev) =>
        prev.includes(card.id)
          ? prev.filter((id) => id !== card.id)
          : [...prev, card.id]
      );
      return;
    }
    setEditingCard(card);
  }

  function exitSelection() {
    setSelectedIds([]);
    setShowTransferPicker(false);
  }

  function handleDeleteSelected() {
    onRemoveCards?.(deck.id, selectedIds);
    exitSelection();
  }

  function handleTransfer(targetDeckId, mode) {
    if (mode === "move") {
      onMoveCards?.(deck.id, targetDeckId, selectedIds);
    } else {
      onCopyCards?.(deck.id, targetDeckId, selectedIds);
    }
    exitSelection();
  }

  return (
    <section className={styles.screen}>
      {isSelecting ? (
        <div
          className={styles.selectionBar}
          role="toolbar"
          aria-label="Acțiuni selecție"
        >
          <button
            type="button"
            className={styles.iconButton}
            aria-label="Anulează"
            title="Anulează"
            onClick={exitSelection}
          >
            <CloseIcon />
          </button>
          <button
            type="button"
            className={`${styles.iconButton} ${styles.iconButtonPrimary} ${styles.iconBadgeButton}`}
            aria-label={`Mută / Copiază (${selectedIds.length})`}
            title="Mută / Copiază"
            onClick={() => setShowTransferPicker((open) => !open)}
          >
            <TransferIcon />
            <span className={styles.badgeCount}>{selectedIds.length}</span>
          </button>
          <button
            type="button"
            className={`${styles.iconButton} ${styles.iconButtonDanger}`}
            aria-label="Șterge"
            title="Șterge"
            onClick={handleDeleteSelected}
          >
            <TrashIcon />
          </button>
        </div>
      ) : (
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
          <div className={styles.headerText}>
            <h1 className={styles.title}>{deck.name}</h1>
            <p className={styles.subtitle}>
              {isFiltered
                ? `${visibleCards.length} / ${deck.cards.length} cărți`
                : `${deck.cards.length} cărți`}
            </p>
          </div>
          {onAddCard ? (
            <button
              type="button"
              className={`${styles.iconButton} ${styles.iconButtonPrimary}`}
              aria-label="+ Carte nouă"
              title="Carte nouă"
              onClick={() => setIsAddingCard(true)}
            >
              <PlusIcon />
            </button>
          ) : null}
        </header>
      )}

      {isSelecting && showTransferPicker ? (
        <div
          className={styles.transferPanel}
          role="region"
          aria-label="Alege pachetul destinație"
        >
          {otherDecks.length === 0 ? (
            <p className={styles.emptyState}>Creează mai întâi un alt pachet.</p>
          ) : (
            <ul className={styles.deckList}>
              {otherDecks.map((target) => (
                <li key={target.id} className={styles.transferRow}>
                  <span className={styles.deckName}>{target.name}</span>
                  <div className={styles.transferActions}>
                    <button
                      type="button"
                      className={styles.pillAction}
                      aria-label={`Copiază în ${target.name}`}
                      onClick={() => handleTransfer(target.id, "copy")}
                    >
                      Copiază
                    </button>
                    <button
                      type="button"
                      className={`${styles.pillAction} ${styles.pillActionPrimary}`}
                      aria-label={`Mută în ${target.name}`}
                      onClick={() => handleTransfer(target.id, "move")}
                    >
                      Mută
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}

      <div className={styles.searchWrap}>
        <span className={styles.searchIcon}>
          <SearchIcon />
        </span>
        <input
          type="search"
          className={styles.searchInput}
          value={query}
          placeholder="Caută..."
          aria-label="Caută cuvânt"
          onChange={(event) => setQuery(event.target.value)}
        />
      </div>

      {visibleCards.length === 0 ? (
        <p className={styles.emptyState}>
          {deck.cards.length === 0
            ? "Nicio carte încă."
            : "Niciun rezultat."}
        </p>
      ) : (
        <ul className={styles.cardGrid}>
          {visibleCards.map((card) => {
            const isSelected = selectedIds.includes(card.id);
            return (
              <li key={card.id} className={styles.gridCardItem}>
                <button
                  type="button"
                  className={`${styles.gridCard} ${isSelected ? styles.gridCardSelected : ""}`}
                  aria-pressed={isSelecting ? isSelected : undefined}
                  onPointerDown={() => startLongPress(card.id)}
                  onPointerUp={clearLongPress}
                  onPointerLeave={clearLongPress}
                  onPointerCancel={clearLongPress}
                  onClick={() => handleCardClick(card)}
                >
                  {isSelecting ? (
                    <span
                      className={`${styles.selectBox} ${isSelected ? styles.selectBoxChecked : ""}`}
                      aria-hidden="true"
                    >
                      {isSelected ? "✓" : ""}
                    </span>
                  ) : null}
                  <h2 className={styles.cardWord}>{card.word}</h2>
                  <ul className={styles.tabooList}>
                    {card.tabooWords.map((word) => (
                      <li key={word} className={styles.tabooItem}>
                        {word}
                      </li>
                    ))}
                  </ul>
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {editingCard ? (
        <CardEditorModal
          initialCard={editingCard}
          title="Editează cartea"
          onSave={(draft) => onUpdateCard?.(deck.id, editingCard.id, draft) ?? null}
          onClose={() => setEditingCard(null)}
        />
      ) : null}

      {isAddingCard ? (
        <CardEditorModal
          initialCard={null}
          title="Carte nouă"
          onSave={(draft) => onAddCard?.(deck.id, draft) ?? null}
          onClose={() => setIsAddingCard(false)}
        />
      ) : null}
    </section>
  );
}
