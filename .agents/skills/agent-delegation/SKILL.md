---
name: agent-delegation
description: "Assign an authorized task to a specialized role."
---

# SK-009 — agent-delegation

## Authorized Agents

AG-001, within existing role permissions.

## Prerequisites and Inputs

Task scope, approvals, role permissions, expected outputs, verification criteria, and available delegation capabilities.

## Procedure

Choose the role that owns the work. Provide sources, approved scope, allowed paths, expected output, and stopping conditions. Before assigning work, check the number of active subagents and defer the assignment if three are already active. Record the assigning session and active count after assignment. Coordinate overlapping assignments. Route independent review to AG-011 in a separate read-only session.

## Outputs

An assignment record.

## Acceptance Criteria

Each task is linked to a role, permitted scope, and acceptance criteria. Every assigned write is within the role's authorized paths. The assignment record confirms direct delegation from the primary session, no more than three concurrent subagents, and no subdelegation.

## Restrictions

Only the primary session may delegate, directly, with at most three concurrent subagents. Subagents must not delegate further. Treat this as an operational instruction and do not claim technical enforcement without evidence. Activate on demand. Follow POL-001 and applicable AR, GR, and SR rules.

## Failure Handling

If the required role, sandbox, or delegation mechanism is unavailable, report the blocker and pause the assignment.

## References

AGENTS.md (roles, workflow, Codex configuration, AR-002, AR-007), docs/AGENT_VALIDATION.md.
