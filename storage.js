/**
 * Where the screening tool keeps its data.
 *
 * Two modes:
 *
 * - "memory" (the default): nothing is written to the browser. The answers live
 *   only in the open page. Starting a new screening, reloading the page or closing
 *   the tab clears them. Use this on a shared or public computer.
 *
 * - "device": the in-progress session and the screening history are kept in this
 *   browser's localStorage until someone clears them. Staff turn this on
 *   themselves, and only on a private work computer.
 *
 * The other modules call readItem / writeItem / removeItem and never touch
 * localStorage directly, so the mode is decided in one place.
 */

/** Keys that hold client data. clearSavedData() removes every one of them. */
export const DATA_KEYS = ["sdoh-intake-session", "sdoh-client-history"];

/** Holds only the word "device". It is a setting, not client data. */
export const MODE_KEY = "sdoh-storage-mode";

function store() {
  try {
    return typeof localStorage === "undefined" ? null : localStorage;
  } catch {
    // Some browsers throw when storage is blocked.
    return null;
  }
}

/** @returns {"memory" | "device"} */
export function getStorageMode() {
  try {
    return store()?.getItem(MODE_KEY) === "device" ? "device" : "memory";
  } catch {
    return "memory";
  }
}

/**
 * Switch modes. Going back to "memory" also deletes everything that was saved.
 * @param {"memory" | "device"} mode
 * @returns {boolean} true when the browser accepted the change
 */
export function setStorageMode(mode) {
  const s = store();
  if (mode !== "device") {
    clearSavedData();
    try { s?.removeItem(MODE_KEY); } catch { /* nothing to remove */ }
    return true;
  }
  if (!s) return false;
  try {
    s.setItem(MODE_KEY, "device");
    return s.getItem(MODE_KEY) === "device";
  } catch {
    return false;
  }
}

/** Read a saved value. Always null in memory mode. */
export function readItem(key) {
  if (getStorageMode() !== "device") return null;
  try { return store()?.getItem(key) ?? null; } catch { return null; }
}

/** Save a value. Does nothing in memory mode. */
export function writeItem(key, value) {
  if (getStorageMode() !== "device") return false;
  try { store()?.setItem(key, value); return true; } catch { return false; }
}

/** Remove one saved value, in either mode. */
export function removeItem(key) {
  try { store()?.removeItem(key); } catch { /* nothing to remove */ }
}

/** True when this browser holds client data, whatever the current mode is. */
export function hasSavedData() {
  const s = store();
  if (!s) return false;
  try { return DATA_KEYS.some(key => s.getItem(key) !== null); } catch { return false; }
}

/** Delete every saved session and screening from this browser. */
export function clearSavedData() {
  for (const key of DATA_KEYS) removeItem(key);
}
