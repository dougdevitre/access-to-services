import { useState, useCallback, useEffect, useId, useRef } from "react";
import { LANGUAGES, t } from "./i18n.js";
import { matchResources, generateHandoffScript } from "./resource-matcher.js";
import { REFERRAL_STATUSES, STATUS_MAP, createReferral, generateReferralSummary } from "./referral-tracker.js";
import { saveScreening, getClientScreenings, hasHistory, compareScreenings } from "./client-history.js";
import { getStorageMode, setStorageMode, hasSavedData, clearSavedData, readItem, writeItem, removeItem } from "./storage.js";

const DOMAIN_IDS = [
  "food", "housing", "safety", "transportation", "utilities", "financial",
  "employment", "education", "healthcare", "mental_health", "substance_use",
  "social_support", "childcare", "legal",
];

const PROGRAMS = [
  { name: "SNAP", income: 130, pop: "all", domain: "food", apply: "mydss.mo.gov or local FSD office" },
  { name: "WIC", income: 185, pop: "pregnant_children_under5", domain: "food", apply: "Local WIC clinic (signupwic.com)" },
  { name: "Medicaid (Adult)", income: 138, pop: "adults", domain: "healthcare", apply: "mydss.mo.gov" },
  { name: "Medicaid (Children)", income: 300, pop: "children", domain: "healthcare", apply: "mydss.mo.gov", note: "Monthly premium above 150% FPL (CHIP)" },
  { name: "TANF", income: 50, pop: "families_with_children", domain: "financial", apply: "mydss.mo.gov or local FSD office", note: "MO uses a dollar limit far below 50% FPL (e.g. $292/mo for 3) — confirm with FSD" },
  { name: "Child Care Subsidy", income: 150, pop: "families_with_children", domain: "childcare", apply: "mydss.mo.gov" },
  { name: "LIHEAP", income: 150, pop: "all", domain: "utilities", apply: "Local Community Action Agency", note: "MO limit is 60% of state median income (about 170–220% FPL); this screen uses 150%" },
  { name: "School Meals (Free)", income: 130, pop: "school_age", domain: "food", apply: "Through the school" },
  { name: "School Meals (Reduced)", income: 185, pop: "school_age", domain: "food", apply: "Through the school" },
  { name: "Head Start", income: 100, pop: "children_under5", domain: "education", apply: "headstart.gov/center-locator" },
  { name: "Section 8 (HCV)", income: 50, pop: "all", domain: "housing", apply: "Local Public Housing Authority", note: "Limit is 50% of area median income, not FPL; waitlist — apply when open" },
  { name: "SSI", income: 0, pop: "disabled", domain: "financial", apply: "SSA — 1-800-772-1213", note: "Disability determination required" },
];

// 2026 HHS Poverty Guidelines, 48 contiguous states + DC (annual, 100% FPL).
// Source: Federal Register 91 FR 1797 (Jan 15, 2026), doc 2026-00755; effective Jan 13, 2026.
// Update each January: https://aspe.hhs.gov/topics/poverty-economic-mobility/poverty-guidelines
const FPL_2026 = { 1: 15960, 2: 21640, 3: 27320, 4: 33000, 5: 38680, 6: 44360, 7: 50040, 8: 55720 };
const fplFor = (size) => FPL_2026[Math.min(size, 8)] + Math.max(0, size - 8) * 5680;
const fplPct = (income, size) => Math.round((income * 12 / fplFor(size)) * 100);

const RESPONSE_MAP = { no_concern: 0, concern: 1, crisis: 2 };
const RESPONSE_LABELS = { no_concern: "No concern", concern: "Some concern", crisis: "Urgent / Crisis" };
// Text in these colors keeps a contrast of at least 4.5:1 on the light backgrounds used here.
const RESPONSE_COLORS = { no_concern: "#047857", concern: "#b45309", crisis: "#b91c1c" };

const STORAGE_KEY = "sdoh-intake-session";

