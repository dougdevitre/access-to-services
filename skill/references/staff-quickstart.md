# Staff Quickstart Guide

## What This Skill Does

Access to Services is an AI-powered social services navigator. It helps you:
- Screen clients for benefits eligibility
- Generate referrals with structured documentation
- Write case notes, service plans, and closing summaries
- Triage crises and find the right resources
- Navigate multi-domain needs (housing + food + health + education simultaneously)
- Print client handouts (crisis cards, checklists, rights sheets)

It works in two modes:
- **Client mode** — plain-language navigation when someone says "I need help"
- **Staff mode** — professional documentation and tools when you identify as a case manager, social worker, counselor, or navigator

---

## 5 Things You Can Do Right Now

### 1. Screen a client for benefits
```
Screen a family of 4 in St. Louis County with $2,200/month income,
2 kids ages 3 and 7, mom is unemployed, currently receiving SNAP.
What else might they be eligible for?
```

### 2. Write a case note
```
Write a SOAP note for today's session: I did a home visit with Client 2847.
She reported feeling overwhelmed by custody paperwork and hasn't eaten
today. I observed clean home, kids appeared healthy. She has a court
date next Thursday. I referred her to legal aid and the food pantry
at St. Vincent's. Follow up by phone on Friday.
```

### 3. Generate a referral
```
Generate a referral for Client 1123 to Behavioral Health Response for
outpatient mental health services. She's been experiencing anxiety and
insomnia for 3 months, has MO HealthNet, and prefers a female therapist.
Warm handoff. Follow up in 48 hours.
```

### 4. Build a service plan
```
Build a 90-day service plan for a single father, 2 kids (5 and 9), just
lost his job, behind on rent, no health insurance, kid has an IEP.
He wants to find work in construction and keep his apartment.
```

### 5. Triage a crisis
```
A client just told me her partner hit her last night and she's afraid
to go home. She has a 4-year-old with her. She doesn't want to call
the police. What do I do?
```

---

## Prompt Library

Copy and paste these prompts. Replace the bracketed text with your client's info.

### Intake & Screening

```
Run an SDOH screening for [client description — age, household, situation].
```

```
Screen [household size] person household in [county], Missouri with
[monthly income] monthly income for all available benefits. [Add any
special circumstances: pregnant, veteran, disability, senior, reentry, etc.]
```

```
What programs are available for [population: e.g., "a veteran with PTSD
who is experiencing homelessness in Kansas City"]?
```

### Documentation

```
Write a SOAP note: [Describe what happened in the session — client
statements, your observations, your assessment, and next steps.]
```

```
Write a crisis contact note: [Describe the crisis — what happened,
risk level, what you did, where the client is now, follow-up plan.]
```

```
Write a brief contact note: [Phone call/text/email — who, why, outcome.]
```

```
Write a closing summary for [client ID]. Case opened [date], closing
because [reason]. Goals were [list goals and whether achieved].
Ongoing services: [what continues]. Aftercare plan: [plan].
```

### Referrals & Care Coordination

```
Generate a referral to [organization] for [service type] for [client
description]. Urgency: [crisis/this week/30 days]. Handoff method:
[warm/written/self-referred]. ROI on file: [yes/no].
```

```
Help me do a warm handoff. I need to call [organization] with my
client and introduce them. Draft what I should say.
```

```
My client was referred to [organization] 2 weeks ago but never
connected. Help me troubleshoot and re-refer.
```

### Service Planning

```
Build a service plan for [client description with identified needs].
Their goals are: [goals in client's own words]. Known barriers:
[transportation, child care, language, etc.].
```

```
Update the service plan for [client ID]: Goal 1 is partially achieved,
Goal 2 has a new barrier [describe], and we need to add a new referral
to [service].
```

### Crisis & Safety

```
My client disclosed [type of crisis]. [Describe the situation].
What resources should I provide and what are my next steps?
```

```
Help me build a safety plan with my client who is experiencing
[domestic violence / suicidal ideation / other]. Include [specific
elements they need].
```

```
A mandated report may be needed. A [child/adult] disclosed [what was
disclosed]. Walk me through the reporting process in Missouri.
```

### Client Materials

```
Create a "What to bring" checklist for a [SNAP application / Medicaid
appointment / IEP meeting / housing voucher intake / WIC appointment].
```

```
Print a crisis resource card for my client.
```

```
Create a benefits quick reference sheet for my team.
```

### Research & Resources

```
What services are available in [county/city] for [population/need]?
```

```
Compare [Program A] vs [Program B] — eligibility, benefits, and
application process.
```

