# Outcome Measurement Framework

## Table of Contents
1. [Why Measurement Matters](#why-measurement-matters)
2. [Logic Model](#logic-model)
3. [Core Metrics](#core-metrics)
4. [SDOH Pre/Post Comparison](#sdoh-prepost-comparison)
5. [Referral-to-Connection Tracking](#referral-to-connection-tracking)
6. [Goal Attainment Scaling](#goal-attainment-scaling)
7. [Funder-Aligned Reporting](#funder-aligned-reporting)
8. [Equity Analysis](#equity-analysis)
9. [Data Collection Templates](#data-collection-templates)
10. [Reporting Cadence](#reporting-cadence)

---

## Why Measurement Matters

Without outcome data, a navigation program can describe what it does but not what it achieves.
Funders, boards, and policymakers need answers to three questions:

1. **Are we reaching the right people?** (access and equity)
2. **Are referrals actually connecting?** (system effectiveness)
3. **Are people better off?** (client outcomes)

This framework provides a structured, lightweight approach that a small team can implement
without a dedicated data analyst.

---

## Logic Model

```
INPUTS              ACTIVITIES           OUTPUTS              SHORT-TERM            LONG-TERM
                                                              OUTCOMES              OUTCOMES
─────────────       ─────────────        ─────────────        ─────────────         ─────────────
Staff time           Intake/SDOH          # clients served     Increased benefit     Housing stability
Training             screening            # screenings         enrollment            Food security
Reference files      Eligibility          # referrals made     Referrals connected   Health insurance
Templates            screening            # service plans      Reduced unmet needs   Employment
MCP tools            Referral             # case notes         Improved SDOH         Income stability
Community            generation           # warm handoffs      scores                Child well-being
partnerships         Service planning     # crisis triages     Client satisfaction   Reduced ER use
Funding              Documentation        # templates used                           Self-sufficiency
                     Care coordination    # follow-ups
                     Crisis triage        completed
                     Client education
```

---

## Core Metrics

### Tier 1 — Essential (track from day one)
| Metric | Definition | Target | Data source |
|--------|-----------|--------|-------------|
| Clients served | Unduplicated count of individuals receiving navigation services | Track monthly | Intake log |
| SDOH screening rate | % of clients screened at intake | ≥90% | Screening forms |
| Needs identified per client | Average number of SDOH domains flagged | Track (no target — descriptive) | Screening forms |
| Referrals made | Total referrals generated | Track monthly | Referral log |
| Referral connection rate | % of referrals where client connected with the service | ≥60% (benchmark), ≥75% (goal) | Follow-up log |
| Follow-up completion rate | % of scheduled follow-ups completed | ≥80% | Case notes |
| Crisis triages | Count of crisis situations identified and routed | Track monthly | Crisis notes |

### Tier 2 — Outcome (add when capacity allows)
| Metric | Definition | Target | Data source |
|--------|-----------|--------|-------------|
| SDOH improvement | % of clients with improved SDOH score at 90 days | ≥40% improvement on flagged domains | Pre/post screening |
| Goal attainment | % of service plan goals achieved or partially achieved at closing | ≥50% | Service plan review |
| Benefit enrollment | % of screened-eligible clients who enrolled in at least one new benefit | ≥50% | Follow-up verification |
| Time to first service | Median days from referral to first service contact | ≤14 days | Referral tracking |
| Client satisfaction | % rating experience as "good" or "excellent" | ≥80% | Client survey |
| Housing stability | % of housed clients maintaining housing at 6 months | ≥85% | Follow-up |
| Return rate | % of clients returning for additional services within 12 months | Track (not a target — can indicate both success and ongoing need) | Intake log |

### Tier 3 — System-level (for program evaluation and advocacy)
| Metric | Definition | Data source |
|--------|-----------|-------------|
| Unmet need inventory | Domains where referrals fail most often (waitlists, no providers, transportation) | Referral tracking |
| Most common needs | Rank-ordered SDOH domains by frequency | Screening data |
| Service gap analysis | Geography or population segments with poorest connection rates | Cross-tabulation |
| Cost avoidance estimate | Estimated savings from navigation (reduced ER visits, shelter stays, crisis episodes) | Modeled from outcomes |

---

## SDOH Pre/Post Comparison

### Methodology
1. **Baseline:** Administer SDOH screening at intake (using the skill's SDOH screening tool or PRAPARE/AHC HRSN)
2. **Score each domain:** No concern (0), Concern (1), Crisis (2)
3. **Sum for composite score:** Total across all screened domains (range depends on # domains)
4. **Re-screen at 90 days** (or at case closing, whichever comes first)
5. **Compare:** Calculate domain-level and composite score changes

### Scoring template
```
## SDOH Comparison — [Client ID] — Baseline: [Date] → Follow-up: [Date]

| Domain           | Baseline | Follow-up | Change |
|-----------------|:--------:|:---------:|:------:|
| Food security    |    [0-2] |     [0-2] |  [+/-] |
| Housing          |    [0-2] |     [0-2] |  [+/-] |
| Safety           |    [0-2] |     [0-2] |  [+/-] |
| Transportation   |    [0-2] |     [0-2] |  [+/-] |
| Utilities        |    [0-2] |     [0-2] |  [+/-] |
| Financial strain |    [0-2] |     [0-2] |  [+/-] |
| Employment       |    [0-2] |     [0-2] |  [+/-] |
| Education        |    [0-2] |     [0-2] |  [+/-] |
| Healthcare       |    [0-2] |     [0-2] |  [+/-] |
| Mental health    |    [0-2] |     [0-2] |  [+/-] |
| Substance use    |    [0-2] |     [0-2] |  [+/-] |
| Social support   |    [0-2] |     [0-2] |  [+/-] |
|                  |          |           |        |
| **Composite**    |  **[X]** |   **[Y]** | **[Z]**|

Domains improved: [count]
Domains worsened: [count]
Domains unchanged: [count]
```

### Reporting aggregation
- **% of clients with net improvement** (composite score decreased)
- **Average improvement by domain** (which domains respond best to navigation?)
- **Domains with worsening scores** (where is the system failing?)
- **Disaggregate by demographics** (are outcomes equitable?)

---

## Referral-to-Connection Tracking

### The referral funnel
```
Referral made → Client contacted provider → Appointment scheduled → Appointment attended → Service received
     100%              ?%                        ?%                      ?%                    ?%
```

Each drop-off point reveals a different barrier:
- Made → Contacted: client didn't call (fear, phone access, motivation, confusion)
- Contacted → Scheduled: provider full, waitlist, eligibility issue
- Scheduled → Attended: transportation, child care, forgot, crisis intervened
- Attended → Service received: documentation missing, eligibility denied at intake

### Tracking template
```
## Referral Tracking — [Reporting Period]

| Referral ID | Client | Service domain | Provider | Date | Status | Connection date | Barrier (if not connected) | Follow-up |
|------------|--------|---------------|----------|------|--------|----------------|--------------------------|-----------|
| R-001 | [ID] | Housing | [Org] | [Date] | Connected | [Date] | — | Complete |
| R-002 | [ID] | MH | [Org] | [Date] | Unable | — | No transportation | Re-referred with NEMT |
```

### Calculating the connection rate
```
Connection rate = (Referrals with status "Connected" or "Completed") / (Total referrals made) × 100
```

- Track monthly and quarterly
- Benchmark: 60% is common for social services navigation programs
- Goal: 75%+ indicates strong warm handoff and follow-up practice
- Below 50%: systemic barriers likely — analyze by domain and provider

### Barrier analysis
When referrals fail, categorize the reason:
| Category | Examples |
|----------|---------|
| Client-side | Didn't call, changed mind, fear, competing priorities |
| Access | Transportation, child care, work conflict, phone access |
| Provider-side | Waitlist, no capacity, turned away at intake, documentation required |
| Eligibility | Didn't meet criteria, insurance issue, geographic restriction |
| System | Provider closed, wrong referral, no warm handoff |

Aggregate barrier categories quarterly to identify systemic issues to advocate against.

---

## Goal Attainment Scaling

### How to measure goal attainment
At service plan creation, each goal gets a baseline rating. At each review (30/90/180 days), rate progress:

| Rating | Definition |
|--------|-----------|
| -2 | Significantly worse than baseline |
| -1 | Somewhat worse than baseline |
| 0 | No change from baseline |
| +1 | Some progress toward goal |
| +2 | Goal achieved |

### Aggregation
- **% of goals rated +1 or +2 at 90 days** = program's goal progress rate
- **% of goals rated +2 at closing** = program's goal achievement rate
- Report by domain to identify where navigation is most/least effective

---

## Funder-Aligned Reporting

### CSBG (Community Services Block Grant)
| CSBG National Performance Indicator | Access to Services metric |
|--------------------------------------|--------------------------|
| NPI 1.2: Community improvement | SDOH domain-level improvements, service gaps identified |
| NPI 1.3: Community revitalization | Referral connection rates by geography |
| NPI 2.1: Employment | Employment-related goal attainment, referrals to WIOA |
| NPI 2.2: Education | Education referrals, McKinney-Vento connections, GED enrollments |
| NPI 2.3: Income & asset building | Benefit enrollment (SNAP, EITC, etc.), financial coaching referrals |
| NPI 2.4: Housing | Housing stability at 6 months, eviction prevention outcomes |
| NPI 2.5: Health & social/behavioral | Insurance enrollment, MH/SUD referral connections, SDOH improvement |
| NPI 2.6: Civic engagement | Protection order assistance, voter registration (if applicable) |

### HMIS (Homeless Management Information System)
| HUD Universal Data Element | Mapping |
|---------------------------|---------|
| Name, SSN, DOB, Race, Ethnicity, Gender | Client intake (collected per HUD requirements; NOT stored in skill outputs) |
| Veteran status | Intake screening |
| Disabling condition | SDOH screening |
| Residence prior to entry | Housing domain assessment |
| Enrollment/exit dates | Case open/close dates |
| Destination at exit | Closing summary — housing status |
| Income at entry/exit | Benefits screening baseline vs. closing |
| Non-cash benefits at entry/exit | Benefits enrollment tracking |
| Health insurance at entry/exit | Public health domain tracking |

### UDS (Uniform Data System — for FQHCs and health centers)
| UDS Element | Access to Services mapping |
|------------|--------------------------|
| SDOH screening (Table 6B) | SDOH screening completion rate, positive screen rate by domain |
| Referrals for SDOH needs | Referral count and connection rate by SDOH domain |
| Clinical quality measures | Not directly — but navigation supports appointment attendance |

### WIOA (Workforce Innovation and Opportunity Act)
| WIOA Performance Indicator | Mapping |
|---------------------------|---------|
| Employment rate (Q2 and Q4 after exit) | Employment goal attainment at closing + follow-up |
| Median earnings | Not directly tracked — refer to workforce board data |
| Credential attainment | Education/training referral outcomes |
| Measurable skill gains | Education goal attainment |

---

## Equity Analysis

### Why equity analysis matters
Aggregate outcomes can mask disparities. A program with an overall 70% connection rate
may have a 85% rate for white clients and a 50% rate for Black clients. Without
disaggregation, the disparity is invisible.

### Required disaggregation dimensions
| Dimension | Why |
|-----------|-----|
| Race and ethnicity | Structural racism affects access at every level |
| Primary language | Language barriers compound every other barrier |
| Age group | Seniors, youth, and working-age adults face different systems |
| Disability status | Access barriers, accommodation needs |
| Gender identity | Service gaps, safety concerns |
| Geography (zip code or county) | Service deserts, transportation barriers |
| Housing status | Housed vs. shelter vs. unsheltered face radically different access |
| Veteran status | Separate service system with its own gaps |

### Equity metrics
| Metric | How to calculate |
|--------|-----------------|
| Screening equity | SDOH screening rate disaggregated by race — is everyone getting screened? |
| Referral equity | Referral count per client disaggregated by demographics — are some groups getting fewer referrals? |
| Connection equity | Connection rate disaggregated — are referrals failing more for certain groups? |
| Outcome equity | SDOH improvement rates disaggregated — are outcomes equal? |
| Time-to-service equity | Median days to first service disaggregated — are some groups waiting longer? |

### What to do with disparities
1. Name them — include in reports, do not explain away
2. Investigate root causes — is it provider bias, geographic access, language, or something else?
3. Adjust practice — targeted outreach, cultural competency, language access, provider partnerships
4. Track over time — are interventions narrowing the gap?
5. Advocate — use data to push for systemic change

---

## Data Collection Templates

### Monthly summary template
```markdown
## Navigation Program Monthly Summary — [Month/Year]

### Volume
- Clients served (unduplicated): [#]
- New intakes: [#]
- SDOH screenings completed: [#] ([%] of intakes)
- Referrals made: [#]
- Crisis triages: [#]
- Cases closed: [#]

### Referral outcomes (for referrals with follow-up due this month)
- Connected: [#] ([%])
- Waitlisted: [#] ([%])
- Unable to connect: [#] ([%])
- Pending follow-up: [#] ([%])
- Top barrier: [Category]

### Top needs (by SDOH domain frequency)
1. [Domain] — [#] clients
2. [Domain] — [#] clients
3. [Domain] — [#] clients

### Demographic snapshot
- [Disaggregation summary — race, age, language, geography]

### Narrative highlights
- [Notable successes, challenges, system gaps observed]

### Action items
- [What will the team do differently next month based on this data?]
```

### Quarterly outcome report template
```markdown
## Navigation Program Quarterly Report — [Quarter/Year]

### Executive summary
[2-3 sentences: clients served, connection rate, key outcome]

### Reach
| Metric | This quarter | Last quarter | Trend |
|--------|:-----------:|:-----------:|:-----:|
| Clients served | [#] | [#] | [↑↓→] |
| SDOH screenings | [#] | [#] | [↑↓→] |
| Referrals made | [#] | [#] | [↑↓→] |

### Outcomes
| Metric | This quarter | Target | Status |
|--------|:-----------:|:------:|:------:|
| Referral connection rate | [%] | 75% | [On track / Below / Exceeded] |
| SDOH improvement (90-day) | [%] | 40% | [On track / Below / Exceeded] |
| Goal attainment at closing | [%] | 50% | [On track / Below / Exceeded] |
| Benefit enrollment rate | [%] | 50% | [On track / Below / Exceeded] |
| Client satisfaction | [%] | 80% | [On track / Below / Exceeded] |

### Equity analysis
| Metric | Overall | [Group A] | [Group B] | [Group C] | Gap |
|--------|:-------:|:---------:|:---------:|:---------:|:---:|
| Connection rate | [%] | [%] | [%] | [%] | [pp] |
| SDOH improvement | [%] | [%] | [%] | [%] | [pp] |

### Service gap analysis
| Domain | Referral volume | Connection rate | Top barrier |
|--------|:--------------:|:--------------:|-------------|
| [Domain] | [#] | [%] | [Barrier] |

### Recommendations
1. [Action based on data]
2. [Action based on data]
3. [Action based on data]
```

---

## Reporting Cadence

| Report | Frequency | Audience | Purpose |
|--------|-----------|----------|---------|
| Referral tracking log | Ongoing (real-time) | Case managers | Follow-up management |
| Monthly summary | Monthly | Program manager, supervisor | Operational monitoring |
| Quarterly outcome report | Quarterly | Director, board, funders | Outcome accountability |
| Annual equity report | Annually | Board, funders, community | Systemic analysis and advocacy |
| Funder-specific reports | Per grant cycle | Specific funders | Compliance and continuation |
| Client satisfaction survey | Quarterly or semi-annually | Program manager | Quality improvement |
