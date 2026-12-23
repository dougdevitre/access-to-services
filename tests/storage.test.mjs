// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  DATA_KEYS, MODE_KEY, clearSavedData, getStorageMode, hasSavedData, readItem, removeItem, setStorageMode, writeItem,
} from "../storage.js";
import { getClientScreenings, hasHistory, saveScreening } from "../client-history.js";

beforeEach(() => { localStorage.clear(); sessionStorage.clear(); });
afterEach(() => { vi.restoreAllMocks(); });

describe("memory mode (the default)", () => {
  it("is the mode when nothing has been chosen", () => {
    expect(getStorageMode()).toBe("memory");
  });

  it("writes nothing and reads nothing", () => {
    expect(writeItem("sdoh-intake-session", "{}")).toBe(false);
    expect(readItem("sdoh-intake-session")).toBeNull();
    expect(localStorage.length).toBe(0);
    expect(sessionStorage.length).toBe(0);
  });

  it("does not read data left in the browser by an earlier device-mode session", () => {
    localStorage.setItem("sdoh-client-history", JSON.stringify({ A1: [{ date: "2026-01-01", responses: {} }] }));
    expect(readItem("sdoh-client-history")).toBeNull();
    expect(hasHistory("A1")).toBe(false);
    expect(hasSavedData()).toBe(true);
  });

  it("keeps no screening history", () => {
    saveScreening("A1", { clientId: "A1" }, { food: "concern" }, [], 1);
    expect(getClientScreenings("A1")).toEqual([]);
    expect(hasHistory("A1")).toBe(false);
    expect(localStorage.length).toBe(0);
  });
});

describe("device mode (opt-in)", () => {
  it("stores the setting and then saves and reads values", () => {
    expect(setStorageMode("device")).toBe(true);
    expect(getStorageMode()).toBe("device");
    expect(localStorage.getItem(MODE_KEY)).toBe("device");
    expect(writeItem("sdoh-intake-session", "{\"step\":1}")).toBe(true);
    expect(readItem("sdoh-intake-session")).toBe("{\"step\":1}");
  });

  it("keeps screening history, newest first, and at most 10 per client", () => {
    setStorageMode("device");
    for (let n = 1; n <= 12; n++) saveScreening("A1", { clientId: "A1", n }, { food: "concern" }, [], n);
    const list = getClientScreenings("A1");
    expect(list).toHaveLength(10);
    expect(list[0].compositeScore).toBe(12);
    expect(list[9].compositeScore).toBe(3);
    expect(hasHistory("A1")).toBe(true);
  });

  it("going back to memory mode deletes every saved session and screening", () => {
    setStorageMode("device");
    for (const key of DATA_KEYS) writeItem(key, "{}");
    expect(hasSavedData()).toBe(true);
    setStorageMode("memory");
    expect(getStorageMode()).toBe("memory");
    expect(hasSavedData()).toBe(false);
    expect(localStorage.length).toBe(0);
  });

  it("clearSavedData removes client data but leaves the setting", () => {
    setStorageMode("device");
    for (const key of DATA_KEYS) writeItem(key, "{}");
    clearSavedData();
    expect(hasSavedData()).toBe(false);
    expect(getStorageMode()).toBe("device");
  });

  it("removeItem removes one value", () => {
    setStorageMode("device");
    writeItem("sdoh-intake-session", "{}");
    removeItem("sdoh-intake-session");
    expect(readItem("sdoh-intake-session")).toBeNull();
  });
});

describe("a browser that blocks storage", () => {
  it("stays in memory mode and reports that saving could not be turned on", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new DOMException("blocked", "SecurityError"); });
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new DOMException("blocked", "SecurityError"); });
    expect(setStorageMode("device")).toBe(false);
    expect(getStorageMode()).toBe("memory");
    expect(writeItem("sdoh-intake-session", "{}")).toBe(false);
    expect(readItem("sdoh-intake-session")).toBeNull();
    expect(hasSavedData()).toBe(false);
  });
});

describe("the client-data key list", () => {
  it("covers the two keys the tool writes", () => {
    expect([...DATA_KEYS].sort()).toEqual(["sdoh-client-history", "sdoh-intake-session"]);
    expect(DATA_KEYS).not.toContain(MODE_KEY);
  });
});
