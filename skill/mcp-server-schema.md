# Access to Services — MCP Server Schema

## Overview

This document defines the MCP (Model Context Protocol) server tool schemas for the
Access to Services platform. These tools enable Claude to perform structured social
services navigation, eligibility screening, referral generation, and care coordination
documentation through programmatic interfaces.

## Server Configuration

```json
{
  "name": "access-to-services",
  "version": "1.0.0",
  "description": "Social services navigation, eligibility screening, referral generation, and care coordination",
  "protocol": "mcp",
  "transport": "stdio"
}
```

---

## Tool Schemas

### 1. `screen_eligibility`
Screen a person for potential public benefit program eligibility.

```json
{
  "name": "screen_eligibility",
  "description": "Screen for potential eligibility across federal and state benefit programs based on household characteristics. Returns educational screening only — not official determinations.",
  "inputSchema": {
    "type": "object",
    "required": ["state", "household_size", "monthly_income"],
    "properties": {
      "state": {
        "type": "string",
        "description": "Two-letter state code (e.g., 'MO')"
      },
      "county": {
        "type": "string",
        "description": "County name for local program matching"
      },
      "household_size": {
        "type": "integer",
        "minimum": 1,
        "description": "Number of people in the household"
      },
      "monthly_income": {
        "type": "number",
        "description": "Gross monthly household income in dollars"
      },
      "has_children": {
        "type": "boolean",
        "description": "Whether household includes children under 18"
      },
      "children_ages": {
        "type": "array",
        "items": { "type": "integer" },
        "description": "Ages of children in household"
      },
      "is_pregnant": {
        "type": "boolean"
      },
      "is_veteran": {
        "type": "boolean"
      },
      "has_disability": {
        "type": "boolean"
      },
      "is_senior": {
        "type": "boolean",
        "description": "60+ years old"
      },
      "employment_status": {
        "type": "string",
        "enum": ["employed", "unemployed", "underemployed", "retired", "unable_to_work", "student"]
      },
      "current_benefits": {
        "type": "array",
        "items": { "type": "string" },
        "description": "Benefits currently receiving (e.g., ['SNAP', 'Medicaid'])"
      },
      "housing_status": {
        "type": "string",
        "enum": ["stable", "at_risk", "shelter", "unsheltered", "transitional", "doubled_up"]
      }
    }
  }
}
```

### 2. `sdoh_screen`
Perform a Social Determinants of Health screening.

```json
{
  "name": "sdoh_screen",
  "description": "Conduct a structured SDOH screening across 12 domains. Returns identified needs, priority scores, and recommended service domains.",
  "inputSchema": {
    "type": "object",
    "required": ["client_id", "responses"],
    "properties": {
      "client_id": {
        "type": "string",
        "description": "Client identifier (no PII — use internal ID)"
      },
      "screener_name": {
        "type": "string"
      },
      "screening_date": {
        "type": "string",
        "format": "date"
      },
      "tool_used": {
        "type": "string",
        "enum": ["PRAPARE", "AHC_HRSN", "hunger_vital_sign", "custom"],
        "default": "custom"
      },
      "responses": {
        "type": "object",
        "properties": {
          "food_security": { "type": "string", "enum": ["no_concern", "concern", "crisis"] },
          "housing_stability": { "type": "string", "enum": ["no_concern", "concern", "crisis"] },
          "safety": { "type": "string", "enum": ["no_concern", "concern", "crisis"] },
          "transportation": { "type": "string", "enum": ["no_concern", "concern", "crisis"] },
          "utilities": { "type": "string", "enum": ["no_concern", "concern", "crisis"] },
          "financial_strain": { "type": "string", "enum": ["no_concern", "concern", "crisis"] },
          "employment": { "type": "string", "enum": ["no_concern", "concern", "crisis"] },
          "education": { "type": "string", "enum": ["no_concern", "concern", "crisis"] },
          "healthcare_access": { "type": "string", "enum": ["no_concern", "concern", "crisis"] },
          "mental_health": { "type": "string", "enum": ["no_concern", "concern", "crisis"] },
          "substance_use": { "type": "string", "enum": ["no_concern", "concern", "crisis"] },
          "social_support": { "type": "string", "enum": ["no_concern", "concern", "crisis"] },
          "child_care": { "type": "string", "enum": ["no_concern", "concern", "crisis", "not_applicable"] },
          "disability": { "type": "string", "enum": ["no_concern", "concern", "crisis", "not_applicable"] }
        }
      }
    }
  }
}
```

### 3. `generate_referral`
Generate a structured referral document.

