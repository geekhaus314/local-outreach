# Task operating policies

These project-local policies are consumed by Slag's task-policy evaluator. They are deliberately kept in this repository rather than in the public Slag package.

## Why the settings are separate

Ambiguity tolerance and creativity are not risk settings. A task can be highly creative while factual claims remain evidence-bound; a deterministic task can still require creative problem-solving when unexpected conditions appear.

The evaluator separately checks evidence, verification, autonomy, task impact, and human approval.

## Local Outreach task map

| Task | Policy | Intended behavior |
| --- | --- | --- |
| `lead_discovery` | Exploratory | Search broadly, retain alternatives, label incomplete directory data as uncertain. |
| `website_audit` | Precision | Only report measured website findings; require evidence and independent verification. |
| `lead_qualification` | Guided | Use explicit qualification criteria; don't treat a score as a fact. |
| `outreach_draft` | Exploratory + evidence | Be creative in tone and angle, but every factual claim must be supported. |
| `outreach_send` | Precision + approved execution | Sending is blocked until the configured execution policy and explicit human approval are both present. |
| `preview_generation` | Guided | Allow visual exploration while keeping business facts and approved content constrained. |
| `production_change` | Precision + approved execution | Prepare, verify, and require approval before production changes. |
| `database_migration` | Precision + multi-source evidence | Require independent verification and approval for critical data changes. |

## Non-negotiable boundaries

- Discovery results are candidates, not confirmed leads.
- An absent directory field does not prove the business lacks that capability or channel.
- AI-generated audit findings are not facts until tied to observable evidence.
- Drafting a message does not authorize sending it.
- A high opportunity score is a prioritization aid, not a revenue forecast.
- Production changes, external communications, financial commitments, destructive actions, credential changes, and permission changes require explicit approval.
- If the system cannot determine the task type or impact safely, it must stop and request clarification rather than silently choosing a permissive policy.

## Rollout status

The project config and schema define the intended policy map. Runtime enforcement in the admin portal is a separate integration step that depends on consuming a released Slag package; do not describe these config entries as active enforcement until that integration is implemented and tested.
