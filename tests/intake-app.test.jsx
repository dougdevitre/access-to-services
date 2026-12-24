// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import SDOHIntakeApp from "../intake-app.jsx";
import directory from "../mo-resources.json";

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  // The tool loads ./mo-resources.json when it starts.
  vi.stubGlobal("fetch", vi.fn(async () => ({ ok: true, json: async () => directory })));
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  delete window.__accessToLeaving;
});

const type = (label, value) => fireEvent.change(screen.getByLabelText(label), { target: { value } });
const press = (name) => fireEvent.click(screen.getByRole("button", { name }));

/** Answer every screening area: the first `concerns` as "Some concern", Safety as a crisis, the rest "No concern". */
function answerScreening({ concerns = 2 } = {}) {
  const groups = screen.getAllByRole("radiogroup");
  expect(groups).toHaveLength(14);
  groups.forEach((group, i) => {
    const [none, some, crisis] = within(group).getAllByRole("radio");
    if (group.getAttribute("aria-label").includes("Safety")) fireEvent.click(crisis);
    else fireEvent.click(i < concerns ? some : none);
  });
}

async function startAndReachResults(clientId) {
  const view = render(<SDOHIntakeApp />);
  // Let the resource directory finish loading: the results step uses it.
  await waitFor(() => expect(fetch).toHaveBeenCalled());
  await act(async () => {});
  type("Client ID", clientId);
  type("County", "St. Louis County");
  type("Monthly Income ($)", "1500");
  press("Begin Screening");
  answerScreening();
  press("View Results");
  return view;
}

describe("the screening flow", () => {
  it("reaches the results and referral steps once the resource directory has loaded", async () => {
    await startAndReachResults("T-1");
    // On the main branch this step threw "Cannot access 'flaggedIds' before initialization".
    expect(screen.getByText("Composite Score")).toBeTruthy();
    expect(screen.getByText(/1-800-799-7233/)).toBeTruthy();

    fireEvent.click(screen.getAllByRole("button", { name: "Referrals & Follow-up" }).at(-1));
    expect(screen.getByText("Matched Resources")).toBeTruthy();
    const refer = screen.getAllByRole("button", { name: "+ Refer" });
    expect(refer.length).toBeGreaterThan(0);
    fireEvent.click(refer[0]);
    expect(screen.getByText("Referral Tracker (1)")).toBeTruthy();
    // The follow-up date and notes fields have real labels.
    expect(screen.getByLabelText("Follow-up").getAttribute("type")).toBe("date");
    expect(screen.getByLabelText("Notes")).toBeTruthy();
  });

  it("names its step markers without unnamed progress bars", () => {
    render(<SDOHIntakeApp />);
    expect(screen.queryAllByRole("progressbar")).toHaveLength(0);
    expect(screen.getByText("Client Intake").getAttribute("aria-current")).toBe("step");
  });
});

describe("memory mode (the default)", () => {
  it("says nothing is saved, and writes nothing to the browser during a whole screening", async () => {
    await startAndReachResults("T-2");
    expect(screen.getByText("Nothing is saved on this computer.")).toBeTruthy();
    fireEvent.click(screen.getAllByRole("button", { name: "Referrals & Follow-up" }).at(-1));
    fireEvent.click(screen.getAllByRole("button", { name: "+ Refer" })[0]);
    expect(localStorage.length).toBe(0);
    expect(sessionStorage.length).toBe(0);

    press("Start New Screening");
    expect(localStorage.length).toBe(0);
    expect(sessionStorage.length).toBe(0);

    // The same client ID brings nothing back.
    type("Client ID", "T-2");
    expect(screen.queryByRole("button", { name: /View Previous/ })).toBeNull();
  });

  it("starts empty again after the page is opened anew", async () => {
    const first = await startAndReachResults("T-3");
    first.unmount();
    render(<SDOHIntakeApp />);
    expect(screen.getByLabelText("Client ID").value).toBe("");
    expect(screen.getByText("Client Intake").getAttribute("aria-current")).toBe("step");
  });

  it("asks before the page is left while answers are on screen", () => {
    render(<SDOHIntakeApp />);
    const before = new Event("beforeunload", { cancelable: true });
    window.dispatchEvent(before);
    expect(before.defaultPrevented).toBe(false);

    type("Client ID", "T-4");
    const after = new Event("beforeunload", { cancelable: true });
    window.dispatchEvent(after);
    expect(after.defaultPrevented).toBe(true);
  });

  it("does not ask when Quick exit is leaving, because leaving fast matters more than the answers", () => {
    render(<SDOHIntakeApp />);
    type("Client ID", "T-4");
    // site/safety/safety.js sets this just before it replaces the page.
    window.__accessToLeaving = true;
    const leaving = new Event("beforeunload", { cancelable: true });
    window.dispatchEvent(leaving);
    expect(leaving.defaultPrevented).toBe(false);
  });

  it("offers to delete screenings an earlier session left in the browser", () => {
    localStorage.setItem("sdoh-client-history", JSON.stringify({ OLD: [{ date: "2026-01-01T00:00:00Z", responses: {} }] }));
    render(<SDOHIntakeApp />);
    expect(screen.getByText(/still holds screenings saved earlier/)).toBeTruthy();
    press("Delete them now");
    expect(localStorage.length).toBe(0);
    expect(screen.queryByText(/still holds screenings saved earlier/)).toBeNull();
  });
});

