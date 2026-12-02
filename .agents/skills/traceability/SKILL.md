---
name: traceability
description: "Link requirements, decisions, changes, and verification when planning, implementing, or reviewing work."
---

# SK-004 — traceability

## Authorized Agents

AG-001 through AG-011, within existing role permissions.

## Prerequisites and Inputs

A task and the available source IDs, document revisions, changed paths, and verification evidence.

## Procedure

Record the requirement or decision behind each material change. Link the relevant files or diff and the check that verifies the outcome. Tie results to the verified commit or revision when known. Distinguish observed evidence from evidence reported by another person or session. Record the scope and source of approvals.

## Outputs

A traceability record for the task or pull request.

## Acceptance Criteria

A reviewer can follow each material change from its approved source to its verification evidence, including the revision and origin when available. Gaps are explicit.

## Restrictions

Use recorded identifiers and evidence. Keep approval scope and attribution intact. Follow POL-001 and applicable AR, GR, and SR rules. Activate on demand within existing permissions.

## Failure Handling

Flag ambiguous or missing sources and refer unresolved scope decisions to the owner.

## References

docs/REQUIREMENTS.md (POL-001), AGENTS.md (AR-009, AR-010, GR-010), docs/AGENT_VALIDATION.md, docs/SKILLS.md.
