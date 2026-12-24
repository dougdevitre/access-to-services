# Access to Services

**AI-powered social services navigator** — connects parents, children, students, and individuals to health, mental health, housing, food, public safety, and social work resources.

## Who this is for

| User type | How it helps |
|-----------|-------------|
| **Individuals & families** | Find services, screen for benefits, get referral information |
| **Case managers & social workers** | Documentation templates, care coordination, referral tracking |
| **School counselors** | Student services navigation, IEP/504 guidance, McKinney-Vento |
| **Community health workers** | SDOH screening, benefit stacking, warm handoffs |
| **Navigators & intake staff** | Eligibility screening, multi-domain triage, service planning |

## Domains covered

| Domain | Reference file | Scope |
|--------|---------------|-------|
| Parents & Family | `references/parents-family.md` | Family preservation, parenting programs, child care, co-parenting, kinship care, economic stability |
| Children & Youth | `references/children-youth.md` | Child welfare, foster care, adoption, aging out, juvenile justice, disability services |
| Students & Education | `references/students-education.md` | IEP/504, McKinney-Vento, school-based services, higher ed access, adult education |
| Social Work | `references/social-work.md` | Assessment frameworks, case management, documentation, ethics, supervision |
| Mental Health | `references/mental-health.md` | Service continuum, CMHCs, substance use, child MH, insurance, peer support |
| Housing | `references/housing.md` | Shelter, transitional, permanent supportive, vouchers, eviction prevention, fair housing |
| Public Health | `references/public-health.md` | Insurance navigation, primary care, maternal/child health, chronic disease, CHWs |
| Food Security | `references/food-insecurity.md` | SNAP, WIC, school meals, food pantries, benefit stacking |
| Public Safety | `references/public-safety.md` | DV, child abuse, elder abuse, sexual assault, trafficking, protection orders, safety planning |
| Crisis Resources | `references/crisis-resources.md` | National hotlines, crisis triage decision tree, de-escalation, after-crisis planning |
| Care Coordination | `references/care-coordination.md` | Warm handoffs, multi-system navigation, ROI, follow-up, referral tracking, benefit stacking |
| Staff Workflows | `references/staff-workflows.md` | SOAP notes, assessments, service plans, referral docs, closing summaries, caseload tools |
| Staff Quickstart | `references/staff-quickstart.md` | 5-things-you-can-do-now, prompt library (20+ prompts), 3 scenario walkthroughs |
| Client Checklists | `references/client-checklists.md` | "What to Bring" for SNAP, Medicaid, WIC, IEP, Section 8, food pantry, court, doctor, unemployment |
| Transportation | `references/transportation.md` | Medicaid NEMT, public transit, ride-share, rural transport (OATS), vehicle access, driver's license recovery |
| Immigration | `references/immigration-services.md` | Status-agnostic services, refugee programs, U/T-visa, public charge, mixed-status families, language access |
| Financial Capability | `references/financial-capability.md` | Banking access, credit building, EITC/VITA, predatory lending, IDAs, ABLE, cliff effects, debt rights |
| Disability Services | `references/disability-services.md` | SSI/SSDI process, Medicaid waivers, VR, assistive tech, guardianship alternatives, ABLE, transition planning |

## Architecture

