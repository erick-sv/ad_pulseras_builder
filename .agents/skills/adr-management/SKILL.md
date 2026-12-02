---
name: adr-management
description: "Propose, record, or supersede an architecture decision."
---

# SK-013 — adr-management

## Authorized Agents

AG-002, within existing role permissions.

## Prerequisites and Inputs

Decision context, affected requirements and modules, existing ADRs, considered options, and owner decisions.

## Procedure

Check existing ADRs for overlap. Draft the decision with rationale, alternatives, consequences, and affected areas. Submit for owner approval. Once authorized, record it in docs/ARCHITECTURE.md and link any superseded ADR.

## Outputs

An architecture decision record.

## Acceptance Criteria

The ADR has a unique identifier, status, rationale, consequences, and traceability to requirements and approvals. Superseded decisions remain traceable.

## Restrictions

Keep unresolved decisions in proposal status and edits within authorized scope. Activate on demand. Follow POL-001 and applicable AR, GR, and SR rules.

## Failure Handling

Flag conflicting ADRs or unclear approval and pause dependent work.

## References

docs/ARCHITECTURE.md (ADR-001 through ADR-005), AGENTS.md (AG-002, AR-004, AR-009, AR-012), SK-004.
