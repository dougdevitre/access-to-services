import { readFileSync } from "node:fs";
import path from "node:path";
import { JSDOM } from "jsdom";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  EXIT_URL,
  SHIFT_PRESSES,
  SHIFT_WINDOW_MS,
  clearSaved,
  createShiftCounter,
  init,
  leave,
} from "../site/safety/safety.js";
import { DATA_KEYS, MODE_KEY } from "../storage.js";

/*
 * The safety parts of the site: Quick exit, the danger-first question and the
 * safety help. site/safety/ holds the code. It is shared with the other Access
 * To apps, so these tests cover the shared code and this site's own page.
 */
const read = (file) => readFileSync(path.join(process.cwd(), file), "utf8");
const SAVED_KEYS = [...DATA_KEYS, MODE_KEY];

/** A stand-in for localStorage or sessionStorage. */
function fakeStorage(entries = {}) {
  const data = new Map(Object.entries(entries));
  return {
    get length() {
      return data.size;
    },
    key: (i) => [...data.keys()][i] ?? null,
    getItem: (k) => (data.has(k) ? data.get(k) : null),
    removeItem: (k) => data.delete(k),
    keys: () => [...data.keys()],
  };
}

/** Press Shift alone once: key down, then key up. */
function press(counter, at) {
  counter.down("Shift");
  return counter.up("Shift", at);
}

afterEach(() => {
  vi.useRealTimers();
});

describe("the Shift shortcut", () => {
  it("fires on the third clean press", () => {
    const c = createShiftCounter();
    expect(press(c, 0)).toEqual({ count: 1, counted: true, fired: false });
    expect(press(c, 500)).toEqual({ count: 2, counted: true, fired: false });
    expect(press(c, 1000)).toEqual({ count: SHIFT_PRESSES, counted: true, fired: true });
    expect(c.count).toBe(0);
  });

  it("starts again when any other key is pressed", () => {
    const c = createShiftCounter();
    press(c, 0);
    press(c, 100);
    c.down("a");
    expect(c.count).toBe(0);
    expect(press(c, 200).fired).toBe(false);
    expect(c.count).toBe(1);
  });

  it("does not count Shift held with another key, such as a capital letter or Shift+Tab", () => {
    const c = createShiftCounter();
    for (const other of ["A", "Tab"]) {
      c.down("Shift");
      c.down(other);
      expect(c.up("Shift", 0)).toEqual({ count: 0, counted: false, fired: false });
    }
  });

  it("does not count Shift held while clicking or scrolling", () => {
    const c = createShiftCounter();
    press(c, 0);
    c.down("Shift");
    c.interrupt();
    expect(c.up("Shift", 100)).toEqual({ count: 1, counted: false, fired: false });
    expect(press(c, 200).count).toBe(2);
  });

  it("does not count a key that is held down and repeats", () => {
    const c = createShiftCounter();
    c.down("Shift");
    c.down("Shift", { repeat: true });
    c.down("Shift", { repeat: true });
    expect(c.up("Shift", 0).count).toBe(1);
  });

  it("ignores a Shift key-up that had no key-down in this page", () => {
    const c = createShiftCounter();
    press(c, 0);
    expect(c.up("Shift", 100)).toEqual({ count: 1, counted: false, fired: false });
  });

  it("starts a new count when the time window has passed", () => {
    const c = createShiftCounter();
    press(c, 0);
    press(c, 1000);
    expect(c.expired(SHIFT_WINDOW_MS + 1)).toBe(true);
    expect(press(c, SHIFT_WINDOW_MS + 1)).toEqual({ count: 1, counted: true, fired: false });
    expect(press(c, SHIFT_WINDOW_MS + 500).fired).toBe(false);
    expect(press(c, SHIFT_WINDOW_MS + 900).fired).toBe(true);
  });

  it("waits for three presses within five seconds", () => {
    expect(SHIFT_PRESSES).toBe(3);
    expect(SHIFT_WINDOW_MS).toBe(5000);
  });
});