```json
{
  "name": "generate_referral",
  "description": "Generate a referral to a service provider. Outputs a structured referral document with all required fields.",
  "inputSchema": {
    "type": "object",
    "required": ["client_id", "service_domain", "receiving_org", "reason"],
    "properties": {
      "client_id": {
        "type": "string"
      },
      "referring_worker": {
        "type": "object",
        "properties": {
          "name": { "type": "string" },
          "title": { "type": "string" },
          "organization": { "type": "string" },
          "phone": { "type": "string" },
          "email": { "type": "string" }
        }
      },
      "receiving_org": {
        "type": "object",
        "required": ["name"],
        "properties": {
          "name": { "type": "string" },
          "contact_name": { "type": "string" },
          "phone": { "type": "string" },
          "address": { "type": "string" }
        }
      },
      "service_domain": {
        "type": "string",
        "enum": [
          "health", "mental_health", "substance_use", "housing",
          "food", "education", "employment", "legal",
          "child_welfare", "public_safety", "disability",
          "aging", "transportation", "other"
        ]
      },
      "reason": {
        "type": "string",
        "description": "Reason for referral"
      },
      "client_seeking": {
        "type": "string",
        "description": "What the client is seeking in their own words"
      },
      "urgency": {
        "type": "string",
        "enum": ["crisis", "this_week", "within_30_days", "planning"]
      },
      "handoff_method": {
        "type": "string",
        "enum": ["warm_handoff", "written_referral", "client_self_referred"]
      },
      "roi_on_file": {
        "type": "boolean",
        "description": "Whether a signed Release of Information is on file"
      },
      "follow_up_date": {
        "type": "string",
        "format": "date"
      }
    }
  }
}
```

### 4. `create_service_plan`
Generate a structured service plan.

```json
{
  "name": "create_service_plan",
  "description": "Create a multi-domain service plan with goals, action steps, referrals, and barrier mitigation strategies.",
  "inputSchema": {
    "type": "object",
    "required": ["client_id", "needs", "goals"],
    "properties": {
      "client_id": { "type": "string" },
      "worker": {
        "type": "object",
        "properties": {
          "name": { "type": "string" },
          "title": { "type": "string" },
          "organization": { "type": "string" }
        }
      },
      "plan_start_date": { "type": "string", "format": "date" },
      "review_date": { "type": "string", "format": "date" },
      "review_frequency": {
        "type": "string",
        "enum": ["weekly", "biweekly", "monthly", "quarterly"]
      },
      "needs": {
        "type": "array",
        "items": {
          "type": "object",
          "required": ["description", "priority", "domain"],
          "properties": {
            "description": { "type": "string" },
            "priority": { "type": "string", "enum": ["high", "medium", "low"] },
            "domain": { "type": "string" }
          }
        }
      },
      "goals": {
        "type": "array",
        "items": {
          "type": "object",
          "required": ["statement"],
          "properties": {
            "statement": { "type": "string", "description": "Goal in client's own words" },
            "action_steps": {
              "type": "array",
              "items": {
                "type": "object",
                "properties": {
                  "action": { "type": "string" },
                  "responsible": { "type": "string" },
                  "target_date": { "type": "string", "format": "date" },
                  "status": { "type": "string", "enum": ["not_started", "in_progress", "completed", "discontinued"] }
                }
              }
            }
          }
        }
      },
      "barriers": {
        "type": "array",
        "items": {
          "type": "object",
          "properties": {
            "barrier": { "type": "string" },
            "mitigation": { "type": "string" }
          }
        }
      },
      "safety_plan_status": {
        "type": "string",
        "enum": ["not_applicable", "in_place", "needs_update", "needs_creation"]
      }
    }
  }
}
```

### 5. `write_case_note`
Generate a SOAP-format case note.

```json
{
  "name": "write_case_note",
  "description": "Generate a structured SOAP case note from session information.",
  "inputSchema": {
    "type": "object",
    "required": ["client_id", "date", "contact_type"],
    "properties": {
      "client_id": { "type": "string" },
      "date": { "type": "string", "format": "date" },
      "worker_name": { "type": "string" },
      "worker_credentials": { "type": "string" },
      "contact_type": {
        "type": "string",
        "enum": ["in_person", "phone", "video", "home_visit", "collateral", "outreach"]
      },
      "duration_minutes": { "type": "integer" },
      "present": {
        "type": "array",
        "items": { "type": "string" },
        "description": "People present during the contact"
      },
      "subjective": { "type": "string", "description": "Client's self-report" },
      "objective": { "type": "string", "description": "Observable facts and data" },
      "assessment": { "type": "string", "description": "Professional analysis" },
      "plan": { "type": "string", "description": "Next steps and follow-up" },
      "risk_screening": {
        "type": "object",
        "properties": {
          "danger_to_self": { "type": "string", "enum": ["none", "low", "moderate", "high", "imminent"] },
          "danger_to_others": { "type": "string", "enum": ["none", "low", "moderate", "high", "imminent"] },
          "child_safety": { "type": "string", "enum": ["none", "low", "moderate", "high", "imminent"] },
          "housing_stability": { "type": "string", "enum": ["none", "low", "moderate", "high", "imminent"] },
          "substance_use": { "type": "string", "enum": ["none", "low", "moderate", "high", "imminent"] }
        }
      },
      "follow_up_date": { "type": "string", "format": "date" },
      "is_crisis": { "type": "boolean", "default": false }
    }
  }
}
```