describe("device mode (opt-in)", () => {
  it("saves the session and the history only after staff turn saving on, and deletes both when they clear it", async () => {
    render(<SDOHIntakeApp />);
    await act(async () => {});
    press("Save screenings on this computer");
    expect(screen.getByText("Screenings are saved in this browser.")).toBeTruthy();
    expect(localStorage.getItem("sdoh-storage-mode")).toBe("device");

    type("Client ID", "T-5");
    expect(localStorage.getItem("sdoh-intake-session")).toContain("T-5");
    press("Begin Screening");
    answerScreening();
    press("View Results");
    press("Start New Screening");
    expect(localStorage.getItem("sdoh-client-history")).toContain("T-5");

    type("Client ID", "T-5");
    expect(screen.getByRole("button", { name: "View Previous (1)" })).toBeTruthy();

    press("Clear saved screenings and stop saving");
    expect(screen.getByText(/cannot be undone/)).toBeTruthy();
    // Nothing is deleted until the second, explicit yes.
    expect(localStorage.getItem("sdoh-client-history")).toContain("T-5");
    press("Yes, delete them");
    expect(localStorage.length).toBe(0);
    expect(screen.getByText("Nothing is saved on this computer.")).toBeTruthy();
    expect(screen.queryByRole("button", { name: /View Previous/ })).toBeNull();
  });

  it("can be cancelled at the confirmation step", () => {
    localStorage.setItem("sdoh-storage-mode", "device");
    render(<SDOHIntakeApp />);
    press("Clear saved screenings and stop saving");
    press("Cancel");
    expect(localStorage.getItem("sdoh-storage-mode")).toBe("device");
    expect(screen.getByRole("button", { name: "Clear saved screenings and stop saving" })).toBeTruthy();
  });

  it("restores the screening in progress when the page is opened again", () => {
    localStorage.setItem("sdoh-storage-mode", "device");
    const first = render(<SDOHIntakeApp />);
    type("Client ID", "T-6");
    first.unmount();
    render(<SDOHIntakeApp />);
    expect(screen.getByLabelText("Client ID").value).toBe("T-6");
  });

  it("follows another tab that turns saving on", () => {
    render(<SDOHIntakeApp />);
    expect(screen.getByText("Nothing is saved on this computer.")).toBeTruthy();
    localStorage.setItem("sdoh-storage-mode", "device");
    act(() => { window.dispatchEvent(new StorageEvent("storage", { key: "sdoh-storage-mode", newValue: "device" })); });
    expect(screen.getByText("Screenings are saved in this browser.")).toBeTruthy();
  });

  it("says so when the browser refuses to save", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new DOMException("blocked", "SecurityError"); });
    render(<SDOHIntakeApp />);
    press("Save screenings on this computer");
    expect(screen.getByRole("alert").textContent).toMatch(/does not allow saving/);
    expect(screen.getByText("Nothing is saved on this computer.")).toBeTruthy();
  });
});

describe("the report dialog", () => {
  it("says the report was copied only when the browser confirms it", async () => {
    const writeText = vi.fn().mockRejectedValueOnce(new Error("denied")).mockResolvedValueOnce(undefined);
    vi.stubGlobal("navigator", { ...navigator, clipboard: { writeText } });
    await startAndReachResults("T-7");

    press("Copy Report");
    const dialog = await screen.findByRole("dialog");
    await waitFor(() => expect(writeText).toHaveBeenCalledTimes(1));
    expect(within(dialog).getByRole("heading").textContent).toMatch(/select the text to copy it/);
    expect(dialog.textContent).toContain("T-7");

    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();

    press("Copy Report");
    await waitFor(() => expect(within(screen.getByRole("dialog")).getByRole("heading").textContent).toBe("Report Copied"));
  });

  it("moves focus into the dialog, keeps Tab inside it and gives focus back on close", async () => {
    await startAndReachResults("T-8");
    const opener = screen.getByRole("button", { name: "Copy Report" });
    opener.focus();
    fireEvent.click(opener);
    const dialog = screen.getByRole("dialog");
    const close = within(dialog).getByRole("button", { name: "Close dialog" });
    expect(document.activeElement).toBe(close);
    expect(dialog.getAttribute("aria-modal")).toBe("true");
    expect(dialog.getAttribute("aria-labelledby")).toBe(within(dialog).getByRole("heading").id);

    // Shift+Tab from the first control wraps to the last one, still inside the dialog.
    fireEvent.keyDown(document, { key: "Tab", shiftKey: true });
    expect(dialog.contains(document.activeElement)).toBe(true);
    expect(document.activeElement).not.toBe(close);
    fireEvent.keyDown(document, { key: "Tab" });
    expect(document.activeElement).toBe(close);

    fireEvent.click(close);
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(opener);
  });
});

describe("where there is no chat", () => {
  it("leaves out the Send to Chat button on a plain website", async () => {
    await startAndReachResults("T-9");
    expect(screen.queryByRole("button", { name: "Send to Chat for Referrals" })).toBeNull();
  });

  it("keeps the Send to Chat button inside Claude, where sendPrompt exists", async () => {
    const sendPrompt = vi.fn();
    vi.stubGlobal("sendPrompt", sendPrompt);
    await startAndReachResults("T-10");
    press("Send to Chat for Referrals");
    expect(sendPrompt).toHaveBeenCalledTimes(1);
    expect(sendPrompt.mock.calls[0][0]).toContain("T-10");
  });
});

describe("language", () => {
  it("tells the page around it which language is chosen", () => {
    const onLangChange = vi.fn();
    render(<SDOHIntakeApp onLangChange={onLangChange} />);
    expect(onLangChange).toHaveBeenLastCalledWith("en");
    fireEvent.change(screen.getByLabelText("Language"), { target: { value: "es" } });
    expect(onLangChange).toHaveBeenLastCalledWith("es");
    expect(screen.getByText("Privacidad en esta computadora")).toBeTruthy();
    expect(screen.getByText("No se guarda nada en esta computadora.")).toBeTruthy();
  });
});
