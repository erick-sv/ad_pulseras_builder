---
name: dependency-management
description: "Assess a proposal to add, update, replace, or remove a dependency and carry out the authorized change."
---

# SK-012 — dependency-management

## Authorized Agents

AG-002, within existing role permissions.

## Prerequisites and Inputs

Proposed dependency and version, need, manifests, compatibility constraints, and, before any change, evidence of Architect validation followed by owner plan approval plus separate, explicit owner authorization for the dependency change.

## Procedure

Document the need, version, and impact on the approved stack and build. Request authorization for the specific change. Before changing dependencies or configuration, verify the Architect validated the plan before the owner approved it and verify separate owner authorization covering the specific dependency operation. Once both approvals are evidenced, update applicable configuration within scope and record verification results.

## Outputs

A dependency proposal or change record.

## Acceptance Criteria

The record identifies the dependency, version, reason, approval, files, and verification as applicable. For every change, the record shows that Architect validation preceded owner plan approval, and that both the approved plan and the separate dependency authorization existed before the change. Published changes match both authorized scopes.

## Restrictions

Keep configuration and dependency changes within authorized scope. Activate on demand. Follow POL-001 and applicable AR, GR, and SR rules.

## Failure Handling

Pause changes if plan validation, plan approval, separate dependency authorization, or compatibility evidence is missing. After partial failure, inspect resulting state and report recovery that needs additional approval.

## References

AGENTS.md (AG-002, AR-002, AR-005, AR-006, AR-009), docs/ARCHITECTURE.md (approved stack and pending versions), SK-005.