### 6. `find_services`
Search for services by domain, location, and population.

```json
{
  "name": "find_services",
  "description": "Search for available social services by domain, location, and target population. Returns referral cards with contact information.",
  "inputSchema": {
    "type": "object",
    "required": ["domain", "state"],
    "properties": {
      "domain": {
        "type": "string",
        "enum": [
          "food", "housing", "health", "mental_health", "substance_use",
          "education", "employment", "legal", "child_welfare", "family_support",
          "public_safety", "disability", "aging", "transportation", "crisis"
        ]
      },
      "state": { "type": "string", "description": "Two-letter state code" },
      "county": { "type": "string" },
      "city": { "type": "string" },
      "zip_code": { "type": "string" },
      "population": {
        "type": "string",
        "enum": [
          "general", "children", "youth", "families", "seniors",
          "veterans", "pregnant", "disability", "reentry",
          "dv_survivors", "homeless", "immigrant", "lgbtq"
        ]
      },
      "urgency": {
        "type": "string",
        "enum": ["crisis", "immediate", "standard"]
      },
      "insurance_status": {
        "type": "string",
        "enum": ["medicaid", "medicare", "private", "uninsured", "unknown"]
      }
    }
  }
}
```

### 7. `triage_crisis`
Perform crisis triage and return appropriate resources.

```json
{
  "name": "triage_crisis",
  "description": "Triage a crisis situation and return the appropriate crisis resources, hotlines, and immediate next steps.",
  "inputSchema": {
    "type": "object",
    "required": ["crisis_type"],
    "properties": {
      "crisis_type": {
        "type": "string",
        "enum": [
          "suicidal_ideation", "self_harm", "domestic_violence",
          "child_abuse", "elder_abuse", "sexual_assault",
          "trafficking", "substance_overdose", "psychiatric_emergency",
          "homeless_emergency", "food_emergency", "other"
        ]
      },
      "state": { "type": "string" },
      "has_children_present": { "type": "boolean" },
      "immediate_danger": { "type": "boolean" },
      "has_weapons_access": { "type": "boolean" },
      "population": {
        "type": "string",
        "enum": ["adult", "child", "teen", "senior", "veteran"]
      }
    }
  }
}
```

### 8. `track_referral`
Update referral tracking status.

```json
{
  "name": "track_referral",
  "description": "Update the status of a referral in the tracking log.",
  "inputSchema": {
    "type": "object",
    "required": ["referral_id", "status"],
    "properties": {
      "referral_id": { "type": "string" },
      "client_id": { "type": "string" },
      "status": {
        "type": "string",
        "enum": ["pending", "connected", "waitlisted", "declined", "unable", "completed"]
      },
      "follow_up_date": { "type": "string", "format": "date" },
      "barrier_identified": { "type": "string" },
      "notes": { "type": "string" }
    }
  }
}
```

---

## Workstream Mapping

| Workstream | Tools | Description |
|-----------|-------|-------------|
| Intake & Triage | `sdoh_screen`, `triage_crisis` | Initial assessment and crisis routing |
| Eligibility | `screen_eligibility` | Benefits screening across programs |
| Service Navigation | `find_services` | Locate services by domain and location |
| Referral Management | `generate_referral`, `track_referral` | Create and track referrals |
| Care Planning | `create_service_plan` | Multi-domain service plans |
| Documentation | `write_case_note` | Case notes, progress notes |
| Crisis Response | `triage_crisis` | Immediate crisis resources |

---

## Security & Compliance Notes

- **No PII in tool parameters:** Use internal client IDs only — never SSN, DOB, or full names
- **ROI required:** Tools that share client data should check `roi_on_file` before generating shareable outputs
- **Audit logging:** All tool invocations should be logged with timestamp, user, and action
- **Encryption:** All data at rest and in transit must be encrypted (AES-256 / TLS 1.2+)
- **Access control:** Role-based access — case managers, supervisors, and administrators have different permissions
- **HIPAA alignment:** If integrated with health systems, follow HIPAA minimum necessary standard
- **42 CFR Part 2:** Substance use treatment records require additional consent and re-disclosure protections
