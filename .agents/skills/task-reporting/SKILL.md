---
name: task-reporting
description: "Report task outcomes at completion, handoff, or when progress is blocked."
---

# SK-006 — task-reporting

## Authorized Agents

AG-001 through AG-011, within existing role permissions.

## Prerequisites and Inputs

Task scope, changed files, commands or checks, observed results, and outstanding decisions.

## Procedure

Summarize the outcome and list changed files and applicable references. Record passed, failed, and skipped checks, errors, risks, and pending work. Link results to the verified commit or revision when known. Distinguish direct observations from evidence reported by another person or session.

## Outputs

A task or pull request report with evidence, current status, and next action.

## Acceptance Criteria

Every reported pass is backed by observed or attributed evidence. The verified revision is recorded when known, and unavailable evidence is disclosed.

## Restrictions

Keep secrets out of reports. AG-011 delivers its report in a read-only session. Only the owner or an explicitly authorized operator may transcribe it to the pull request with attribution, without presenting it as a formal GitHub approval. Follow POL-001 and applicable AR, GR, and SR rules. Activate on demand within existing permissions.

## Failure Handling

If evidence is unavailable, mark the result unverified and state what is missing.

## References

AGENTS.md (AR-007 through AR-010 and reporting workflow), docs/AGENT_VALIDATION.md, docs/SKILLS.md.
