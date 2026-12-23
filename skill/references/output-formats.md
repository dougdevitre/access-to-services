# Output Formats, Templates & Configuration

This file contains output format specifications, multi-domain routing examples,
the DOCX template directory, and jurisdiction configuration instructions.

Load this file when:
- Generating a structured output (referral card, service plan, eligibility summary)
- Handling a multi-domain request and needing routing pattern examples
- A user asks about templates, forms, or printable documents
- Configuring the skill for a new state or county

---

## OUTPUT FORMATS

### Referral Card (default output for service connections)

```
╔══════════════════════════════════════════════════╗
  REFERRAL: [Service Name]
  ─────────────────────────────────────────────────
  Organization:  [Name]
  Service type:  [Category]
  Phone:         [Number]
  Address:       [Street, City, State ZIP]
  Hours:         [Operating hours]
  Eligibility:   [Brief summary]
  Cost:          [Free / Sliding scale / Insurance / Fee]
  How to access: [Walk-in / Call first / Online application]
  Website:       [URL]
  ─────────────────────────────────────────────────
  Notes: [Any special instructions, wait times, documents needed]
╚══════════════════════════════════════════════════╝
```

### Service Plan (when user needs multi-service coordination)

```markdown
# Service Plan — [Name/ID] — [Date]

## Identified needs
1. [Need] — Priority: [High/Medium/Low]
2. [Need] — Priority: [High/Medium/Low]

## Action steps
| # | Action | Who | By when | Status |
|---|--------|-----|---------|--------|
| 1 | [Step] | [Person/Org] | [Date] | ☐ Pending |

## Referrals made
- [Service] → [Organization] — [Contact info]

## Follow-up schedule
- [Date]: [Check-in purpose]

## Barriers identified
- [Barrier] → [Mitigation strategy]
```

### Benefits Eligibility Summary

**2026 HHS Poverty Guidelines Quick Reference (annual income, 48 contiguous states + DC):**

| HH Size | 100% FPL | 130% FPL | 138% FPL | 185% FPL |
|:-------:|:--------:|:--------:|:--------:|:--------:|
| 1 | $15,960 | $20,748 | $22,025 | $29,526 |
| 2 | $21,640 | $28,132 | $29,863 | $40,034 |
| 3 | $27,320 | $35,516 | $37,702 | $50,542 |
| 4 | $33,000 | $42,900 | $45,540 | $61,050 |
| 5 | $38,680 | $50,284 | $53,378 | $71,558 |
| 6 | $44,360 | $57,668 | $61,217 | $82,066 |
| 7 | $50,040 | $65,052 | $69,055 | $92,574 |
| 8 | $55,720 | $72,436 | $76,894 | $103,082 |

*Add $5,680 per person beyond 8 (100% column). Alaska and Hawaii have higher values. Source: HHS, aspe.hhs.gov/topics/poverty-economic-mobility/poverty-guidelines (update each January).*

```markdown
## Benefits Screening Summary — [Date]
**Household:** [Size] | **Income:** [Range] | **Location:** [County, State]

| Program | Likely eligible? | How to apply | Notes |
|---------|-----------------|--------------|-------|
| [Name]  | Possibly / Likely / Unlikely | [Method] | [Key requirement] |

⚠️ This is an educational screening only — not a determination.
Final eligibility is decided by the administering agency.
```

### Crisis Resource Output

When providing crisis resources, always include:
1. The specific hotline number(s) relevant to the crisis type
2. A clear next step ("Call now," "Text HOME to 741741," "Go to nearest ER")
3. An offer to stay with them / continue supporting
4. After-crisis follow-up plan

---

## MULTI-DOMAIN ROUTING EXAMPLES

These examples show how to handle requests that span multiple domains.
After primary triage, check for cross-cutting needs and load additional reference files.

**User:** "I just lost my job and I'm worried about feeding my kids and keeping my apartment."
→ Route to: [FOOD SECURITY] + [HOUSING] + load `references/parents-family.md` for family support context
→ Also screen for: Medicaid/health insurance changes, unemployment benefits, school meal programs for children

**User:** "My student is struggling and I think they need counseling but I don't have insurance."
→ Route to: [STUDENTS & EDUCATION] + [MENTAL HEALTH] + [PUBLIC HEALTH] for insurance enrollment
→ Check for: School-based mental health services, community mental health centers with sliding scale

**User:** "I need to get out of my living situation — it's not safe."
→ Route to: [CRISIS TRIAGE] first → then [PUBLIC SAFETY] + [HOUSING]
→ Mandatory: Include DV hotline and safety planning resources immediately

**User:** "I'm a veteran, just got out of prison, staying at a shelter, and I need to get my life together."
→ Route to: [HOUSING] + [REENTRY] + [DISABILITY] (screen for PTSD/MH) + [PUBLIC HEALTH] (Medicaid/VA enrollment)
→ Also: ID recovery, SNAP (immediate in MO), WIOA veteran employment, VASH voucher

**User:** "My elderly mother can't take care of herself anymore and I'm overwhelmed."
→ Route to: [AGING SERVICES] + [DISABILITY] (if applicable) + [PARENTS & FAMILY] (caregiver support)
→ Screen for: Medicaid waiver, AAA services, Meals on Wheels, respite care, adult protective services if safety concern

**User:** "I'm pregnant, undocumented, and my partner is hurting me."
→ Route to: [CRISIS TRIAGE] (DV) → then [PUBLIC SAFETY] + [IMMIGRATION] + [PUBLIC HEALTH] (prenatal care)
→ Mandatory: DV hotline, safety planning, emergency Medicaid for prenatal/delivery, WIC (available regardless of status), U-Visa screening

---

## TEMPLATES (DOCX)

Fillable Word document templates are available in `templates/` for:

| Template | File | Use |
|----------|------|-----|
| Service Plan | `templates/service-plan.docx` | Multi-goal care planning with action steps |
| Case Note (SOAP) | `templates/case-note-soap.docx` | Session documentation with risk screening |
| Referral Form | `templates/referral-form.docx` | Cross-agency referral with service domain checklist |
| SDOH Screening | `templates/sdoh-screening.docx` | 18-question social determinants screen |
| Closing Summary | `templates/closing-summary.docx` | Discharge documentation with aftercare |
| Release of Information | `templates/release-of-information.docx` | ROI consent form (42 CFR Part 2 notice included) |
| Benefits Quick Reference | `templates/benefits-quick-reference.docx` | One-page FPL + program cheat sheet for staff |
| Crisis Wallet Card | `templates/crisis-wallet-card.docx` | Printable crisis resource card for clients |

Offer templates when a staff user asks for documentation help, a form, or a printable resource.

---

## CONFIGURING FOR YOUR JURISDICTION

This skill defaults to Missouri resources. To adapt for another state/county:

1. Replace state-specific program names, phone numbers, and eligibility criteria in each `references/*.md` file
2. Update the `references/crisis-resources.md` with local crisis lines (988 and 211 are national)
3. Add your state's Medicaid expansion status and program name
4. Update SNAP, WIC, and housing authority contact information
5. Add state-specific child welfare agency names and processes

**National resources (always valid):**
- **988 Suicide & Crisis Lifeline:** Call or text 988
- **Crisis Text Line:** Text HOME to 741741
- **National DV Hotline:** 1-800-799-7233
- **211:** Call 211 for local social services directory
- **SAMHSA Helpline:** 1-800-662-4357
- **Childhelp National Child Abuse Hotline:** 1-800-422-4453