describe("deleting saved data", () => {
  it("removes keys by prefix and by name, in every storage, and leaves the rest", () => {
    const local = fakeStorage({ "sdoh-intake-session": "1", "sdoh-client-history": "2", "other-app": "3", "kit-draft": "4" });
    const session = fakeStorage({ "sdoh-storage-mode": "5", note: "6" });
    const removed = clearSaved({ prefixes: ["kit-"], keys: SAVED_KEYS }, [local, session]);
    expect(removed).toBe(4);
    expect(local.keys()).toEqual(["other-app"]);
    expect(session.keys()).toEqual(["note"]);
  });

  it("removes nothing when the page names nothing to remove", () => {
    const local = fakeStorage({ "sdoh-intake-session": "1" });
    expect(clearSaved({}, [local])).toBe(0);
    expect(clearSaved(undefined, [local])).toBe(0);
    expect(local.keys()).toEqual(["sdoh-intake-session"]);
  });

  it("carries on when a browser blocks storage", () => {
    const blocked = {
      get length() {
        throw new Error("blocked");
      },
    };
    const local = fakeStorage({ "sdoh-client-history": "1" });
    expect(clearSaved({ keys: SAVED_KEYS }, [null, undefined, blocked, local])).toBe(1);
  });
});

describe("leaving", () => {
  function fakeWindow() {
    const steps = [];
    const cover = {
      className: "",
      attrs: {},
      styles: {},
      setAttribute(name, value) {
        this.attrs[name] = value;
      },
      style: {
        setProperty(name, value) {
          cover.styles[name] = value;
        },
      },
    };
    const local = fakeStorage({ "sdoh-client-history": "1", keep: "2" });
    const win = {
      document: {
        title: "Access to Services: screening and referral tool",
        createElement: () => cover,
        body: { appendChild: (el) => steps.push(el === cover ? "cover" : "other") },
        documentElement: { classList: { add: (name) => steps.push(`class:${name}`) } },
      },
      localStorage: {
        ...local,
        get length() {
          return local.length;
        },
        removeItem: (k) => {
          steps.push(`remove:${k}`);
          local.removeItem(k);
        },
      },
      sessionStorage: fakeStorage(),
      addEventListener: vi.fn(),
      location: { replace: vi.fn((url) => steps.push(`replace:${url}`)) },
    };
    return { win, steps, cover, local };
  }

  it("covers the page, then deletes saved data, then replaces the page with the weather site", () => {
    const { win, steps, cover, local } = fakeWindow();
    const announce = vi.fn();
    leave(win, { clear: { keys: SAVED_KEYS }, announce });

    expect(steps).toEqual(["cover", "class:at-is-leaving", "remove:sdoh-client-history", `replace:${EXIT_URL}`]);
    expect(local.keys()).toEqual(["keep"]);
    expect(win.document.title).toBe("Loading");
    // Set through the style object, which the site's strict style policy allows.
    expect(cover.styles).toMatchObject({ position: "fixed", inset: "0", "background-color": "#ffffff" });
    expect(announce).toHaveBeenCalledWith("leaving");
    expect(win.location.replace).toHaveBeenCalledTimes(1);
  });

  it("tells the tool it is leaving, so the tool does not stop to ask", () => {
    const { win } = fakeWindow();
    leave(win);
    expect(win.__accessToLeaving).toBe(true);
    const [type, handler, capture] = win.addEventListener.mock.calls[0];
    expect(type).toBe("beforeunload");
    expect(capture).toBe(true);
    const event = { stopImmediatePropagation: vi.fn() };
    handler(event);
    expect(event.stopImmediatePropagation).toHaveBeenCalled();
  });

  it("still leaves when the cover cannot be drawn", () => {
    const { win } = fakeWindow();
    win.document.createElement = () => {
      throw new Error("no DOM");
    };
    leave(win, { clear: { keys: SAVED_KEYS } });
    expect(win.location.replace).toHaveBeenCalledWith(EXIT_URL);
  });

  it("goes to a weather site over https", () => {
    expect(EXIT_URL).toBe("https://www.weather.gov/");
  });
});