```
My client just lost their SNAP benefits. What are their options?
Walk me through the appeal process and alternative food resources.
```

---

## Scenario Walkthroughs

### Scenario 1: Single mom, eviction notice, no insurance, two kids

**Walk-in:** Maria, 28, single mom with two kids (ages 3 and 7). She received a 30-day eviction notice yesterday. She lost her job 2 weeks ago. No health insurance. Kids are enrolled in school. She's behind on utilities. She's not sure how she'll feed the kids this weekend.

**How to use the skill:**

**Step 1 — Triage immediate needs:**
```
I have a walk-in: single mom, 2 kids ages 3 and 7, lost her job 2
weeks ago, received 30-day eviction notice, no health insurance,
behind on utilities, worried about food this weekend. Screen her
for everything and prioritize by urgency.
```
The skill will return a prioritized list: food (immediate) → housing (urgent) → health insurance → utilities → employment → child care → school meal enrollment.

**Step 2 — Generate referrals for the immediate needs:**
```
Generate referrals for this client to: (1) nearest food pantry for
emergency food today, (2) legal aid for eviction defense, (3) FSD
for SNAP and Medicaid applications, (4) Community Action Agency for
emergency rent and utility assistance.
```

**Step 3 — Document the session:**
```
Write a SOAP note for this intake. Client presented in distress but
cooperative. Disclosed job loss, eviction notice, food insecurity.
Children appeared healthy and well-cared-for. Safety screen negative
for DV. I provided emergency food pantry referral, initiated SNAP
expedited application, referred to legal aid for eviction, and
scheduled follow-up for Friday. Plan: verify SNAP expedited within
7 days, confirm legal aid contact made, check food supply.
```

**Step 4 — Build the service plan:**
```
Build a 90-day service plan for this client. Goals in her words:
"I need to keep my apartment and find a job so I can take care of
my kids." Barriers: no car, child care needed for job search.
```

---

### Scenario 2: Elderly client, possible financial exploitation

**Phone call from neighbor:** "I'm worried about Mr. Johnson next door. He's 82, lives alone, and I've noticed a man coming by every week and Mr. Johnson seems confused. His mail is piling up and he mentioned he doesn't have money for groceries anymore even though he gets Social Security."

**Step 1 — Assess for mandated reporting:**
```
A neighbor reports concern about an 82-year-old man living alone
who may be experiencing financial exploitation. He appears confused,
mail is piling up, and he says he can't afford food despite receiving
Social Security. A man visits weekly. What are my obligations and
next steps?
```
The skill will route to Adult Abuse reporting (1-800-392-0210 in MO) and walk through the process.

**Step 2 — Plan wrap-around services (after report filed):**
```
For an isolated 82-year-old with possible cognitive decline and
financial exploitation: screen for Meals on Wheels, home health
services, Area Agency on Aging, SNAP for seniors, Medicare Savings
Program, and in-home assessment options.
```

---

### Scenario 3: Teen disclosing self-harm at school

**School counselor:** A 15-year-old student showed you fresh cuts on their arm during a meeting. They asked you not to tell their parents. They said "it's the only thing that helps."

**Step 1 — Crisis triage:**
```
A 15-year-old student disclosed self-harm (cutting) to me, their
school counselor. They asked me not to tell their parents. No
suicidal ideation expressed but I haven't fully assessed yet.
Walk me through the assessment and my obligations.
```
The skill will provide the C-SSRS framework, clarify confidentiality limits for minors, and guide the safety assessment.

**Step 2 — Connect to services:**
```
This student has Medicaid. Find school-based or community mental
health options for a 15-year-old with self-harm behavior in
[county]. Parents will need to be involved — help me plan that
conversation.
```

**Step 3 — Document:**
```
Write a crisis contact note for this student encounter. Include
the safety assessment, my interventions, parent notification plan,
and follow-up schedule.
```

---

## Tips for Getting the Best Results

1. **Be specific about the client's situation** — household size, income, location, and special circumstances all affect eligibility
2. **Tell the skill who you are** — saying "I'm a case manager" or "I'm a school counselor" switches to staff mode with professional-grade outputs
3. **Include the county/city** — services vary dramatically by location, even within Missouri
4. **State urgency** — "crisis," "this week," or "planning ahead" changes the prioritization
5. **Ask for documentation after the action** — do the screening first, then ask for the note
6. **Request specific templates** — "give me the SDOH screening form" or "print a crisis wallet card" will pull from the template library
7. **Chain prompts for complex cases** — intake → screening → referrals → service plan → documentation works well as a sequence
