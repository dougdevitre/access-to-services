# Access to Services

<!-- BEGIN DISCLAIMER: synced from dougdevitre/access-to, edit it there -->
> [!IMPORTANT]
> **Educational information only.** Access to Services is not legal, medical, mental health, financial or safety advice, and using it creates no professional relationship. **In danger now? Call 911. For crisis support, call or text 988.** Confirm anything important with the official source or a licensed professional. Read the full [disclaimer](DISCLAIMER.md).
<!-- END DISCLAIMER -->

**A Social Determinants of Health (SDOH) screening, referral, and follow-up tool for Missouri.**

> Part of **[Access To](https://dougdevitre.org)** — open-source tools for the access gaps that matter most. [See all projects →](https://dougdevitre.org/about.html#pillars)

Screen clients across 14 SDOH domains, estimate benefits eligibility, auto-match to 55 local resources checked against official sources, track referral outcomes, and monitor client progress over time — in English and Spanish.

Built as a [Claude skill](https://docs.anthropic.com) with an interactive React UI component.

---

## End-to-End Workflow

```
 STEP 1              STEP 2              STEP 3              STEP 4
 Client Intake       SDOH Screening      Results             Referrals & Follow-up
 ───────────────     ───────────────     ───────────────     ───────────────────────

 ┌─────────────┐     ┌─────────────┐     ┌─────────────┐     ┌──────────────────┐
 │ Household   │     │ 14 domains  │     │ Composite   │     │ Auto-matched     │
 │ composition │────>│ screened    │────>│ score       │────>│ resources by     │
 │ & income    │     │ (8 minimum) │     │ & benefits  │     │ domain + county  │
 │             │     │             │     │ eligibility │     │                  │
 │ County &    │     │ Crisis /    │     │             │     │ Referral tracker │
 │ state       │     │ Concern /   │     │ Crisis      │     │ (status, dates,  │
 │             │     │ No concern  │     │ alerts      │     │  notes)          │
 │ Special     │     │             │     │             │     │                  │
 │ circumstances│    │             │     │ Benefits    │     │ Warm handoff     │
 │ (veteran,   │     │             │     │ table       │     │ call scripts     │
 │  disability,│     │             │     │             │     │                  │
 │  pregnant)  │     │             │     │             │     │ Client history   │
 │             │     │             │     │             │     │ comparison       │
 └─────────────┘     └─────────────┘     └─────────────┘     └──────────────────┘
                                                                      │
       ┌──────────────────────────────────────────────────────────────┘
       v
 ┌──────────────────────────────────────────────────────────┐
 │  EXPORT: Copy report to case notes or send to Claude     │
 │  for AI-generated service plan with referrals            │
 │                                                          │
 │  SAVE: Screening saved to client history for future      │
 │  comparison and longitudinal case planning                │
 └──────────────────────────────────────────────────────────┘
```

---

## Why This Exists

Social service navigators, case managers, and community health workers spend significant time manually matching clients to programs and resources. This tool standardizes the screening process, surfaces benefits a client may qualify for, and connects flagged domains to verified local resources — all in one workflow.

**This is not a diagnostic tool.** It is an educational screening aid. All eligibility results are estimates, not determinations.

---

## Features

### 1. Client Intake

Collects household composition, income, geography, and special circumstances to inform eligibility screening. When staff have turned on **"Save screenings on this computer"**, returning clients see a **"View Previous"** button to load past screening data. By default nothing is saved (see [Privacy on this computer](#privacy-on-this-computer)).

```
┌─────────────────────────────────────────────┐
│  Client Information                          │
│  ┌──────────────┐  ┌─────────────────────┐  │
│  │ Client ID    │  │ Who is this for?  v │  │
│  └──────────────┘  └─────────────────────┘  │
│                                              │
│  Household                                   │
│  ┌──────────────┐  ┌─────────────────────┐  │
│  │ HH Size: 4   │  │ Income: $2,400/mo  │  │
│  └──────────────┘  └─────────────────────┘  │
│  ┌──────────────────────────────────────┐   │
│  │ 87% FPL — Likely Medicaid + SNAP     │   │
│  └──────────────────────────────────────┘   │
│                                              │
│  Special Circumstances                       │
│  [✓ Children] [ Pregnant] [ Veteran]        │
│  [✓ Disability] [ Age 60+]                  │
└─────────────────────────────────────────────┘
```

### 2. SDOH Screening (14 Domains)

Each domain uses a plain-language screening question appropriate for direct client conversation:

```
┌─────────────────────────────────────────────┐
│  1. Food Security                            │
│  "Have you worried about running out of      │
│   food in the past 30 days?"                 │
│                                              │
│  [No concern] [Some concern] [URGENT/CRISIS] │
├─────────────────────────────────────────────┤
│  2. Housing                                  │
│  "Are you worried about losing your housing  │
│   or do you need a place to stay?"           │
│                                              │
│  [No concern] [Some concern] [URGENT/CRISIS] │
├─────────────────────────────────────────────┤
│  ...12 more domains...                       │
│                                              │
│           8 / 14 domains screened            │
└─────────────────────────────────────────────┘
```

**Domains covered:** Food Security, Housing, Safety, Transportation, Utilities, Financial Strain, Employment, Education, Healthcare Access, Mental Health, Substance Use, Social Support, Child Care, Legal Issues

**Scoring:** No concern (0) · Some concern (1) · Urgent/Crisis (2) · Composite: 0-28

### 3. Results & Benefits

```
┌─────────────────────────────────────────────┐
│  ┌────────┐ ┌────────┐ ┌────────┐ ┌──────┐ │
│  │ Score  │ │ Crisis │ │Concern │ │ FPL  │ │
│  │ 12/28  │ │   2    │ │   3    │ │ 87%  │ │
│  └────────┘ └────────┘ └────────┘ └──────┘ │
│                                              │
│  ⚠ CRISIS: Housing, Safety                  │
│  DV Hotline: 1-800-799-7233 · Crisis: 988  │
│                                              │
│  ┌──────────────────────────────────────┐   │
│  │ SNAP         mydss.mo.gov            │   │
│  │ Medicaid     mydss.mo.gov            │   │
│  │ LIHEAP       Community Action Agency │   │
│  │ School Meals Through the school      │   │
│  │ Section 8    Local PHA (waitlist)    │   │
│  └──────────────────────────────────────┘   │
└─────────────────────────────────────────────┘
```

### 4. Referrals & Follow-up

The tool auto-matches flagged domains to resources based on the client's county:

```
┌─────────────────────────────────────────────────────────┐
│  MATCHED RESOURCES                                       │
│                                                          │
│  Housing (CRISIS)                                        │
│  ┌──────────────────────────────────────────────────┐   │
│  │ Gateway180                 314-231-1515           │   │
│  │                            [+ Refer] [Call Script]│   │
│  ├──────────────────────────────────────────────────┤   │
│  │ STL Housing Authority      314-531-4770           │   │
│  │                            [Referred] [Call Script]│  │
│  └──────────────────────────────────────────────────┘   │
│                                                          │
│  REFERRAL TRACKER                                        │
│  ┌──────────────────────────────────────────────────┐   │
│  │ STL Housing Authority                             │   │
│  │ Status: [Contacted ▾]  Follow-up: [2026-04-03]   │   │
│  │ Notes: [Left message with intake coordinator    ] │   │
│  ├──────────────────────────────────────────────────┤   │
│  │ Affinia Healthcare                                │   │
│  │ Status: [Enrolled ▾]   Follow-up: [2026-04-10]   │   │
│  │ Notes: [Appt scheduled for 4/5               ]   │   │
│  └──────────────────────────────────────────────────┘   │
│                                                          │
│  SCREENING HISTORY (Client #A-1042)                      │
│  ┌──────────────────────────────────────────────────┐   │
│  │ ✓ Housing: Improved  ✗ Mental Health: Worsened   │   │
│  │ ★ Employment: New concern                         │   │
│  │ (compared to screening on 1/15/2026)              │   │
│  └──────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────┘
```

**Warm Handoff Scripts** — Click "Call Script" on any resource for a ready-to-use 3-part script:

```
┌─────────────────────────────────────────────┐
│  WARM HANDOFF SCRIPT                         │
│                                              │
│  1. Call the Organization                    │
│  "Hi, I'm calling from [agency]. I'm        │
│   working with a client who needs help with  │
│   housing. Can I do a warm handoff?"         │
│                                              │
│  2. Introduce the Client                     │
│  "[Client], I have Gateway180                │
│   on the line. They can help with housing.   │
│   Is it okay if I introduce you?"            │
│                                              │
│  Resource Details                            │
│  Organization: Gateway180                    │
│  Phone: 314-231-1515                         │
│  Address: 1000 N 19th St, St. Louis 63106   │
│                                              │
│  3. After the Call                           │
│  • Document the referral in case notes       │
│  • Set follow-up reminder for 3-5 days       │
│  • If no connection, try alternative         │
└─────────────────────────────────────────────┘
```

---

## Referral Status Flow

```
                    ┌──────────┐
                    │ PENDING  │  Referral created
                    └────┬─────┘
                         │
                    ┌────v─────┐
                    │CONTACTED │  Provider called org
                    └────┬─────┘
                         │
            ┌────────────┼────────────┬──────────────┐
            v            v            v              v
      ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌───────────┐
      │ ENROLLED │ │ DECLINED │ │WAITLISTED│ │NO RESPONSE│
      └────┬─────┘ └──────────┘ └──────────┘ └───────────┘
           │
      ┌────v─────┐
      │COMPLETED │  Client accessed service
      └──────────┘
```

---

## Benefits Eligibility (2026 FPL)

```
FPL %    0%        50%       100%      130%  138%     185%       300%
─────────┼─────────┼─────────┼─────────┼─────┼────────┼──────────┼────
         │         │         │         │     │        │          │
SSI      │■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■│ (disability)
Section 8│■■■■■■■■■│         │         │     │        │          │ (waitlist)
TANF     │■■■■■■■■■│         │         │     │        │          │ (families)
Head St. │■■■■■■■■■■■■■■■■■■■│         │     │        │          │ (under 5)
SNAP     │■■■■■■■■■■■■■■■■■■■■■■■■■■■■■│     │        │          │
Free Meal│■■■■■■■■■■■■■■■■■■■■■■■■■■■■■│     │        │          │ (school)
Medicaid │■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■│        │          │ (adult)
LIHEAP   │■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■│          │
WIC      │■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■│          │ (preg/kids)
Rd. Meal │■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■│          │ (school)
Ch. Care │■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■│          │ (families)
Med Kids │■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■│ (children)
```

---

## Resource Directory

`mo-resources.json` contains **55 Missouri social service resources**. 52 were verified against official sources on 2026-10-18; the other 3 carry a `note` saying what still needs a phone check. Entries follow a structured schema ([SCHEMA.md](SCHEMA.md)).

### Geographic Coverage

```
                    ┌─────────────────────────────────────┐
                    │            MISSOURI                  │
                    │                                      │
       NW MO       │    NE MO            Statewide: 16   │
       (via state)  │    (via state)       National:  10   │
                    │                                      │
    ┌───────┐      │         ┌───────┐                    │
    │ KC    │ 6    │         │ Mid-  │ 3                  │
    │ Metro │──────│─────────│ MO    │                    │
    └───────┘      │         └───────┘                    │
                    │                                      │
    ┌───────┐      │                    ┌───────┐         │
    │Western│ 3    │                    │ STL   │ 9       │
    │ MO    │──────│────────────────────│ Metro │         │
    └───────┘      │                    └───────┘         │
                    │                                      │
    ┌───────┐      │                    ┌───────┐         │
    │ SW MO │ 2    │                    │Eastern│ 3       │
    │       │──────│────────────────────│ MO    │         │
    └───────┘      │                    └───────┘         │
                    │                                      │
                    │         ┌───────┐                    │
                    │         │ SE MO │ 2                  │
                    │         │Boothl.│                    │
                    │         └───────┘                    │
                    └─────────────────────────────────────┘
```

### Service Types

```
Crisis Hotlines  ████████████████████████  13
FQHCs            ████████████              6
Government       ████████                  4
Shelters         ██████                    3
Legal Aid        ██████                    3
Housing Auth.    ██████                    3
Food Banks       ██████                    3
Community Action ██████                    3
CMHCs            ██████                    3
Workforce        ████                      2
VA Medical       ████                      2
SUD Treatment    ████                      2
Advocacy         ████                      2
Immigration      ████                      2
Reentry          ████                      2
Transit          ██                        1
Referral         ██                        1
```

### Domain Coverage

```
mental_health   ██████████████████████████  13
healthcare      ██████████████████████████  13
housing         ██████████████████████      11
food            ██████████████████          9
public_safety   ████████████████            8
substance_use   ██████████████              7
employment      ██████████████              7
legal           ████████████                6
crisis          ████████████                6
children        ████████████                6
financial       ██████████                  5
aging           ████████                    4
disability      ████████                    4
transportation  ██████                      3
education       ██████                      3
family          ████                        2
reentry         ████                        2
immigration     ████                        2
```

---

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        intake-app.jsx                            │
│                     (React UI Component)                         │
│                                                                  │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌────────────────┐  │
│  │  Step 0  │  │  Step 1  │  │  Step 2  │  │    Step 3      │  │
│  │  Intake  │─>│ Screening│─>│ Results  │─>│   Referrals    │  │
│  └──────────┘  └──────────┘  └──────────┘  └────────────────┘  │
│       │                            │               │             │
│       v                            v               v             │
│  ┌─────────┐                ┌───────────┐   ┌────────────────┐  │
│  │ client- │                │ resource- │   │   referral-    │  │
│  │ history │                │ matcher   │   │   tracker      │  │
│  │ .js     │                │ .js       │   │   .js          │  │
│  └────┬────┘                └─────┬─────┘   └───────┬────────┘  │
│       │                           │                  │           │
│       v                           v                  v           │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │  storage.js: nothing is saved by default                 │    │
│  │  If staff turn saving on: Sessions · Client History      │    │
│  └─────────────────────────────────────────────────────────┘    │
│                            │                                     │
│                            v                                     │
│  ┌─────────────┐    ┌──────────┐    ┌────────────────────────┐  │
│  │  i18n.js    │    │mo-resour-│    │ access-to-services     │  │
│  │  EN / ES    │    │ces.json  │    │ .skill (Claude skill)  │  │
│  └─────────────┘    │ 55 orgs  │    └────────────────────────┘  │
│                      └──────────┘                                │
└─────────────────────────────────────────────────────────────────┘
```

---

## Data Flow

```
                  Client enters
                  household info
                       │
                       v
              ┌────────────────┐
              │  FPL Calculator │  Income × 12 ÷ FPL threshold
              │  (2026 values)  │  for household size
              └───────┬────────┘
                      │
          ┌───────────┼───────────┐
          v           v           v
    ┌──────────┐ ┌──────────┐ ┌──────────┐
    │  SNAP    │ │ Medicaid │ │ 10 more  │  12 programs filtered
    │  ≤130%   │ │  ≤138%   │ │ programs │  by FPL + population
    └──────────┘ └──────────┘ └──────────┘
                      │
                      v
              ┌────────────────┐
              │  14-Domain     │  Each domain scored 0-2
              │  SDOH Screening│  Composite score 0-28
              └───────┬────────┘
                      │
          ┌───────────┼───────────┐
          v           v           v
    ┌──────────┐ ┌──────────┐ ┌──────────┐
    │  Crisis  │ │ Concern  │ │  No      │  Flagged domains
    │  domains │ │ domains  │ │ concern  │  drive referrals
    └────┬─────┘ └────┬─────┘ └──────────┘
         │            │
         v            v
    ┌─────────────────────┐
    │   Resource Matcher   │  Flagged domains + county
    │   (resource-matcher) │  → top 5 resources per domain
    └──────────┬──────────┘  sorted by geographic relevance
               │
               v
    ┌─────────────────────┐
    │   Referral Tracker   │  Status · Follow-up dates
    │   (referral-tracker) │  Provider notes · Outcomes
    └──────────┬──────────┘
               │
               v
    ┌─────────────────────┐
    │   Client History     │  Save by Client ID
    │   (client-history)   │  Compare screenings over time
    └─────────────────────┘
```

---

## Project Structure

```
access-to-services/
├── intake-app.jsx              # React SDOH intake & screening component (4 steps)
├── storage.js                  # Where data is kept: nothing by default, this browser only if staff opt in
├── resource-matcher.js         # Domain-to-resource matching engine
├── referral-tracker.js         # Referral status management & follow-up
├── client-history.js           # Client screening history & comparison
├── i18n.js                     # English + Spanish translations (130+ strings)
├── mo-resources.json           # Verified Missouri resource directory (55 entries)
├── mo-resources.schema.json    # JSON Schema for resource validation
├── skill/                      # Skill sources: SKILL.md, references/, templates/ (edit these)
├── access-to-services.skill    # Built package (gzipped tar made from skill/ by scripts/build-skill.sh)
├── SCHEMA.md                   # Human-readable schema & query guide
├── eval-results.md             # Skill routing evaluation (15 test cases)
├── scripts/
│   └── validate.js             # Resource directory validation (schema + freshness)
├── tests/
│   ├── eligibility.test.js     # 58 automated tests (FPL, eligibility, data integrity)
│   ├── storage.test.mjs        # Storage modes: nothing saved by default, opt-in saving, clearing
│   ├── intake-app.test.jsx     # The whole screening flow in a simulated browser
│   ├── safety.test.mjs         # Quick exit, the danger-first question and the safety help
│   └── site-config.test.mjs    # Hosting headers, page shell, and who may touch browser storage
├── site/                       # The website around the tool: index.html, main.jsx, site.css
│   ├── safety/                 # Quick exit, danger-first question, safety help (plain JS + CSS, same files as access-to-mediation)
│   └── public/leave.html       # Where Quick exit goes when JavaScript is off
├── vite.config.mjs             # Builds site/ into dist/ and copies mo-resources.json
├── vercel.json                 # Hosting settings and security headers
├── .github/
│   ├── workflows/validate.yml  # CI: validate + test on every PR
│   ├── ISSUE_TEMPLATE/         # Templates for adding resources & reporting issues
│   └── PULL_REQUEST_TEMPLATE.md
├── package.json                # npm scripts: validate, test, check, dev, build, test:site
├── CONTRIBUTING.md             # How to add resources and submit changes
├── SECURITY.md                 # Data handling, privacy, vulnerability reporting
├── LICENSE                     # Apache-2.0 (code) + CC-BY-4.0 (data)
└── .gitignore
```

---

## Quick Start

### As a Claude Skill

Add Access to Services to Claude at [claude.ai](https://claude.ai) in a few clicks. It works on the Free, Pro, Max, Team and Enterprise plans. When active, it provides SDOH screening, benefits guidance, crisis triage, and referral generation.

1. **Download the install file:** [access-to-services.zip](https://github.com/dougdevitre/access-to-services/releases/download/skill-latest/access-to-services.zip)
2. **Don't unzip it.** Claude needs the `.zip` file just as it downloaded.
3. **Turn on code execution.** Skills need it.
   - **Free, Pro or Max:** open **Settings > Capabilities** and turn on **Code execution and file creation**.
   - **Team or Enterprise:** an organization owner opens **Organization settings > Plugins & skills**, clicks the **Policy** tab, and turns on both **Code execution and file creation** and **Skills**.
4. **Upload it:** open **Customize > Skills**, click **+**, then **+ Create skill**, then **Upload a skill**, and choose `access-to-services.zip`.
5. **Turn it on:** in **Customize > Skills**, switch on **access-to-services**. Claude will now use it for any social services question.

These steps come from Claude's help center: [Use Skills in Claude](https://support.claude.com/en/articles/12512180-use-skills-in-claude).
If the link 404s, the first release hasn't been published yet.

Don't upload `access-to-services.skill` itself: it is a gzipped tarball, and claude.ai only takes a `.zip`. It is the built package. The skill's sources are in `skill/`, and `scripts/build-skill.sh` builds the package from them. `scripts/build-skill-zip.sh` builds the same install file into `dist/`, and the Skill package workflow republishes it on every change to `main`.

### Embedding the React Component

```jsx
import SDOHIntakeApp from "./intake-app";

function App() {
  return <SDOHIntakeApp />;
}
```

The component uses an optional global `sendPrompt(text)` function for chat integration. Where there is none, as on a plain website, the "Send to Chat" button is left out and "Copy Report" shows the report to copy.

It also takes an optional `onLangChange(code)` prop, called with `"en"` or `"es"` when the language changes, so the page around it can match.

### Running the Screening Tool as a Website

`site/` wraps the component in a page with a crisis bar on top and the Access To notice below. The site's build and test tools need Node 22.22 or later (Node 22 or 24). The validation scripts still run on older versions.

```bash
npm install        # once
npm run dev        # local preview at http://localhost:5173
npm run build      # writes the site to dist/
npm run test:site  # storage, screening flow, safety parts and hosting-settings tests
```

`vercel.json` holds the hosting settings: the build command, the output folder and the security headers. The content security policy lets the page load only its own files, so the tool makes no request to any other site. The site is not online yet.

### Safety on the website

The page opens with one question, in English and Spanish: "Is anyone in danger right now?" A yes shows 911, 988 and the National Domestic Violence Hotline. A no opens the tool. The question is asked every time the page is opened, and the answer is not saved.

A **Quick exit** button stays at the top of every screen. It covers the page, deletes anything the tool saved in this browser, and opens a weather website in place of the tool, so the Back button does not return to it. Pressing the Shift key 3 times does the same. It does not ask first. If screenings are saved on this computer, Quick exit deletes them.

Quick exit cannot erase the browser's history, and it cannot hide the site from software that watches the device. The **Safety help** link at the top of every screen explains how to remove the site from the history, and when to use a private window or another device.

All of this is plain HTML in `site/index.html`, so it shows even when JavaScript is off. `site/safety/safety.js` wires it up. The files in `site/safety/` are kept identical to the ones in access-to-mediation, so they can move into a shared app kit later. The Spanish text is a draft: a professional translator has not reviewed it yet, and the page says so.

### Privacy on this computer

The tool has two ways to handle data, shown at the top of the first step:

| Mode | What is kept | Use it on |
|------|--------------|-----------|
| **Nothing is saved** (default) | Nothing is written to the browser. Answers are cleared when you start a new screening, reload the page or close the tab. The browser asks before a reload or close while answers are on screen. | Shared or public computers |
| **Save screenings on this computer** (staff turn it on) | The screening in progress and up to 10 past screenings per client ID are kept in this browser's `localStorage`, until staff press **"Clear saved screenings and stop saving"**. | A private work computer |

Either way, nothing is sent to a server. All browser storage goes through `storage.js`, and a test fails if another file uses it directly. Quick exit is the one exception: it can delete what was saved, and nothing more.

### Running Validation & Tests

```bash
# Validate schema, vocabulary, freshness, and actionability
node scripts/validate.js

# Run all 58 automated tests (FPL, eligibility, data integrity)
node tests/eligibility.test.js

# Run both
npm run check

# Website tests (storage modes, the screening flow, the safety parts, hosting settings). Needs `npm install` first.
npm run test:site
```

---

## Contributing

We welcome contributions from navigators, case managers, social workers, developers, and anyone who wants to improve access to services.

**Common contributions:**
- Adding a new resource to `mo-resources.json`
- Reporting outdated phone numbers or hours
- Improving accessibility or mobile responsiveness
- Adding coverage for underserved Missouri regions
- Translating to additional languages (see `i18n.js`)

See [CONTRIBUTING.md](CONTRIBUTING.md) for the full guide, including required fields, validation steps, and submission process.

---

## Accessibility

The React component includes:
- Semantic HTML (`<header>`, `<nav>`, `<section>`, `<fieldset>`)
- ARIA attributes (`role="radiogroup"`, `aria-checked`, `role="switch"`, `aria-current`, `aria-label`, `aria-modal`)
- Programmatic `<label htmlFor>` associations on all form fields
- Keyboard support: a dialog takes focus when it opens, keeps Tab inside it, closes on Escape and returns focus to the button that opened it
- Text colors with a contrast ratio of at least 4.5:1 on the backgrounds they sit on
- On the website: a skip link, a visible focus ring, and a crisis bar with phone links on every step
- On the website: "Skip to main content" and Quick exit are the first two stops for the Tab key, focus moves to each part of the safety help as it opens, and each press of Shift is announced
- Screen reader announcements via `role="status"` and `role="alert"` for crisis warnings and progress
- Language toggle (English / Spanish) with `lang` attribute on root element

An automated scan (axe-core 4.14, WCAG 2.2 A and AA rules) of every step and dialog at phone width reported no findings on 2026-12-23. The safety question, the safety help and the Quick exit row were scanned the same way on the same day, also with no findings. An automated scan does not replace a check by a person who uses a screen reader, which has not been done yet.

---

## Data Standards

The resource directory schema draws from:
- **[Open Referral / HSDS](https://openreferral.org/)** — field naming and structure patterns
- **CMS AHC HRSN** — screening domain selection
- **PRAPARE** — breadth of social determinants covered

The 14-domain screener is broader than the CMS 5-core AHC HRSN and comparable in scope to PRAPARE, optimized for actionability (every screened domain connects to a referral pathway).

---

## Important Notes

- **Not a diagnostic tool.** This is an educational screening aid, not a clinical instrument or eligibility determination.
- **Verify before sharing.** Always confirm phone numbers, hours, and addresses before giving them to clients. Resource data decays ~30-40% per year.
- **Crisis takes priority.** If a client discloses immediate danger, domestic violence, or suicidal ideation, address safety first. 988 (crisis) · 1-800-799-7233 (DV) · 911 (emergency).
- **Privacy.** The Client ID field should use internal identifiers only — never enter PII (names, SSNs, DOBs) into the screening tool. By default nothing is saved: answers live only in the open page. If staff turn on "Save screenings on this computer", sessions and history are kept in that browser's localStorage until they clear them. Nothing is sent to a server.

---

## License

Code is licensed under [Apache License 2.0](LICENSE).
Resource data in `mo-resources.json` is provided under [CC-BY-4.0](https://creativecommons.org/licenses/by/4.0/).
