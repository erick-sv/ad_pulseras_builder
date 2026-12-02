---
name: error-handling
description: "Respond to failed operations, unexpected results, and blocked checks during an authorized task."
---

# SK-005 — error-handling

## Authorized Agents

AG-001 through AG-011, within existing role permissions.

## Prerequisites and Inputs

The attempted operation, expected and observed results, affected scope, and available diagnostics.

## Procedure

Record the failure and check for partial changes before retrying. Identify recovery steps within the role's permissions. Verify state after recovery and route unresolved issues to the responsible role.

## Outputs

A report of the failure, affected state, recovery attempts, verification, and remaining blockers.

## Acceptance Criteria

Every claimed recovery has a recorded verification result. The report identifies any remaining partial state or blocker.

## Restrictions

Protect secrets in diagnostics and preserve existing work. Follow POL-001 and applicable AR, GR, and SR rules. Activate on demand within existing permissions.

## Failure Handling

If recovery could overwrite work, needs new authorization, or depends on an unresolved business rule, pause the affected operation and report the decision needed.

## References

docs/REQUIREMENTS.md (POL-001), AGENTS.md (AR-002, AR-008, AR-010, AR-012, GR-009), docs/SKILLS.md.
