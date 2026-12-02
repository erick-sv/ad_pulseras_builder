---
name: requirements-validation
description: "Validate a task against approved requirements before planning changes or when scope changes."
---

# SK-001 — requirements-validation

## Authorized Agents

AG-001 through AG-011, within existing role permissions.

## Prerequisites and Inputs

A task request, relevant specifications, and available records of owner decisions.

## Procedure

Identify the expected outcome. Map each requested behavior to an approved requirement or decision. Record ambiguities, conflicts, missing criteria, and which work depends on resolving them.

## Outputs

A scope assessment with source references, affected work, and questions for the owner.

## Acceptance Criteria

Every confirmed behavior has an approved source. Every unresolved question identifies the work it blocks.

## Restrictions

Apply POL-001. Label proposals as pending approval and preserve approved specifications. Follow POL-001 and applicable AR, GR, and SR rules. Activate on demand within existing permissions.

## Failure Handling

If evidence is missing or contradictory, ask the owner for clarification and pause the affected work.

## References

docs/REQUIREMENTS.md (POL-001), docs/DOMAIN_RULES.md, AGENTS.md (AR-001, AR-004, AR-009, AR-012), docs/SKILLS.md.
