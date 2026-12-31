import styles from "./HomeScreen.module.css";

export default function HomeScreen({
  onStartNewGame,
  onOpenDecks,
  hasSavedMatch = false,
  onResumeGame,
  updateAvailable = false,
  onApplyUpdate
}) {
  return (
    <section className={styles.home}>
      <div className={styles.card}>
        <p className={styles.eyebrow}>Pass &amp; Play</p>
        <h1 className={styles.title}>Taboo</h1>
        <p className={styles.intro}>
          Un singur telefon pentru toată masa. Descrie cuvântul fără să rostești
          cuvintele interzise!
        </p>
      </div>
      <div className={styles.actions}>
        <button
          type="button"
          className={styles.primaryButton}
          onClick={onStartNewGame}
        >
          Joc nou
        </button>
        {hasSavedMatch ? (
          <button
            type="button"
            className={styles.secondaryButton}
            onClick={onResumeGame}
          >
            Continuă jocul
          </button>
        ) : null}
        {onOpenDecks ? (
          <button
            type="button"
            className={styles.secondaryButton}
            onClick={onOpenDecks}
          >
            Pachete
          </button>
        ) : null}
        {updateAvailable ? (
          <div className={styles.updateBanner} role="status">
            <span>Actualizare disponibilă</span>
            <button
              type="button"
              className={styles.updateButton}
              onClick={onApplyUpdate}
            >
              Reîncarcă
            </button>
          </div>
        ) : null}
      </div>
    </section>
  );
}
