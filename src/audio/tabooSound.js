let cachedAudio = null;

export function playTabooSound(AudioCtor = globalThis.Audio) {
  if (typeof AudioCtor !== "function") {
    return;
  }
  try {
    if (!cachedAudio || !(cachedAudio instanceof AudioCtor)) {
      const base = import.meta.env?.BASE_URL ?? "/";
      cachedAudio = new AudioCtor(`${base}sounds/taboo-buzzer.wav`);
    }
    cachedAudio.currentTime = 0;
    const result = cachedAudio.play?.();
    if (result && typeof result.catch === "function") {
      result.catch(() => {});
    }
  } catch {
    // Degrade silently when browser blocks or lacks audio playback.
  }
}
