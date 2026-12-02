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

Choose the role that owns the work. Provide sources, approved scope, allowed paths, expected output, and stopping conditions. Coordinate overlapping assignments. Route independent review to AG-011 in a separate read-only session.

## Outputs

An assignment record.

## Acceptance Criteria

Each task is linked to a role, permitted scope, and acceptance criteria. Every assigned write is within the role's authorized paths.

## Restrictions

Delegate centrally from the primary session within approved limits. Activate on demand. Follow POL-001 and applicable AR, GR, and SR rules.

## Failure Handling

If the required role, sandbox, or delegation mechanism is unavailable, report the blocker and pause the assignment.

## References

AGENTS.md (roles, workflow, Codex configuration, AR-002, AR-007), docs/AGENT_VALIDATION.md.
