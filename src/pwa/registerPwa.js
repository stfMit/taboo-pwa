export async function registerPwaUpdate(onNeedRefresh) {
  if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) {
    return () => Promise.resolve();
  }
  try {
    const { registerSW } = await import("virtual:pwa-register");
    return registerSW({
      immediate: true,
      onNeedRefresh
    });
  } catch {
    return () => Promise.resolve();
  }
}
