---
name: architecture-validation
description: "Validate a plan or assess changes affecting modules, interfaces, or dependencies."
---

# SK-011 — architecture-validation

## Authorized Agents

AG-002, within existing role permissions.

## Prerequisites and Inputs

Plan or diff, approved requirements and architecture decisions, affected modules, and proposed verification.

## Procedure

Check responsibilities, dependency direction, and interfaces against approved decisions. Verify coverage of affected behavior. Record validation, required corrections, or decisions for owner approval.

## Outputs

A validation record tied to the reviewed plan or revision.

## Acceptance Criteria

Each finding identifies the affected area and governing decision. A validated plan can be submitted for owner approval.

## Restrictions

Keep authorized architecture edits within AG-002's write scope. Activate on demand. Follow POL-001 and applicable AR, GR, and SR rules.

## Failure Handling

If an architecture decision is missing or contradictory, request clarification and withhold validation of affected scope.

## References

docs/ARCHITECTURE.md (ADRs and architectural principles), AGENTS.md (AG-002, AR-003 through AR-005, AR-009), SK-002.
