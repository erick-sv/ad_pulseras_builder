---
name: spec-driven-development
description: "Turn confirmed requirements into a verifiable plan and guide implementation after the owner approves it."
---

# SK-002 — spec-driven-development

## Authorized Agents

AG-001 through AG-011, within existing role permissions.

## Prerequisites and Inputs

A requested change, confirmed scope, applicable architecture and domain rules, and acceptance criteria. Implementation requires a plan validated by the Architect and subsequently approved by the owner.

## Procedure

Map requirements to changes and verification steps. Name the affected modules and authorized roles. Obtain and record the Architect's validation of the plan before requesting owner approval. Record owner approval of the plan before implementation and dependency authorization separately when required. Recheck scope and approvals when the plan changes.

## Outputs

A plan linking behavior to its sources and verification methods. For implementation, a record of checks and results.

## Acceptance Criteria

Every planned behavior has a source and verification method. Implementation records show that Architect validation preceded owner approval and distinguish plan approval, dependency authorization when applicable, and eventual integration authorization.

## Restrictions

Stay within approved scope and write permissions. Follow the independent review and integration gates. Follow POL-001 and applicable AR, GR, and SR rules. Activate on demand within existing permissions.

## Failure Handling

If a rule, criterion, Architect validation, or approval is missing, record the dependency and pause affected implementation.

## References

docs/REQUIREMENTS.md, docs/ARCHITECTURE.md, docs/DOMAIN_RULES.md, AGENTS.md (AR-002 through AR-007, AR-009, AR-011, AR-012), docs/SKILLS.md.
