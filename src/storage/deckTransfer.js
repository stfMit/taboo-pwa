import { serializeDeckForExport } from "../engine/decks.js";

export function buildDeckFileName(name) {
  const safe = String(name ?? "pachet")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `${safe || "pachet"}.taboo.json`;
}

function triggerFileDownload(blob, fileName, doc) {
  const url = URL.createObjectURL(blob);
  const anchor = doc.createElement("a");
  anchor.href = url;
  anchor.download = fileName;
  doc.body.appendChild(anchor);
  anchor.click();
  doc.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

export async function shareOrDownloadDeck(
  deck,
  { nav = globalThis.navigator, doc = globalThis.document } = {}
) {
  const json = serializeDeckForExport(deck);
  const fileName = buildDeckFileName(deck.name);
  const blob = new Blob([json], { type: "application/json" });
  const file =
    typeof File === "function"
      ? new File([blob], fileName, { type: "application/json" })
      : null;

  if (file && nav?.canShare && nav?.share) {
    const shareData = { title: deck.name, files: [file] };
    try {
      if (nav.canShare(shareData)) {
        await nav.share(shareData);
        return "shared";
      }
    } catch (error) {
      if (error?.name === "AbortError") {
        return "cancelled";
      }
    }
  }

  triggerFileDownload(blob, fileName, doc);
  return "downloaded";
}
