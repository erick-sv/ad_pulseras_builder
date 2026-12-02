---
name: security-validation
description: "Check changes for exposed secrets, unauthorized writes, and unsupported claims about security controls."
---

# SK-007 — security-validation

## Authorized Agents

AG-001 through AG-011, within existing role permissions.

## Prerequisites and Inputs

The task scope, role permissions, affected files or diff, and available evidence about relevant controls.

## Procedure

Compare changed paths with the role's authorized scope. Inspect the relevant diff and generated outputs for accidental credential exposure. Check permission and sandbox claims against evidence from the actual session.

## Outputs

A report of reviewed scope, evidence, findings, and unverified controls.

## Acceptance Criteria

Each finding identifies the affected path or control and the type of issue. Credential values are absent from reports and pull requests. Claims about controls have evidence or are marked unverified.

## Restrictions

Stay within authorized access. Keep credential values out of diagnostics, reports, and pull requests. Follow POL-001 and applicable AR, GR, and SR rules. Activate on demand within existing permissions.

## Failure Handling

If exposure or an unauthorized change is suspected, pause the affected operation and notify the owner through the approved reporting path. Report the affected path and finding type without copying the credential value.

## References

AGENTS.md (AR-002, AR-008, AR-010 and Codex configuration), docs/AGENT_VALIDATION.md, docs/SKILLS.md.
