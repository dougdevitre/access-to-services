# Security Policy

## Scope

This project handles sensitive information including:
- Crisis disclosures (domestic violence, suicidal ideation, child abuse)
- Household financial data (income, benefits status)
- Client identifiers (internal IDs only — never PII)

## Data Handling

- **No PII in the tool.** The Client ID field is for internal identifiers only. Never enter names, SSNs, dates of birth, or addresses into the screening form.
- **No server-side storage.** The React component runs entirely client-side. Screening data is never transmitted to a server by this tool.
- **Nothing is saved by default.** Answers are held in the open page only. Starting a new screening, reloading the page or closing the tab clears them. This is the safe setting for a shared or public computer.
- **Saving is opt-in.** If staff turn on "Save screenings on this computer", the screening in progress and up to 10 past screenings per client ID are stored in that browser's `localStorage`. They stay there until staff press "Clear saved screenings and stop saving", which deletes all of them. Turn saving on only on a private work computer.
- **One place for storage.** All reads and writes go through `storage.js`. A test fails if any other file uses `localStorage`, `sessionStorage`, `indexedDB` or cookies. The one exception is Quick exit (`site/safety/safety.js`): it can delete the saved entries and nothing more, and a test checks that too.
- **Quick exit deletes saved screenings without asking.** On the website, the Quick exit button, and three presses of the Shift key, cover the page, delete the screening in progress, the saved history and the saving switch, and open a weather website in place of the tool. It is for a person who needs to leave fast. Staff who save screenings should know that it does not ask first.
- **Quick exit has limits.** It cannot erase the browser's history, and it cannot hide the site from software that watches the device. The page's Safety help says so and explains what a person can do.
- **The website loads only its own files.** `vercel.json` sends a content security policy with no third-party hosts, so the page has no analytics, fonts or scripts from other sites.
- **Clipboard.** The "Copy Report" feature writes to the system clipboard. Users should be aware that clipboard contents may be accessible to other applications.

## Reporting a Vulnerability

If you discover a security vulnerability in this project, please report it responsibly:

1. **Do not open a public issue.** Security issues should not be disclosed publicly until a fix is available.
2. **Email the maintainers** with a description of the vulnerability, steps to reproduce, and potential impact.
3. We will acknowledge receipt within 48 hours and provide an estimated timeline for a fix.

## Crisis Resources

If you or someone you know is in immediate danger:
- **Emergency:** 911
- **Suicide & Crisis Lifeline:** 988
- **Domestic Violence Hotline:** 1-800-799-7233
- **Child Abuse Hotline (Missouri):** 1-800-392-3738
