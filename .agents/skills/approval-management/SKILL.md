---
name: approval-management
description: "Request approval or verify that a recorded approval covers an action."
---

# SK-010 — approval-management

## Authorized Agents

AG-001, within existing role permissions.

## Prerequisites and Inputs

Proposed action, approving authority, prerequisites, revision when available, and existing decisions.

## Procedure

State the action and scope. Verify prerequisite evidence before requesting approval. Record the owner's decision, source, date, scope, and conditions. Track plan, dependency, and merge authorizations individually.

## Outputs

An approval record for the proposed action.

## Acceptance Criteria

A reviewer can match the decision to the action and identify open conditions.

## Restrictions

Use approvals only for their recorded scope and conditions. Activate on demand. Follow POL-001 and applicable AR, GR, and SR rules.

## Failure Handling

If a decision is ambiguous, covers a different revision or scope, or lacks a prerequisite, ask for clarification and pause affected action.

## References

AGENTS.md (AR-003 through AR-005, AR-009, AR-011, GR-007, GR-008), docs/REQUIREMENTS.md (POL-001), SK-004.