// The session is kept only in device mode (see storage.js). In the default
// memory mode these read nothing and write nothing.
function loadSession() {
  try {
    const raw = readItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch { return null; }
}

function saveSession(step, intake, responses) {
  writeItem(STORAGE_KEY, JSON.stringify({ step, intake, responses, savedAt: Date.now() }));
}

function clearSession() {
  removeItem(STORAGE_KEY);
}

const INITIAL_INTAKE = {
  clientId: "", forWhom: "self", state: "MO", county: "", urgency: "standard",
  householdSize: 1, monthlyIncome: "", hasChildren: false, childrenAges: "",
  isPregnant: false, isVeteran: false, hasDisability: false, isSenior: false,
  employmentStatus: "unemployed", currentBenefits: [], housingStatus: "stable",
};

/**
 * @param {object} [props]
 * @param {(lang: string) => void} [props.onLangChange] Called with the language code
 *   whenever it changes, so a page around the tool can match it.
 */
export default function SDOHIntakeApp({ onLangChange } = {}) {
  const saved = loadSession();
  const [lang, setLang] = useState(saved?.lang ?? "en");
  const [step, setStep] = useState(saved?.step ?? 0);
  const [intake, setIntake] = useState(saved?.intake ?? INITIAL_INTAKE);
  const [responses, setResponses] = useState(saved?.responses ?? {});
  const [showCopyModal, setShowCopyModal] = useState(false);
  const [copyContent, setCopyContent] = useState("");
  const [copied, setCopied] = useState(false);
  const [referrals, setReferrals] = useState(saved?.referrals ?? []);
  const [resourceData, setResourceData] = useState(null);
  const [handoffScript, setHandoffScript] = useState(null);
  const [showHistory, setShowHistory] = useState(false);
  const [storageMode, setMode] = useState(getStorageMode);
  const [confirmClear, setConfirmClear] = useState(false);
  const [storageBlocked, setStorageBlocked] = useState(false);
  const [savedDataFound, setSavedDataFound] = useState(hasSavedData);

  const T = (key, params) => t(lang, key, params);

  // Inside Claude the page offers sendPrompt(text). On a plain website it does not,
  // so the "Send to Chat" button is left out there.
  const hasChat = typeof sendPrompt === "function";

  useEffect(() => { onLangChange?.(lang); }, [lang, onLangChange]);

  // Another tab can turn saving on or off. Follow it, so the status shown here is true.
  useEffect(() => {
    const sync = () => { setMode(getStorageMode()); setSavedDataFound(hasSavedData()); };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  // Load resource directory on mount
  useEffect(() => {
    fetch("./mo-resources.json")
      .then(r => r.json())
      .then(d => setResourceData(d.resources))
      .catch(() => {});
  }, []);

  // Persist session on changes (device mode only; storageMode is listed so that
  // turning saving on stores the screening already in progress)
  useEffect(() => { saveSession(step, intake, responses); }, [step, intake, responses, storageMode]);

  const updateIntake = (field, value) => setIntake(prev => ({ ...prev, [field]: value }));
  const updateResponse = (domainId, value) => setResponses(prev => ({ ...prev, [domainId]: value }));

  const flaggedIds = DOMAIN_IDS.filter(id => responses[id] && responses[id] !== "no_concern");
  const crisisIds = DOMAIN_IDS.filter(id => responses[id] === "crisis");
  const concernIds = DOMAIN_IDS.filter(id => responses[id] === "concern");
  const compositeScore = DOMAIN_IDS.reduce((sum, id) => sum + (RESPONSE_MAP[responses[id]] || 0), 0);
  const screenedCount = DOMAIN_IDS.filter(id => responses[id]).length;

  // Auto-match resources when reaching results step. This must come after
  // flaggedIds: read any earlier, it throws as soon as the directory has loaded.
  const matchedResources = (step >= 2 && resourceData && flaggedIds.length > 0)
    ? matchResources(resourceData, flaggedIds, intake.county, intake.state)
    : {};

  // In memory mode a reload or a closed tab loses the answers, so ask first.
  const hasUnsavedWork = storageMode === "memory"
    && (screenedCount > 0 || intake.clientId !== "" || intake.monthlyIncome !== "" || intake.county !== "");
  useEffect(() => {
    if (!hasUnsavedWork) return;
    const warn = (e) => {
      // Quick exit (site/safety/safety.js) sets this flag. Leaving fast matters more than the answers.
      if (window.__accessToLeaving) return;
      e.preventDefault();
      e.returnValue = true;
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [hasUnsavedWork]);

  const handleStartSaving = () => {
    if (setStorageMode("device")) {
      setMode("device");
      setStorageBlocked(false);
    } else {
      setStorageBlocked(true);
    }
  };

  const handleClearSaved = () => {
    setStorageMode("memory"); // also deletes every saved session and screening
    setMode("memory");
    setConfirmClear(false);
    setSavedDataFound(false);
  };

  const handleDeleteOldData = () => {
    clearSavedData();
    setSavedDataFound(false);
  };

  const pct = intake.monthlyIncome && intake.householdSize
    ? fplPct(parseFloat(intake.monthlyIncome), parseInt(intake.householdSize))
    : null;

  const eligiblePrograms = PROGRAMS.filter(p => {
    if (pct === null || pct === undefined || isNaN(pct)) return false;
    if (pct > p.income && p.income > 0) return false;
    if (p.pop === "families_with_children" && !intake.hasChildren) return false;
    if (p.pop === "children" && !intake.hasChildren) return false;
    if (p.pop === "children_under5" && !intake.hasChildren) return false;
    if (p.pop === "school_age" && !intake.hasChildren) return false;
    if (p.pop === "pregnant_children_under5" && !intake.isPregnant && !intake.hasChildren) return false;
    if (p.pop === "disabled" && !intake.hasDisability) return false;
    return true;
  });

  // Report always generates in English for case notes interoperability
  const generateReport = useCallback(() => {
    const now = new Date().toLocaleDateString();
    const EN = (key, params) => t("en", key, params);
    const lines = [
      `## SDOH Screening Summary — ${now}`,
      `**Client:** ${intake.clientId || "[Not entered]"} | **For:** ${intake.forWhom}`,
      `**Location:** ${intake.county || "[County]"}, ${intake.state}`,
      `**Household:** ${intake.householdSize} | **Monthly Income:** $${intake.monthlyIncome || "N/A"} | **FPL:** ${pct ? pct + "%" : "N/A"}`,
      `**Urgency:** ${intake.urgency}`,
      "",
      `### Screening Results (Composite: ${compositeScore}/${DOMAIN_IDS.length * 2})`,
      "",
      "| Domain | Response | Score |",
      "|--------|----------|:-----:|",
      ...DOMAIN_IDS.map(id => {
        const r = responses[id] || "not_screened";
        const score = RESPONSE_MAP[r] ?? "—";
        const label = RESPONSE_LABELS[r] || "Not screened";
        return `| ${EN("d." + id)} | ${label} | ${score} |`;
      }),
      "",
    ];

    if (crisisIds.length > 0) {
      lines.push(`### CRISIS Domains`, ...crisisIds.map(id => `- **${EN("d." + id)}**`), "");
    }
    if (concernIds.length > 0) {
      lines.push(`### Concern Domains`, ...concernIds.map(id => `- ${EN("d." + id)}`), "");
    }

    if (eligiblePrograms.length > 0) {
      lines.push(
        "### Potential Benefits Eligibility",
        "",
        "| Program | How to Apply | Notes |",
        "|---------|-------------|-------|",
        ...eligiblePrograms.map(p => `| ${p.name} | ${p.apply} | ${p.note || ""} |`),
        "",
        "Educational screening only — not an eligibility determination.",
      );
    }

    lines.push("", `### Priority Actions`);
    let actionNum = 1;
    if (crisisIds.includes("safety")) {
      lines.push(`${actionNum++}. **IMMEDIATE:** Address safety concern — DV Hotline 1-800-799-7233 or 911 if in danger`);
    }
    flaggedIds.forEach(id => {
      lines.push(`${actionNum++}. ${EN("d." + id)}: [Referral / action needed]`);
    });

    lines.push("", `---`, `*Generated by Access to Services SDOH Intake Tool — ${now}*`);
    return lines.join("\n");
  }, [intake, responses, pct, compositeScore, crisisIds, concernIds, flaggedIds, eligiblePrograms]);

  // Show the report and try to copy it. The dialog says "copied" only when the
  // browser confirms it; otherwise the person can select the text and copy it.
  const showReport = (report) => {
    setCopyContent(report);
    setCopied(false);
    setShowCopyModal(true);
    const write = navigator.clipboard?.writeText(report);
    if (write) write.then(() => setCopied(true), () => setCopied(false));
  };

  const handleCopy = () => showReport(generateReport());

  const handleSendToChat = () => {
    const report = generateReport();
    if (typeof sendPrompt === "function") {
      sendPrompt(`Here are the SDOH screening results for my client. Generate referrals for the flagged domains and build a service plan.\n\n${report}`);
    } else {
      showReport(report);
    }
  };

  const handleReset = () => {
    // Save to history before resetting if we have a client ID and screening data
    if (intake.clientId && screenedCount > 0) {
      saveScreening(intake.clientId, intake, responses, referrals, compositeScore);
    }
    setStep(0);
    setIntake(INITIAL_INTAKE);
    setResponses({});
    setReferrals([]);
    setHandoffScript(null);
    clearSession();
  };

  const handleAddReferral = (domainId, resource) => {
    setReferrals(prev => [...prev, createReferral(domainId, resource.id, resource.name)]);
  };

  const handleUpdateReferral = (index, updates) => {
    setReferrals(prev => prev.map((r, i) => i === index ? { ...r, ...updates, updatedAt: new Date().toISOString() } : r));
  };

  const handleShowHandoff = (resource, domainId) => {
    setHandoffScript(generateHandoffScript(resource, T("d." + domainId), intake.clientId));
  };

  const handleLoadPrevious = (screening) => {
    setIntake(screening.intake);
    setResponses(screening.responses);
    setReferrals(screening.referrals || []);
    setStep(2);
    setShowHistory(false);
  };

  const canProceed = step === 0
    ? intake.householdSize > 0
    : step === 1
      ? screenedCount >= 8
      : true;

  const previousScreenings = intake.clientId ? getClientScreenings(intake.clientId) : [];
  const clientHasPrevious = intake.clientId ? hasHistory(intake.clientId) : false;

  const colors = {
    bg: "var(--bg, #f8fafc)",
    card: "var(--card, #ffffff)",
    text: "var(--text, #1e293b)",
    muted: "var(--muted, #475569)",
    border: "var(--border, #e2e8f0)",
    accent: "#1e6bb8",
    accentLight: "#ebf4fa",
    danger: "#b91c1c",
    dangerLight: "#fef2f2",
    warning: "#b45309",
    warningLight: "#fffbeb",
    success: "#047857",
    successLight: "#ecfdf5",
  };

  const stepLabels = [T("stepIntake"), T("stepScreening"), T("stepResults"), "Referrals & Follow-up"];
  const responseLabelsI18n = { no_concern: T("noConcern"), concern: T("someConcern"), crisis: T("urgentCrisis") };

  return (
    <div lang={lang} style={{ fontFamily: "'Source Sans 3', 'Source Sans Pro', system-ui, sans-serif", color: colors.text, maxWidth: 780, margin: "0 auto", padding: "16px 12px" }}>
      {/* Header */}
      <header style={{ textAlign: "center", marginBottom: 24, padding: "20px 0 16px", borderBottom: `3px solid ${colors.accent}` }}>
        <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 8 }}>
          <select
            value={lang}
            onChange={e => setLang(e.target.value)}
            aria-label={T("language")}
            style={{ padding: "4px 8px", borderRadius: 4, border: `1px solid ${colors.border}`, fontSize: 12, background: "#fff" }}
          >
            {LANGUAGES.map(l => <option key={l.code} value={l.code}>{l.label}</option>)}
          </select>
        </div>
        <h1 style={{ fontSize: 22, fontWeight: 700, color: colors.accent, margin: 0, letterSpacing: "-0.01em" }}>{T("appTitle")}</h1>
        <p style={{ fontSize: 13, color: colors.muted, margin: "4px 0 0" }}>{T("appSubtitle")}</p>
      </header>

      {/* Step indicator */}
      <nav aria-label="Screening progress" style={{ display: "flex", gap: 4, marginBottom: 24 }}>
        {stepLabels.map((label, i) => (
          <div key={i} style={{ flex: 1, textAlign: "center" }}>
            <div aria-hidden="true" style={{ height: 4, borderRadius: 2, marginBottom: 6, background: i <= step ? colors.accent : colors.border, transition: "background 0.3s" }} />
            <span aria-current={i === step ? "step" : undefined} style={{ fontSize: 12, color: i <= step ? colors.accent : colors.muted, fontWeight: i === step ? 700 : 400 }}>{label}</span>
          </div>
        ))}
      </nav>

      {/* STEP 0: Intake */}
      {step === 0 && (
        <div role="form" aria-label={T("stepIntake")}>
          <section aria-labelledby="storage-heading" style={{ background: colors.accentLight, border: `1px solid ${colors.border}`, borderRadius: 8, padding: "12px 14px", marginBottom: 20 }}>
            <h2 id="storage-heading" style={{ fontSize: 15, fontWeight: 700, color: colors.text, margin: "0 0 6px" }}>{T("storageTitle")}</h2>
            {storageMode === "memory" ? (
              <>
                <p style={{ fontSize: 14, margin: "0 0 10px" }}>{T("storageMemoryStatus")}</p>
                {savedDataFound && (
                  <p role="status" style={{ fontSize: 14, margin: "0 0 10px" }}>
                    {T("storageOldData")}{" "}
                    <button type="button" onClick={handleDeleteOldData} style={{ padding: "6px 12px", borderRadius: 6, border: `1px solid ${colors.danger}`, background: "#fff", color: colors.danger, fontSize: 14, fontWeight: 600, cursor: "pointer" }}>
                      {T("storageDeleteOld")}
                    </button>
                  </p>
                )}
                <button type="button" onClick={handleStartSaving} style={{ padding: "8px 14px", borderRadius: 6, border: `1px solid ${colors.accent}`, background: "#fff", color: colors.accent, fontSize: 14, fontWeight: 600, cursor: "pointer" }}>
                  {T("storageRemember")}
                </button>
                <p style={{ fontSize: 13, color: "#475569", margin: "8px 0 0" }}>{T("storageRememberHelp")}</p>
                {storageBlocked && <p role="alert" style={{ fontSize: 14, color: "#b91c1c", margin: "8px 0 0" }}>{T("storageUnavailable")}</p>}
              </>
            ) : (
              <>
                <p style={{ fontSize: 14, margin: "0 0 10px" }}>{T("storageDeviceStatus")}</p>
                {!confirmClear ? (
                  <button type="button" onClick={() => setConfirmClear(true)} style={{ padding: "8px 14px", borderRadius: 6, border: `1px solid ${colors.danger}`, background: "#fff", color: "#b91c1c", fontSize: 14, fontWeight: 600, cursor: "pointer" }}>
                    {T("storageClear")}
                  </button>
                ) : (
                  <div role="group" aria-label={T("storageClear")}>
                    <p role="alert" style={{ fontSize: 14, margin: "0 0 8px" }}>{T("storageClearConfirm")}</p>
                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                      <button type="button" onClick={handleClearSaved} style={{ padding: "8px 14px", borderRadius: 6, border: "none", background: "#b91c1c", color: "#fff", fontSize: 14, fontWeight: 600, cursor: "pointer" }}>
                        {T("storageClearYes")}
                      </button>
                      <button type="button" onClick={() => setConfirmClear(false)} style={{ padding: "8px 14px", borderRadius: 6, border: `1px solid ${colors.border}`, background: "#fff", color: colors.text, fontSize: 14, fontWeight: 600, cursor: "pointer" }}>
                        {T("storageCancel")}
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </section>

          <Section title={T("clientInfo")}>
            <Row>
              <Field id="clientId" label={T("clientId")} value={intake.clientId} onChange={v => updateIntake("clientId", v)} placeholder={T("clientIdPlaceholder")} />
              {clientHasPrevious && (
                <div style={{ alignSelf: "flex-end", marginBottom: 8 }}>
                  <button onClick={() => setShowHistory(true)} style={{ padding: "7px 12px", borderRadius: 6, border: `1px solid ${colors.accent}`, background: colors.accentLight, color: colors.accent, fontSize: 12, fontWeight: 600, cursor: "pointer" }}>
                    View Previous ({previousScreenings.length})
                  </button>
                </div>
              )}
              <SelectField id="forWhom" label={T("forWhom")} value={intake.forWhom} onChange={v => updateIntake("forWhom", v)} options={[["self",T("forWhomSelf")],["child",T("forWhomChild")],["family",T("forWhomFamily")],["client",T("forWhomClient")]]} />
            </Row>
            <Row>
              <SelectField id="state" label={T("state")} value={intake.state} onChange={v => updateIntake("state", v)} options={[["MO","Missouri"],["IL","Illinois"],["KS","Kansas"],["other","Other"]]} />
              <Field id="county" label={T("county")} value={intake.county} onChange={v => updateIntake("county", v)} placeholder={T("countyPlaceholder")} />
            </Row>
            <Row>
              <SelectField id="urgency" label={T("urgency")} value={intake.urgency} onChange={v => updateIntake("urgency", v)} options={[["crisis",T("urgencyCrisis")],["this_week",T("urgencyWeek")],["standard",T("urgencyStandard")]]} />
            </Row>
          </Section>

          <Section title={T("household")}>
            <Row>
              <Field id="householdSize" label={T("householdSize")} type="number" value={intake.householdSize} onChange={v => updateIntake("householdSize", Math.max(1, parseInt(v) || 1))} min={1} max={15} />
              <Field id="monthlyIncome" label={T("monthlyIncome")} type="number" value={intake.monthlyIncome} onChange={v => updateIntake("monthlyIncome", v)} placeholder={T("monthlyIncomePlaceholder")} min={0} />
            </Row>
            {pct !== null && !isNaN(pct) && (
              <div role="status" style={{ background: pct <= 138 ? colors.successLight : pct <= 200 ? colors.warningLight : colors.accentLight, padding: "8px 12px", borderRadius: 6, marginBottom: 12, fontSize: 13 }}>
                <strong>{pct}% {T("fplLabel")}</strong>
                {pct <= 138 && ` — ${T("medicaidLikely")}`}
                {pct <= 130 && ` — ${T("snapLikely")}`}
              </div>
            )}
            <Row>
              <SelectField id="employmentStatus" label={T("employment")} value={intake.employmentStatus} onChange={v => updateIntake("employmentStatus", v)} options={[["employed",T("employed")],["unemployed",T("unemployed")],["underemployed",T("underemployed")],["retired",T("retired")],["unable_to_work",T("unableToWork")],["student",T("student")]]} />
              <SelectField id="housingStatus" label={T("housingStatus")} value={intake.housingStatus} onChange={v => updateIntake("housingStatus", v)} options={[["stable",T("housingStable")],["at_risk",T("housingAtRisk")],["shelter",T("housingShelter")],["unsheltered",T("housingUnsheltered")],["transitional",T("housingTransitional")],["doubled_up",T("housingDoubledUp")]]} />
            </Row>
          </Section>

          <Section title={T("specialCircumstances")}>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }} role="group" aria-label={T("specialCircumstances")}>
              <Toggle label={T("hasChildren")} checked={intake.hasChildren} onChange={v => updateIntake("hasChildren", v)} />
              <Toggle label={T("pregnant")} checked={intake.isPregnant} onChange={v => updateIntake("isPregnant", v)} />
              <Toggle label={T("veteran")} checked={intake.isVeteran} onChange={v => updateIntake("isVeteran", v)} />
              <Toggle label={T("hasDisability")} checked={intake.hasDisability} onChange={v => updateIntake("hasDisability", v)} />
              <Toggle label={T("ageSixtyPlus")} checked={intake.isSenior} onChange={v => updateIntake("isSenior", v)} />
            </div>
            {intake.hasChildren && (
              <div style={{ marginTop: 8 }}>
                <Field id="childrenAges" label={T("childrenAges")} value={intake.childrenAges} onChange={v => updateIntake("childrenAges", v)} placeholder={T("childrenAgesPlaceholder")} />
              </div>
            )}
          </Section>
        </div>
      )}

      {/* STEP 1: SDOH Screening */}
      {step === 1 && (
        <div role="form" aria-label={T("stepScreening")}>
          <div role="alert" style={{ background: colors.accentLight, padding: "10px 14px", borderRadius: 8, marginBottom: 16, fontSize: 13, color: colors.accent }}>
            <strong>Instructions:</strong> {T("screeningInstructions")}
          </div>

          {intake.urgency === "crisis" && (
            <div role="alert" style={{ background: colors.dangerLight, border: `1px solid ${colors.danger}`, padding: "10px 14px", borderRadius: 8, marginBottom: 16, fontSize: 13 }}>
              <strong style={{ color: colors.danger }}>{T("crisisFlaggedIntake")}</strong> {T("crisisAddressSafety")} {T("crisisNumbers")}
            </div>
          )}

          {DOMAIN_IDS.map((id, i) => (
            <fieldset key={id} style={{
              background: colors.card, border: `1px solid ${responses[id] === "crisis" ? colors.danger : responses[id] === "concern" ? colors.warning : colors.border}`,
              borderRadius: 8, padding: "12px 14px", marginBottom: 8,
              borderLeftWidth: 3, borderLeftColor: responses[id] ? RESPONSE_COLORS[responses[id]] : colors.border,
            }}>
              <legend style={{ fontSize: 13, fontWeight: 600, color: colors.text, marginBottom: 2, padding: "0 4px" }}>{i + 1}. {T("d." + id)}</legend>
              <div style={{ fontSize: 12, color: colors.muted, marginBottom: 8 }}>"{T("q." + id)}"</div>
              <div role="radiogroup" aria-label={`Response for ${T("d." + id)}`} style={{ display: "flex", gap: 6 }}>
                {["no_concern", "concern", "crisis"].map(key => (
                  <button key={key} role="radio" aria-checked={responses[id] === key} onClick={() => updateResponse(id, key)} style={{
                    flex: 1, padding: "6px 8px", fontSize: 12, fontWeight: responses[id] === key ? 600 : 400,
                    border: `1.5px solid ${responses[id] === key ? RESPONSE_COLORS[key] : colors.border}`,
                    borderRadius: 6, cursor: "pointer",
                    background: responses[id] === key ? (key === "crisis" ? colors.dangerLight : key === "concern" ? colors.warningLight : colors.successLight) : "transparent",
                    color: responses[id] === key ? RESPONSE_COLORS[key] : colors.muted,
                    transition: "all 0.15s",
                  }}>
                    {responseLabelsI18n[key]}
                  </button>
                ))}
              </div>
            </fieldset>
          ))}

          <div role="status" aria-live="polite" style={{ textAlign: "center", fontSize: 12, color: colors.muted, marginTop: 8 }}>
            {screenedCount} / {DOMAIN_IDS.length} {T("domainsScreened")} {screenedCount < 8 && `(${T("needMore", { n: 8 - screenedCount })})`}
          </div>
        </div>
      )}

      {/* STEP 2: Results */}
      {step === 2 && (
        <div aria-label={T("stepResults")}>
          <div style={{ display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap" }}>
            <ScoreCard label={T("compositeScore")} value={`${compositeScore}/${DOMAIN_IDS.length * 2}`} color={compositeScore > 14 ? colors.danger : compositeScore > 7 ? colors.warning : colors.success} />
            <ScoreCard label={T("crisisDomains")} value={crisisIds.length} color={crisisIds.length > 0 ? colors.danger : colors.success} />
            <ScoreCard label={T("concernDomains")} value={concernIds.length} color={concernIds.length > 0 ? colors.warning : colors.success} />
            <ScoreCard label={T("fpl")} value={pct ? `${pct}%` : "N/A"} color={colors.accent} />
          </div>

          {crisisIds.length > 0 && (
            <div role="alert" style={{ background: colors.dangerLight, border: `1px solid ${colors.danger}`, borderRadius: 8, padding: "12px 14px", marginBottom: 16 }}>
              <div style={{ fontWeight: 700, color: colors.danger, fontSize: 14, marginBottom: 4 }}>{T("crisisIdentified")}</div>
              {crisisIds.map(id => (
                <div key={id} style={{ fontSize: 13, color: colors.danger, marginBottom: 2 }}>• <strong>{T("d." + id)}</strong> — {T("immediateAction")}</div>
              ))}
              {crisisIds.includes("safety") && (
                <div style={{ marginTop: 8, fontSize: 13, fontWeight: 600 }}>{T("dvHotline")}</div>
              )}
            </div>
          )}

          <Section title={T("screeningResults")}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(170px, 1fr))", gap: 6 }}>
              {DOMAIN_IDS.map(id => {
                const r = responses[id];
                return (
                  <div key={id} style={{ padding: "8px 10px", borderRadius: 6, fontSize: 12, background: !r ? "#f1f5f9" : r === "crisis" ? colors.dangerLight : r === "concern" ? colors.warningLight : colors.successLight, border: `1px solid ${!r ? colors.border : RESPONSE_COLORS[r]}` }}>
                    <div style={{ fontWeight: 600, marginBottom: 2 }}>{T("d." + id)}</div>
                    <div style={{ color: r ? RESPONSE_COLORS[r] : colors.muted }}>{r ? responseLabelsI18n[r] : T("notScreened")}</div>
                  </div>
                );
              })}
            </div>
          </Section>

          {eligiblePrograms.length > 0 && (
            <Section title={`${T("potentialBenefits")} (${eligiblePrograms.length} ${T("programs")})`}>
              <div style={{ fontSize: 11, color: colors.muted, marginBottom: 8 }}>{T("educationalOnly")}</div>
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }} aria-label={T("potentialBenefits")}>
                  <thead>
                    <tr style={{ background: colors.accentLight }}>
                      <th scope="col" style={{ textAlign: "left", padding: "6px 10px", borderBottom: `2px solid ${colors.accent}` }}>{T("program")}</th>
                      <th scope="col" style={{ textAlign: "left", padding: "6px 10px", borderBottom: `2px solid ${colors.accent}` }}>{T("howToApply")}</th>
                      <th scope="col" style={{ textAlign: "left", padding: "6px 10px", borderBottom: `2px solid ${colors.accent}` }}>{T("notes")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {eligiblePrograms.map((p, i) => (
                      <tr key={p.name} style={{ background: i % 2 === 0 ? "transparent" : "#f8fafc" }}>
                        <td style={{ padding: "6px 10px", fontWeight: 600, borderBottom: `1px solid ${colors.border}` }}>{p.name}</td>
                        <td style={{ padding: "6px 10px", borderBottom: `1px solid ${colors.border}` }}>{p.apply}</td>
                        <td style={{ padding: "6px 10px", borderBottom: `1px solid ${colors.border}`, color: colors.muted }}>{p.note || "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Section>
          )}

          <Section title={T("nextSteps")}>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <ActionButton label={T("copyReport")} onClick={handleCopy} />
              {hasChat && <ActionButton label={T("sendToChat")} onClick={handleSendToChat} primary />}
              <ActionButton label={T("startNew")} onClick={handleReset} />
            </div>
          </Section>
        </div>
      )}

      {/* STEP 3: Referrals & Follow-up */}
      {step === 3 && (
        <div aria-label="Referrals and follow-up">
          {/* Auto-matched resources by domain */}
          {flaggedIds.length > 0 && (
            <Section title="Matched Resources">
              <div style={{ fontSize: 12, color: colors.muted, marginBottom: 12 }}>
                Resources matched to flagged domains and {intake.county ? `${intake.county}, ` : ""}{intake.state}. Click "Refer" to track, or "Call Script" for a warm handoff.
              </div>
              {flaggedIds.map(id => {
                const resources = matchedResources[id] || [];
                if (resources.length === 0) return null;
                return (
                  <div key={id} style={{ marginBottom: 16 }}>
                    <h3 style={{ fontSize: 13, fontWeight: 700, color: responses[id] === "crisis" ? colors.danger : colors.warning, marginBottom: 6 }}>
                      {T("d." + id)} {responses[id] === "crisis" ? "(CRISIS)" : "(Concern)"}
                    </h3>
                    {resources.map(r => {
                      const alreadyReferred = referrals.some(ref => ref.resourceId === r.id && ref.domainId === id);
                      return (
                        <div key={r.id} style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 10px", marginBottom: 4, borderRadius: 6, border: `1px solid ${colors.border}`, background: "#fff", flexWrap: "wrap" }}>
                          <div style={{ flex: 1, minWidth: 150 }}>
                            <div style={{ fontSize: 13, fontWeight: 600 }}>{r.name}</div>
                            <div style={{ fontSize: 11, color: colors.muted }}>{r.phone || r.website || r.coverage}</div>
                          </div>
                          {!alreadyReferred && (
                            <button onClick={() => handleAddReferral(id, r)} style={{ padding: "4px 10px", borderRadius: 4, border: `1px solid ${colors.success}`, background: colors.successLight, color: colors.success, fontSize: 11, fontWeight: 600, cursor: "pointer" }}>
                              + Refer
                            </button>
                          )}
                          {alreadyReferred && (
                            <span style={{ fontSize: 11, color: colors.success, fontWeight: 600 }}>Referred</span>
                          )}
                          {r.phone && (
                            <button onClick={() => handleShowHandoff(r, id)} style={{ padding: "4px 10px", borderRadius: 4, border: `1px solid ${colors.accent}`, background: colors.accentLight, color: colors.accent, fontSize: 11, fontWeight: 600, cursor: "pointer" }}>
                              Call Script
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </Section>
          )}

          {/* Referral tracking */}
          {referrals.length > 0 && (
            <Section title={`Referral Tracker (${referrals.length})`}>
              {referrals.map((ref, i) => (
                <div key={i} style={{ padding: "10px 12px", marginBottom: 6, borderRadius: 6, border: `1px solid ${colors.border}`, borderLeftWidth: 3, borderLeftColor: STATUS_MAP[ref.status]?.color || colors.border }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                    <div>
                      <span style={{ fontSize: 13, fontWeight: 600 }}>{ref.resourceName}</span>
                      <span style={{ fontSize: 11, color: colors.muted, marginLeft: 8 }}>{T("d." + ref.domainId)}</span>
                    </div>
                    <select
                      value={ref.status}
                      onChange={e => handleUpdateReferral(i, { status: e.target.value })}
                      aria-label={`Status for ${ref.resourceName}`}
                      style={{ padding: "3px 8px", borderRadius: 4, border: `1px solid ${STATUS_MAP[ref.status]?.color || colors.border}`, fontSize: 11, fontWeight: 600, color: STATUS_MAP[ref.status]?.color }}
                    >
                      {REFERRAL_STATUSES.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
                    </select>
                  </div>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    <div style={{ flex: "0 0 auto" }}>
                      <label htmlFor={`referral-followup-${i}`} style={{ fontSize: 10, color: colors.muted, display: "block" }}>Follow-up</label>
                      <input
                        id={`referral-followup-${i}`}
                        type="date"
                        value={ref.followUpDate || ""}
                        onChange={e => handleUpdateReferral(i, { followUpDate: e.target.value })}
                        style={{ padding: "3px 6px", borderRadius: 4, border: `1px solid ${colors.border}`, fontSize: 11 }}
                      />
                    </div>
                    <div style={{ flex: 1, minWidth: 150 }}>
                      <label htmlFor={`referral-notes-${i}`} style={{ fontSize: 10, color: colors.muted, display: "block" }}>Notes</label>
                      <input
                        id={`referral-notes-${i}`}
                        type="text"
                        value={ref.notes || ""}
                        onChange={e => handleUpdateReferral(i, { notes: e.target.value })}
                        placeholder="Provider notes..."
                        autoComplete="off"
                        style={{ width: "100%", padding: "3px 6px", borderRadius: 4, border: `1px solid ${colors.border}`, fontSize: 11, boxSizing: "border-box" }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </Section>
          )}

          {/* Client history comparison */}
          {previousScreenings.length > 0 && (
            <Section title="Screening History">
              <div style={{ fontSize: 12, color: colors.muted, marginBottom: 8 }}>
                {previousScreenings.length} previous screening{previousScreenings.length !== 1 ? "s" : ""} for client {intake.clientId}
              </div>
              {(() => {
                const prev = previousScreenings[0];
                const comparison = compareScreenings(prev, { responses }, DOMAIN_IDS);
                const changes = comparison.filter(c => c.change !== "same");
                if (changes.length === 0) return <div style={{ fontSize: 12, color: colors.muted }}>No changes from last screening ({new Date(prev.date).toLocaleDateString()})</div>;
                return (
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))", gap: 4 }}>
                    {changes.map(c => (
                      <div key={c.domain} style={{ padding: "6px 8px", borderRadius: 4, fontSize: 11, background: c.change === "improved" ? colors.successLight : c.change === "worsened" ? colors.dangerLight : colors.accentLight, border: `1px solid ${c.change === "improved" ? colors.success : c.change === "worsened" ? colors.danger : colors.accent}` }}>
                        <strong>{T("d." + c.domain)}</strong>
                        <div>{c.change === "improved" ? "Improved" : c.change === "worsened" ? "Worsened" : "New"}</div>
                      </div>
                    ))}
                  </div>
                );
              })()}
            </Section>
          )}

          {/* Actions */}
          <Section title={T("nextSteps")}>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <ActionButton label={T("copyReport")} onClick={() => showReport(generateReport() + "\n\n" + generateReferralSummary(referrals))} />
              {hasChat && <ActionButton label={T("sendToChat")} onClick={handleSendToChat} primary />}
              <ActionButton label={T("startNew")} onClick={handleReset} />
            </div>
          </Section>
        </div>
      )}

      {/* Warm Handoff Script Modal */}
      {handoffScript && (
        <Dialog title="Warm Handoff Script" closeLabel={T("closeDialog")} onClose={() => setHandoffScript(null)}>
          <div style={{ marginBottom: 14 }}>
            <h4 style={{ fontSize: 13, color: colors.accent, marginBottom: 4 }}>1. Call the Organization</h4>
            {handoffScript.before.map((line, i) => <p key={i} style={{ fontSize: 12, margin: "2px 0", fontStyle: "italic", color: "#334155" }}>{line}</p>)}
          </div>

          <div style={{ marginBottom: 14 }}>
            <h4 style={{ fontSize: 13, color: colors.accent, marginBottom: 4 }}>2. Introduce the Client</h4>
            {handoffScript.intro.map((line, i) => <p key={i} style={{ fontSize: 12, margin: "2px 0", fontStyle: "italic", color: "#334155" }}>{line}</p>)}
          </div>

          <div style={{ marginBottom: 14, background: "#f8fafc", padding: 10, borderRadius: 6 }}>
            <h4 style={{ fontSize: 13, color: colors.accent, marginBottom: 4 }}>Resource Details</h4>
            {handoffScript.details.map((line, i) => <div key={i} style={{ fontSize: 12, margin: "2px 0" }}>{line}</div>)}
          </div>

          <div>
            <h4 style={{ fontSize: 13, color: colors.accent, marginBottom: 4 }}>3. After the Call</h4>
            {handoffScript.after.map((line, i) => <div key={i} style={{ fontSize: 12, margin: "2px 0" }}>{line}</div>)}
          </div>
        </Dialog>
      )}

      {/* Client History Modal */}
      {showHistory && (
        <Dialog title={`Previous Screenings — ${intake.clientId}`} closeLabel={T("closeDialog")} onClose={() => setShowHistory(false)}>
          {previousScreenings.map((s, i) => (
            <div key={i} style={{ padding: "10px 12px", marginBottom: 6, borderRadius: 6, border: `1px solid ${colors.border}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{new Date(s.date).toLocaleDateString()}</div>
                <div style={{ fontSize: 11, color: colors.muted }}>Score: {s.compositeScore}/28 · {Object.values(s.responses).filter(r => r === "crisis").length} crisis · {Object.values(s.responses).filter(r => r === "concern").length} concern</div>
              </div>
              <button onClick={() => handleLoadPrevious(s)} style={{ padding: "5px 10px", borderRadius: 4, border: `1px solid ${colors.accent}`, background: colors.accentLight, color: colors.accent, fontSize: 11, fontWeight: 600, cursor: "pointer" }}>
                Load
              </button>
            </div>
          ))}
        </Dialog>
      )}

      {/* Navigation */}
      <nav aria-label="Step navigation" style={{ display: "flex", justifyContent: "space-between", marginTop: 24, paddingTop: 16, borderTop: `1px solid ${colors.border}` }}>
        <button onClick={() => setStep(Math.max(0, step - 1))} disabled={step === 0} aria-label={T("back")} style={{ padding: "10px 20px", borderRadius: 8, border: `1px solid ${colors.border}`, background: "transparent", color: step === 0 ? colors.border : colors.muted, cursor: step === 0 ? "default" : "pointer", fontSize: 13, fontWeight: 500 }}>
          {T("back")}
        </button>
        {step < 3 && (
          <button onClick={() => setStep(step + 1)} disabled={!canProceed} aria-label={step === 0 ? T("beginScreening") : step === 1 ? T("viewResults") : "Referrals & Follow-up"} style={{ padding: "10px 24px", borderRadius: 8, border: "none", fontSize: 13, fontWeight: 600, cursor: canProceed ? "pointer" : "default", background: canProceed ? colors.accent : colors.border, color: canProceed ? "#fff" : colors.muted }}>
            {step === 0 ? T("beginScreening") : step === 1 ? T("viewResults") : "Referrals & Follow-up"}
          </button>
        )}
      </nav>

      <p data-storage-mode={storageMode} style={{ fontSize: 13, color: "#475569", textAlign: "center", margin: "12px 0 0" }}>
        {storageMode === "memory" ? T("storageShortMemory") : T("storageShortDevice")}
      </p>

      {/* Report dialog */}
      {showCopyModal && (
        <Dialog title={copied ? T("reportCopied") : T("reportReady")} closeLabel={T("closeDialog")} onClose={() => setShowCopyModal(false)} wide>
          <pre tabIndex={0} style={{ background: "#f1f5f9", padding: 12, borderRadius: 8, fontSize: 11, whiteSpace: "pre-wrap", maxHeight: 400, overflow: "auto", lineHeight: 1.5, margin: 0 }}>{copyContent}</pre>
          {copied && <p style={{ fontSize: 13, color: "#475569", margin: "10px 0 0" }}>{T("reportClipboardNote")}</p>}
        </Dialog>
      )}
    </div>
  );
}

// --- Reusable Components ---

/**
 * A modal dialog that works from the keyboard: focus moves into it when it
 * opens, Tab stays inside it, Escape closes it, and focus returns to the
 * button that opened it.
 */
function Dialog({ title, closeLabel, onClose, wide, children }) {
  const boxRef = useRef(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  const titleId = useId();

  useEffect(() => {
    const opener = document.activeElement;
    const box = boxRef.current;
    box?.querySelector("button")?.focus();

    const onKey = (e) => {
      if (e.key === "Escape") { e.stopPropagation(); closeRef.current(); return; }
      if (e.key !== "Tab" || !box) return;
      const items = box.querySelectorAll("button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])");
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      if (opener instanceof HTMLElement && document.contains(opener)) opener.focus();
    };
  }, []);

  return (
    <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(0,0,0,0.4)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 999 }} onClick={onClose}>
      <div ref={boxRef} role="dialog" aria-modal="true" aria-labelledby={titleId} style={{ background: "#fff", borderRadius: 12, padding: 20, maxWidth: wide ? 600 : 520, width: "90%", maxHeight: "80vh", overflow: "auto" }} onClick={e => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
          <h3 id={titleId} aria-live="polite" style={{ margin: 0, fontSize: 16 }}>{title}</h3>
          <button type="button" onClick={onClose} aria-label={closeLabel} style={{ background: "none", border: "none", fontSize: 20, cursor: "pointer", color: "#475569", minWidth: 32, minHeight: 32 }}>×</button>
        </div>
        {children}
      </div>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <section style={{ marginBottom: 20 }}>
      <h2 style={{ fontSize: 15, fontWeight: 700, color: "#1e6bb8", marginBottom: 10, paddingBottom: 4, borderBottom: "1px solid #e2e8f0" }}>{title}</h2>
      {children}
    </section>
  );
}

function Row({ children }) {
  return <div style={{ display: "flex", gap: 10, marginBottom: 8, flexWrap: "wrap" }}>{children}</div>;
}

function Field({ id, label, value, onChange, type = "text", placeholder, ...props }) {
  const fieldId = `field-${id}`;
  return (
    <div style={{ flex: 1, minWidth: 140 }}>
      <label htmlFor={fieldId} style={{ fontSize: 12, fontWeight: 500, color: "#475569", display: "block", marginBottom: 3 }}>{label}</label>
      <input id={fieldId} type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} autoComplete="off"
        style={{ width: "100%", padding: "7px 10px", border: "1px solid #e2e8f0", borderRadius: 6, fontSize: 13, boxSizing: "border-box", outline: "none" }}
        {...props} />
    </div>
  );
}

function SelectField({ id, label, value, onChange, options }) {
  const fieldId = `field-${id}`;
  return (
    <div style={{ flex: 1, minWidth: 140 }}>
      <label htmlFor={fieldId} style={{ fontSize: 12, fontWeight: 500, color: "#475569", display: "block", marginBottom: 3 }}>{label}</label>
      <select id={fieldId} value={value} onChange={e => onChange(e.target.value)}
        style={{ width: "100%", padding: "7px 10px", border: "1px solid #e2e8f0", borderRadius: 6, fontSize: 13, background: "#fff", boxSizing: "border-box" }}>
        {options.map(([optValue, optLabel]) => <option key={optValue} value={optValue}>{optLabel}</option>)}
      </select>
    </div>
  );
}

function Toggle({ label, checked, onChange }) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      style={{
        padding: "6px 12px", borderRadius: 20, fontSize: 12, cursor: "pointer", fontWeight: checked ? 600 : 400,
        border: `1.5px solid ${checked ? "#1e6bb8" : "#e2e8f0"}`,
        background: checked ? "#ebf4fa" : "transparent",
        color: checked ? "#1e6bb8" : "#475569",
      }}
    >
      {checked ? "Yes: " : ""}{label}
    </button>
  );
}

function ScoreCard({ label, value, color }) {
  return (
    <div style={{ flex: 1, minWidth: 80, textAlign: "center", padding: "12px 8px", borderRadius: 8, border: `1px solid ${color}22`, background: `${color}08` }}>
      <div aria-label={label} style={{ fontSize: 22, fontWeight: 700, color }}>{value}</div>
      <div style={{ fontSize: 11, color: "#475569", marginTop: 2 }}>{label}</div>
    </div>
  );
}

function ActionButton({ label, onClick, primary }) {
  return (
    <button onClick={onClick} style={{
      padding: "10px 16px", borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: "pointer",
      border: primary ? "none" : "1px solid #e2e8f0",
      background: primary ? "#1e6bb8" : "#fff",
      color: primary ? "#fff" : "#1e293b",
    }}>
      {label}
    </button>
  );
}

// Export constants for testing
export { DOMAIN_IDS, PROGRAMS, FPL_2026, fplFor, fplPct, RESPONSE_MAP };