```
access-to-services/
├── SKILL.md                          # Main router, intake, output formats, cross-cutting rules
├── README.md                         # This file
├── mcp-server-schema.md              # MCP tool schemas (8 tools) for programmatic integration
├── test-cases.md                     # 15 evaluation test cases for router, crisis, and staff mode
├── references/
│   ├── parents-family.md             # Parents & Family domain
│   ├── children-youth.md             # Children & Youth domain
│   ├── students-education.md         # Students & Education domain
│   ├── social-work.md                # Social Work practice domain
│   ├── mental-health.md              # Mental Health & SUD domain
│   ├── housing.md                    # Housing domain
│   ├── public-health.md              # Public Health domain
│   ├── food-insecurity.md            # Food Security domain
│   ├── public-safety.md              # Public Safety domain
│   ├── crisis-resources.md           # Crisis triage & hotlines
│   ├── care-coordination.md          # Cross-domain coordination
│   ├── staff-workflows.md            # Professional documentation templates
│   ├── mo-resources.md               # Missouri-specific resource directory
│   ├── staff-quickstart.md           # Staff onboarding, prompt library, scenario walkthroughs
│   ├── client-checklists.md          # "What to Bring" checklists for 9 appointment types
│   ├── transportation.md             # Transportation barriers, NEMT, rural transit, vehicle access
│   ├── immigration-services.md       # Immigration-aware service navigation, mixed-status families
│   ├── financial-capability.md       # Banking, credit, EITC, predatory lending, cliff effects
│   └── disability-services.md        # SSI/SSDI, waivers, VR, AT, guardianship alternatives, ABLE
└── templates/
    ├── service-plan.docx             # Fillable service plan template
    ├── case-note-soap.docx           # SOAP case note template
    ├── referral-form.docx            # Referral form with service domain checklist
    ├── sdoh-screening.docx           # 18-question SDOH screening form
    ├── closing-summary.docx          # Discharge / closing summary with aftercare plan
    ├── release-of-information.docx   # ROI authorization form with 42 CFR Part 2 notice
    ├── benefits-quick-reference.docx # One-page FPL table + program cheat sheet
    └── crisis-wallet-card.docx       # Printable crisis resource cards for clients
```

## Design principles

1. **Trauma-informed** — Safety first, dignity-preserving language, choice and empowerment
2. **Progressive disclosure** — Ask only what's needed; load domain files on demand
3. **Crisis-first routing** — Imminent danger always triaged before service navigation
4. **No fabrication** — Never invent program names, phone numbers, or eligibility criteria
5. **Educational framing** — "You may be eligible" not "You qualify"; always recommend verifying with the agency
6. **Person-first language** — "Person experiencing homelessness" not "homeless person"
7. **Multi-domain ready** — Most people need services across multiple domains simultaneously
8. **Staff + client modes** — Professionals get documentation tools; individuals get plain-language navigation

## Configuring for your jurisdiction

This skill defaults to **Missouri** resources. To adapt for another state:

1. Replace state-specific program names, phone numbers, and eligibility criteria in each `references/*.md` file
2. Update crisis resource lines in `references/crisis-resources.md` (988 and 211 are national)
3. Update Medicaid program names and expansion status
4. Update SNAP, WIC, and housing authority contacts
5. Add state-specific child welfare agency names

National resources (988, 211, SAMHSA, RAINN, DV Hotline, etc.) are valid in all states.

## Templates (DOCX)

All templates are print-ready Word documents with consistent branding (blue accent, Arial font, structured tables). They can be filled in digitally or printed for field use.

| Template | Use case | Sections |
|----------|----------|----------|
| **Service Plan** | Multi-goal care planning | Client info, needs, 3 goal sections with action steps, referrals, barriers, safety plan, signatures |
| **Case Note (SOAP)** | Session documentation | Session info, contact type, S/O/A/P sections, risk screening, follow-up, supervisor review |
| **Referral Form** | Service referral | Referring/receiving provider, client info, service domain checklist, urgency, handoff method |
| **SDOH Screening** | Determinants of health screening | 18 questions across 12 SDOH domains, priority actions table |
| **Closing Summary** | Case discharge | Reason for closing, services provided, goal outcomes, aftercare plan, lessons learned |
| **Release of Information** | Consent for info sharing | Sending/receiving orgs, 13-item info checklist, 42 CFR Part 2 SUD notice, rights, signatures |
| **Benefits Quick Reference** | Staff cheat sheet | 2026 FPL table (8 household sizes × 4 thresholds), 11-program quick reference, tips |
| **Crisis Wallet Card** | Client handout | Full 13-line crisis card + compact wallet card with safety contact line, print/cut instructions |

## Version

- **v3.0** — SKILL.md refactored (282→181 lines), added outcome measurement, aging services, reentry, SUD standalone, Know Your Rights, warm handoff scripts; extracted output formats into reference file
- **v2.0** — Added 7 new reference modules (staff quickstart, client checklists, transportation, immigration, financial capability, disability, eval test cases), web search verification protocol, expanded domain router
- **v1.1** — Added Missouri resource directory, MCP server schema, 8 DOCX templates
- **v1.0** — Initial release: 12 domain reference files, SKILL.md router
- **Author:** Doug Devitre
- **License:** MIT
