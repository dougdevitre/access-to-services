import { StrictMode, useCallback, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import SDOHIntakeApp from "../intake-app.jsx";
import { t } from "../i18n.js";

const HUB_URL = "https://dougdevitre.org";
const DISCLAIMER_URL = "https://github.com/dougdevitre/access-to-services/blob/main/DISCLAIMER.md";

/**
 * The page around the screening tool: a crisis bar on top and the Access To
 * notice below. Both follow the language chosen inside the tool.
 */
export function Site() {
  const [lang, setLang] = useState("en");
  const onLangChange = useCallback((code) => setLang(code), []);
  const T = (key) => t(lang, key);

  useEffect(() => { document.documentElement.lang = lang; }, [lang]);

  return (
    <>
      <a className="skip-link" href="#main">{T("skipToTool")}</a>
      <nav className="crisis-bar" aria-label={T("urgentHelp")} lang={lang}>
        <ul>
          <li><a href="tel:911">{T("call911")}</a></li>
          <li><a href="tel:988">{T("call988")}</a></li>
          <li><a href="tel:+18007997233">{T("callDv")}</a></li>
        </ul>
      </nav>
      <main id="main" tabIndex={-1}>
        <SDOHIntakeApp onLangChange={onLangChange} />
      </main>
      <footer className="site-notice" lang={lang}>
        <p>
          <strong>{T("noticeLead")}</strong> {T("noticeBody")} <strong>{T("noticeSafety")}</strong> {T("noticeConfirm")}{" "}
          <a href={DISCLAIMER_URL} rel="noopener noreferrer">{T("noticeFull")}</a>.
        </p>
        <p>{T("noticePrivacy")}</p>
        <p>
          {T("partOf")} <a href={HUB_URL} rel="noopener noreferrer">Access To</a>, {T("partOfTagline")}
        </p>
      </footer>
    </>
  );
}

const root = document.getElementById("root");
if (root) {
  createRoot(root).render(
    <StrictMode>
      <Site />
    </StrictMode>,
  );
}
