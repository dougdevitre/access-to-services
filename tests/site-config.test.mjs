import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const root = process.cwd();
const read = (file) => readFileSync(path.join(root, file), "utf8");

describe("vercel.json", () => {
  const config = JSON.parse(read("vercel.json"));
  const all = Object.fromEntries(
    config.headers.find((block) => block.source === "/(.*)").headers.map((h) => [h.key, h.value]),
  );

  it("builds the site with npm run build into dist", () => {
    expect(config.buildCommand).toBe("npm run build");
    expect(config.outputDirectory).toBe("dist");
  });

  it("sends a content security policy that allows only this site's own files", () => {
    const csp = all["Content-Security-Policy"];
    expect(csp).toContain("default-src 'none'");
    expect(csp).toContain("script-src 'self'");
    expect(csp).toContain("style-src 'self'");
    expect(csp).toContain("connect-src 'self'");
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).not.toMatch(/unsafe-inline|unsafe-eval|https?:|\*/);
  });

  it("sends the other security headers", () => {
    expect(all["X-Content-Type-Options"]).toBe("nosniff");
    expect(all["X-Frame-Options"]).toBe("DENY");
    expect(all["Referrer-Policy"]).toBe("no-referrer");
    expect(all["Strict-Transport-Security"]).toMatch(/^max-age=\d{8,}/);
    expect(all["Permissions-Policy"]).toContain("geolocation=()");
    // The report is copied to the clipboard, so that permission must stay available.
    expect(all["Permissions-Policy"]).not.toContain("clipboard-write");
  });
});

describe("site/index.html", () => {
  const html = read("site/index.html");

  it("has no inline script or style, which the policy would block", () => {
    expect(html).not.toMatch(/<style[\s>]/i);
    expect(html).not.toMatch(/\sstyle=/i);
    expect(html).not.toMatch(/\son[a-z]+=/i);
    for (const tag of html.match(/<script[^>]*>[\s\S]*?<\/script>/gi) ?? []) {
      expect(tag).toMatch(/<script[^>]*\ssrc=/i);
      expect(tag.replace(/<script[^>]*>/i, "").replace(/<\/script>/i, "").trim()).toBe("");
    }
  });

  it("loads nothing from another site", () => {
    expect(html).not.toMatch(/(src|href)=["']https?:/i);
    expect(html).not.toMatch(/(src|href)=["']\/\//i);
  });

  it("shows the crisis numbers even when JavaScript is off", () => {
    const noscript = html.match(/<noscript>[\s\S]*?<\/noscript>/i)?.[0] ?? "";
    expect(noscript).toContain("In danger now? Call 911. For crisis support, call or text 988.");
  });
});

describe("where data is stored", () => {
  // Quick exit (site/safety/safety.js) may delete saved entries and nothing more: tests/safety.test.mjs checks that.
  it("only storage.js reads or writes the browser's storage", () => {
    for (const file of ["intake-app.jsx", "client-history.js", "referral-tracker.js", "resource-matcher.js", "i18n.js", "site/main.jsx"]) {
      expect(read(file), `${file} must go through storage.js`).not.toMatch(/\b(localStorage|sessionStorage|indexedDB|document\.cookie)\b/);
    }
    expect(read("storage.js")).toMatch(/\blocalStorage\b/);
  });
});

describe("the notice", () => {
  it("keeps the Access To safety sentence word for word, in the tool's text and the README", () => {
    const sentence = "In danger now? Call 911. For crisis support, call or text 988.";
    expect(read("i18n.js")).toContain(`noticeSafety: "${sentence}"`);
    expect(read("README.md")).toContain(sentence);
  });
});