describe("site/safety/safety.js", () => {
  const script = read("site/safety/safety.js");

  it("can delete from the browser's storage, and can do nothing else with it", () => {
    expect(script).toMatch(/\.removeItem\(/);
    expect(script).not.toMatch(/\.(setItem|getItem)\(|\.clear\(\)/);
    expect(script).not.toMatch(/\b(indexedDB|document\.cookie|caches)\b/);
  });

  it("sends nothing anywhere", () => {
    expect(script).not.toMatch(/\b(fetch|XMLHttpRequest|sendBeacon|WebSocket|EventSource)\b/);
    // The only address in the code is the weather site. The comment at the top cites a design guide.
    const code = script.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
    expect(new Set(code.match(/https?:\/\/[^"'`\s]+/g))).toEqual(new Set([EXIT_URL]));
  });
});

describe("site/index.html", () => {
  const html = read("site/index.html");
  const body = html.replace(/<!--[\s\S]*?-->/g, "").split(/<body[^>]*>/)[1];
  const text = body.replace(/<[^>]+>/g, "").replace(/\s+/g, " ");

  it("shows 911 and 988 before the tool loads, word for word, in English and Spanish", () => {
    const line = body.match(/<p class="at-crisis-line"[^>]*>[\s\S]*?<\/p>/)?.[0] ?? "";
    const words = line.replace(/<[^>]+>/g, "").replace(/\s+/g, " ");
    expect(words).toContain("In danger now? Call 911. For crisis support, call or text 988.");
    expect(words).toContain("¿Está en peligro ahora? Llame al 911. Para apoyo en crisis, llame o envíe un texto al 988.");
    expect(line.match(/href="tel:911"/g)).toHaveLength(2);
    expect(line.match(/href="tel:988"/g)).toHaveLength(2);
    // The tool has its own crisis bar. This line shows until the tool is on screen, and always when JavaScript is off.
    expect(line).toContain("data-gate-only");
    expect(body.indexOf("at-crisis-line")).toBeLessThan(body.indexOf('id="root"'));
  });

  it("asks about danger first, before the tool, in both languages", () => {
    expect(body.indexOf("data-safety-panel")).toBeLessThan(body.indexOf('id="root"'));
    for (const words of [
      "Is anyone in danger right now?", "¿Alguien está en peligro ahora mismo?",
      "Yes. Show me help now.", "Sí. Quiero ayuda ahora.",
      "No. Continue to the tool.", "No. Continuar a la herramienta.",
    ]) expect(text).toContain(words);
  });

  it("gives the help numbers, how Quick exit works and how to clear history, in both languages", () => {
    for (const words of [
      "1-800-799-7233", "text START to 88788", "envíe START al 88788",
      "En español: llame al 988 y marque 2, o envíe AYUDA al 988.",
      "It opens a weather website in place of this one. You can also press the Shift key 3 times.",
      "Abre un sitio web del tiempo en lugar de este. También puede presionar la tecla Shift (Mayús) 3 veces.",
      "Quick exit does not erase your browsing history.", "La Salida rápida no borra su historial de navegación.",
      "How to clear your history", "Cómo borrar su historial",
      "Remove only this site", "Quite solo este sitio",
      "If someone may be watching this device", "Si alguien puede estar vigilando este dispositivo",
    ]) expect(text).toContain(words);
    // Each language has its own block, so a screen reader reads each in the right voice.
    for (const part of ["data-help-now", "data-about-exit", "data-clear-history"]) {
      const block = body.slice(body.indexOf(part));
      expect(block.indexOf('<div lang="en">'), part).toBeGreaterThan(-1);
      expect(block.indexOf('<div lang="es">'), part).toBeGreaterThan(block.indexOf('<div lang="en">'));
    }
  });

  it("says the Spanish text has not been reviewed by a translator yet", () => {
    expect(text).toContain("Esta traducción al español todavía no ha sido revisada por un traductor profesional.");
  });

  it("says on the button and in the help that Quick exit deletes saved data without asking", () => {
    const button = body.match(/<a class="at-exit-button"[^>]*>[\s\S]*?<\/a>/)?.[0] ?? "";
    const words = button.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
    expect(words).toContain("Leaves this site. Deletes saved data.");
    expect(words).toContain("Sale de este sitio. Borra los datos guardados.");
    expect(text).toContain("Quick exit deletes anything this tool saved in this browser, including saved screenings. It does not ask first.");
    expect(text).toContain("La Salida rápida borra todo lo que esta herramienta guardó en este navegador, incluso las evaluaciones guardadas. No pregunta antes.");
  });

  it("has Quick exit as real links that tell the next site nothing", () => {
    const links = body.match(/<a[^>]*data-quick-exit[^>]*>/g) ?? [];
    expect(links).toHaveLength(2);
    for (const link of links) {
      expect(link).toContain('href="./leave.html"');
      expect(link).toContain('rel="nofollow noreferrer"');
    }
    expect(html).toContain('<meta name="referrer" content="no-referrer" />');
  });

  it("puts Skip to main content first for the Tab key, and Quick exit second", () => {
    const firstLinks = (body.match(/<a\b[^>]*>/g) ?? []).slice(0, 2);
    expect(firstLinks[0]).toContain("data-skip-main");
    expect(firstLinks[0]).toContain('href="#safety"');
    expect(firstLinks[1]).toContain("data-quick-exit");
  });

  it("deletes exactly what the tool can save: the screenings and the saving switch", () => {
    const named = body.match(/data-clear-keys="([^"]*)"/)?.[1].split(/\s+/) ?? [];
    expect([...named].sort()).toEqual([...SAVED_KEYS].sort());
    expect(body).not.toContain("data-clear-prefix");
  });

  it("loads the safety script before the tool", () => {
    expect(body.indexOf("./safety/safety.js")).toBeGreaterThan(-1);
    expect(body.indexOf("./safety/safety.js")).toBeLessThan(body.indexOf("./main.jsx"));
    expect(html).toContain('<link rel="stylesheet" href="./safety/safety.css" />');
  });

  it("has every part the safety script looks for", () => {
    const script = read("site/safety/safety.js");
    const parts = new Set([...script.matchAll(/\[(data-[a-z-]+)\]/g)].map((m) => m[1]));
    expect(parts.size).toBeGreaterThanOrEqual(13);
    for (const part of parts) expect(body, part).toMatch(new RegExp(`\\s${part}[\\s=>]`));
    // The script hides the tool until the question is answered, then moves focus into it.
    expect(body).toMatch(/data-safety-panel[^>]*data-app="#root"[^>]*data-focus="#main"/);
    expect(body).toContain('<div id="root"></div>');
    expect(read("site/main.jsx")).toContain('<main id="main" tabIndex={-1}>');
  });
});

describe("site/public/leave.html (Quick exit when JavaScript is off)", () => {
  const html = read("site/public/leave.html");

  it("sends the person straight to the same weather site, and tells it nothing", () => {
    expect(html).toContain(`<meta http-equiv="refresh" content="0; url=${EXIT_URL}" />`);
    expect(html).toContain(`<a href="${EXIT_URL}" rel="nofollow noreferrer">`);
    expect(html).toContain('<meta name="referrer" content="no-referrer" />');
    const urls = html.replace(/<!--[\s\S]*?-->/g, "").match(/https?:\/\/[^"'\s<]+/g) ?? [];
    expect(new Set(urls)).toEqual(new Set([EXIT_URL]));
  });

  it("has a neutral title, no script and no style, and does not name this site", () => {
    expect(html).toContain("<title>Loading</title>");
    expect(html).not.toMatch(/<script|<style|\sstyle=|\son[a-z]+=/i);
    expect(html).not.toMatch(/services|screening|sdoh/i);
  });
});

/* ------------------------------------------------------------------ */
/* The real page in jsdom, a browser-like page, with the script running */
/* ------------------------------------------------------------------ */

const HTML = read("site/index.html");

/** Open the page and start the safety script on it. Nothing here can reach a real website. */
function open({ html = HTML, saved = {}, lang, toolLoaded = true } = {}) {
  const dom = new JSDOM(html, { url: "https://services.example/" });
  const { document } = dom.window;
  if (lang) document.documentElement.lang = lang;
  for (const [key, value] of Object.entries(saved)) dom.window.localStorage.setItem(key, value);
  // site/main.jsx draws the tool inside #root, with <main id="main"> around it.
  const root = document.querySelector("#root");
  if (toolLoaded && root) root.innerHTML = '<nav class="crisis-bar"></nav><main id="main" tabindex="-1"><label>Client ID <input /></label></main>';

  const replace = vi.fn();
  const win = {
    document,
    localStorage: dom.window.localStorage,
    sessionStorage: dom.window.sessionStorage,
    addEventListener: (...args) => dom.window.addEventListener(...args),
    setTimeout: (...args) => setTimeout(...args),
    clearTimeout: (...args) => clearTimeout(...args),
    scrollTo: vi.fn(),
    location: { replace },
  };
  const safety = init(document, win);

  const one = (selector) => document.querySelector(selector);
  const click = (target) => {
    const el = typeof target === "string" ? one(target) : target;
    const event = new dom.window.MouseEvent("click", { bubbles: true, cancelable: true });
    el.dispatchEvent(event);
    return event;
  };
  const key = (type, name, extra = {}) =>
    document.dispatchEvent(new dom.window.KeyboardEvent(type, { key: name, bubbles: true, ...extra }));
  const pressShift = () => {
    key("keydown", "Shift");
    key("keyup", "Shift");
  };
  const savedKeys = () => Object.keys(dom.window.localStorage).sort();

  return {
    dom,
    document,
    win,
    replace,
    safety,
    one,
    click,
    key,
    pressShift,
    savedKeys,
    root,
    panel: one("[data-safety-panel]"),
    help: one("[data-help-now]"),
    history: one("[data-clear-history]"),
    status: one("[data-exit-status]"),
    dots: () => [...document.querySelectorAll("[data-exit-dots] > *")].map((dot) => dot.classList.contains("is-on")),
  };
}

describe("the page, with JavaScript on", () => {
  describe("danger first", () => {
    it("asks the question first and keeps the tool hidden until it is answered", () => {
      const page = open();
      expect(page.panel.hidden).toBe(false);
      expect(page.one("#at-gate-title").textContent).toContain("Is anyone in danger right now?");
      expect(page.root.hidden).toBe(true);
      // A class backs up the attribute, in case the app's own styles set "display" on its root.
      expect(page.root.classList.contains("at-hidden")).toBe(true);
      // Help and the history steps are folded away, one tap from the question.
      expect(page.help.hidden).toBe(true);
      expect(page.history.hidden).toBe(true);
      // The tool's crisis bar is hidden with the tool, so the page's own line shows 911 and 988.
      expect(page.one(".at-crisis-line").hidden).toBe(false);
      expect(page.document.documentElement.classList.contains("at-js")).toBe(true);
    });

    it("shows the help numbers on Yes, and moves focus to them", () => {
      const page = open();
      const event = page.click("[data-gate-yes]");
      expect(event.defaultPrevented).toBe(true);
      expect(page.help.hidden).toBe(false);
      expect(page.document.activeElement.textContent).toBe("Help now");
      expect(page.root.hidden).toBe(true);
      // No "#help-now" is added to the address, so the Back button has nothing extra to return to.
      expect(page.dom.window.location.hash).toBe("");
    });

    it("shows the tool on No, moves focus into it, and hands the crisis numbers over to the tool's own bar", () => {
      const page = open();
      const event = page.click("[data-gate-no]");
      expect(event.defaultPrevented).toBe(true);
      expect(page.panel.hidden).toBe(true);
      expect(page.panel.classList.contains("at-hidden")).toBe(true);
      expect(page.root.hidden).toBe(false);
      expect(page.root.classList.contains("at-hidden")).toBe(false);
      expect(page.document.activeElement).toBe(page.one("#main"));
      expect(page.win.scrollTo).toHaveBeenCalledWith(0, 0);
      expect(page.one(".at-crisis-line").hidden).toBe(true);
      expect(page.dom.window.location.hash).toBe("");
    });

    it("still shows the tool on No when the tool has not finished loading", () => {
      const page = open({ toolLoaded: false });
      page.click("[data-gate-no]");
      expect(page.root.hidden).toBe(false);
      expect(page.document.activeElement).toBe(page.root);
    });

    it("goes on to the tool from the help numbers", () => {
      const page = open();
      page.click("[data-gate-yes]");
      page.click(page.help.querySelector("[data-gate-no]"));
      expect(page.panel.hidden).toBe(true);
      expect(page.root.hidden).toBe(false);
    });

    it("asks again every time the page is opened, and keeps no record of the answer", () => {
      const first = open();
      first.click("[data-gate-no]");
      expect(first.savedKeys()).toEqual([]);
      expect(first.dom.window.sessionStorage.length).toBe(0);
      expect(first.document.cookie).toBe("");
      const second = open();
      expect(second.root.hidden).toBe(true);
    });
  });

  describe("the keyboard links at the top", () => {
    it("puts Skip to main content first and Quick exit second, ahead of every other link", () => {
      const page = open();
      const [first, second] = page.document.querySelectorAll("a[href]");
      expect(first.textContent).toContain("Skip to main content");
      expect(first.textContent).toContain("Ir al contenido principal");
      expect(second.textContent).toContain("Quick exit");
      expect(second.textContent).toContain("Salida rápida");
      expect(second.hasAttribute("data-quick-exit")).toBe(true);
    });

    it("skips to the question while it is on screen", () => {
      const page = open();
      const event = page.click("[data-skip-main]");
      expect(event.defaultPrevented).toBe(true);
      expect(page.document.activeElement).toBe(page.one("#at-gate-title"));
      expect(page.root.hidden).toBe(true);
      expect(page.dom.window.location.hash).toBe("");
    });

    it("skips to the tool once it is on screen", () => {
      const page = open();
      page.click("[data-gate-no]");
      page.one(".at-exit-button").focus();
      page.click("[data-skip-main]");
      expect(page.document.activeElement).toBe(page.one("#main"));
      expect(page.replace).not.toHaveBeenCalled();
    });
  });

  describe("safety help", () => {
    it("opens the steps for clearing history, and moves focus to them", () => {
      const page = open();
      page.click("[data-show-history]");
      expect(page.history.hidden).toBe(false);
      expect(page.document.activeElement.textContent).toBe("How to clear your history");
      expect(page.dom.window.location.hash).toBe("");
    });

    it("opens again from the top of any screen, and closes with the same link", () => {
      const page = open();
      page.click("[data-gate-no]");

      page.click("[data-open-safety]");
      expect(page.panel.hidden).toBe(false);
      expect(page.help.hidden).toBe(false);
      // The tool stays on the page underneath, with what the person typed.
      expect(page.root.hidden).toBe(false);

      page.click("[data-open-safety]");
      expect(page.panel.hidden).toBe(true);
      expect(page.root.hidden).toBe(false);
    });

    it("puts the person back where they were when it closes", () => {
      const page = open();
      page.click("[data-gate-no]");
      expect(page.win.scrollTo).toHaveBeenLastCalledWith(0, 0);

      // Part of the way down the page, the person opens the help, reads it and closes it.
      page.win.scrollY = 640;
      page.click("[data-open-safety]");
      page.win.scrollY = 0;
      page.click("[data-show-history]");
      page.click("[data-open-safety]");
      expect(page.panel.hidden).toBe(true);
      expect(page.win.scrollTo).toHaveBeenLastCalledWith(0, 640);
      expect(page.document.activeElement).toBe(page.one("[data-open-safety]"));

      // The same from the button inside the help. Focus then goes to the tool.
      page.win.scrollY = 300;
      page.click("[data-open-safety]");
      page.click(page.help.querySelector("[data-gate-no]"));
      expect(page.win.scrollTo).toHaveBeenLastCalledWith(0, 300);
      expect(page.root.contains(page.document.activeElement)).toBe(true);
    });

    it("starts from the top again the next time the help is opened at the top", () => {
      const page = open();
      page.click("[data-gate-no]");
      page.win.scrollY = 640;
      page.click("[data-open-safety]");
      page.click("[data-open-safety]");
      page.win.scrollY = 0;
      page.click("[data-open-safety]");
      page.click("[data-open-safety]");
      expect(page.win.scrollTo).toHaveBeenLastCalledWith(0, 0);
    });

    it("does not let the link in the bar skip the question", () => {
      const page = open();
      page.click("[data-open-safety]");
      page.click("[data-open-safety]");
      expect(page.help.hidden).toBe(false);
      expect(page.root.hidden).toBe(true);
    });
  });

  describe("after Spanish is chosen in the tool", () => {
    it("moves focus to the Spanish help and the Spanish history steps", () => {
      const page = open({ lang: "es" });
      page.click("[data-gate-no]");
      page.click("[data-open-safety]");
      expect(page.document.activeElement.textContent).toBe("Ayuda ahora");
      page.click("[data-show-history]");
      expect(page.document.activeElement.textContent).toBe("Cómo borrar su historial");
    });

    it("says each press of Shift in Spanish", () => {
      vi.useFakeTimers();
      const page = open({ lang: "es" });
      page.pressShift();
      expect(page.status.textContent).toBe("Tecla Shift presionada. Presione 2 veces más para salir de este sitio.");
      page.pressShift();
      expect(page.status.textContent).toBe("Tecla Shift presionada. Presione 1 vez más para salir de este sitio.");
      vi.advanceTimersByTime(SHIFT_WINDOW_MS);
      expect(page.status.textContent).toBe("La salida rápida se canceló por tiempo.");
      page.pressShift();
      page.pressShift();
      page.pressShift();
      expect(page.status.textContent).toBe("Saliendo de este sitio.");
      expect(page.replace).toHaveBeenCalledWith(EXIT_URL);
    });
  });

  describe("Quick exit", () => {
    const saved = {
      "sdoh-storage-mode": "device",
      "sdoh-intake-session": '{"clientId":"T-9"}',
      "sdoh-client-history": '{"T-9":[]}',
      "another-site-setting": "keep",
    };

    it.each([
      ["the button", ".at-exit-button"],
      ["the keyboard link at the top of the page", ".at-skip-exit"],
    ])("leaves from %s: covers the page, deletes saved screenings, and opens the weather site", (_name, selector) => {
      const page = open({ saved });
      const event = page.click(selector);
      // The link's own address (leave.html) is for when JavaScript is off.
      expect(event.defaultPrevented).toBe(true);
      expect(page.replace).toHaveBeenCalledTimes(1);
      expect(page.replace).toHaveBeenCalledWith(EXIT_URL);
      // Saved screenings are gone and saving is switched off. Nothing else in the browser is touched.
      expect(page.savedKeys()).toEqual(["another-site-setting"]);
      expect(page.one("[data-leaving]")).not.toBeNull();
      expect(page.document.title).toBe("Loading");
      expect(page.win.__accessToLeaving).toBe(true);
    });

    it("works before the question is answered", () => {
      const page = open({ saved });
      expect(page.root.hidden).toBe(true);
      page.click(".at-exit-button");
      expect(page.replace).toHaveBeenCalledWith(EXIT_URL);
    });

    it("leaves on the third press of Shift, and says so after each press", () => {
      const page = open({ saved });
      page.pressShift();
      expect(page.status.textContent).toBe("Shift pressed. Press 2 more times to leave this site.");
      expect(page.dots()).toEqual([true, false, false]);
      expect(page.one("[data-exit-dots]").classList.contains("is-active")).toBe(true);

      page.pressShift();
      expect(page.status.textContent).toBe("Shift pressed. Press 1 more time to leave this site.");
      expect(page.dots()).toEqual([true, true, false]);
      expect(page.replace).not.toHaveBeenCalled();

      page.pressShift();
      expect(page.status.textContent).toBe("Leaving this site.");
      expect(page.replace).toHaveBeenCalledWith(EXIT_URL);
      expect(page.savedKeys()).toEqual(["another-site-setting"]);
    });

    it("starts the count again when any other key is pressed", () => {
      const page = open();
      page.pressShift();
      page.pressShift();
      page.key("keydown", "a");
      page.key("keyup", "a");
      expect(page.status.textContent).toBe("");
      expect(page.dots()).toEqual([false, false, false]);
      page.pressShift();
      page.pressShift();
      expect(page.replace).not.toHaveBeenCalled();
    });

    it("says nothing later when another key cancelled the count", () => {
      vi.useFakeTimers();
      const page = open();
      page.pressShift();
      page.key("keydown", "a");
      page.key("keyup", "a");
      vi.advanceTimersByTime(SHIFT_WINDOW_MS * 2);
      expect(page.status.textContent).toBe("");
      expect(page.dots()).toEqual([false, false, false]);
    });

    it("does not count capital letters, Shift+Tab or Shift with a click", () => {
      const page = open();
      for (let i = 0; i < 4; i += 1) {
        page.key("keydown", "Shift");
        page.key("keydown", "A");
        page.key("keyup", "A");
        page.key("keyup", "Shift");
        page.key("keydown", "Shift");
        page.key("keydown", "Tab");
        page.key("keyup", "Tab");
        page.key("keyup", "Shift");
        page.key("keydown", "Shift");
        page.document.dispatchEvent(new page.dom.window.Event("pointerdown", { bubbles: true }));
        page.key("keyup", "Shift");
      }
      expect(page.status.textContent).toBe("");
      expect(page.replace).not.toHaveBeenCalled();
    });

    it("gives up after five seconds, and says so", () => {
      vi.useFakeTimers();
      const page = open();
      page.pressShift();
      page.pressShift();
      vi.advanceTimersByTime(SHIFT_WINDOW_MS);
      expect(page.status.textContent).toBe("Quick exit timed out.");
      expect(page.dots()).toEqual([false, false, false]);
      page.pressShift();
      page.pressShift();
      expect(page.replace).not.toHaveBeenCalled();
      page.pressShift();
      expect(page.replace).toHaveBeenCalledTimes(1);
    });
  });

  describe("the script and the page fit together", () => {
    it("puts everything back when the script is stopped", () => {
      const page = open();
      page.click("[data-gate-no]");
      page.safety.destroy();
      expect(page.panel.hidden).toBe(false);
      expect(page.help.hidden).toBe(false);
      expect(page.history.hidden).toBe(false);
      expect(page.root.hidden).toBe(false);
      expect(page.one(".at-crisis-line").hidden).toBe(false);
      expect(page.document.documentElement.classList.contains("at-js")).toBe(false);
      expect(page.document.querySelectorAll(".at-hidden")).toHaveLength(0);

      // The links are plain links again. Stop the test page from following them.
      page.document.addEventListener("click", (event) => event.preventDefault());
      page.click(".at-exit-button");
      page.pressShift();
      page.pressShift();
      page.pressShift();
      expect(page.replace).not.toHaveBeenCalled();
    });

    it("does nothing on a page that has no safety bar", () => {
      const page = open({ html: '<!doctype html><html lang="en"><body><div id="root"></div></body></html>', toolLoaded: false });
      expect(page.root.hidden).toBe(false);
      page.pressShift();
      page.pressShift();
      page.pressShift();
      expect(page.replace).not.toHaveBeenCalled();
      expect(() => page.safety.destroy()).not.toThrow();
    });
  });
});
