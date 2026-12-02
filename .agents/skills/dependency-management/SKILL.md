---
name: dependency-management
description: "Assess a proposal to add, update, replace, or remove a dependency and carry out the authorized change."
---

# SK-012 — dependency-management

## Authorized Agents

AG-002, within existing role permissions.

## Prerequisites and Inputs

Proposed dependency and version, need, manifests, compatibility constraints, and explicit owner authorization before the change.

## Procedure

Document the need, version, and impact on the approved stack and build. Request authorization for the specific change. After authorization, update applicable configuration within scope and record verification results.

## Outputs

A dependency proposal or change record.

## Acceptance Criteria

The record identifies the dependency, version, reason, approval, files, and verification as applicable. Published changes match the authorization.

## Restrictions

Keep configuration and dependency changes within authorized scope. Activate on demand. Follow POL-001 and applicable AR, GR, and SR rules.

## Failure Handling

Pause changes if authorization or compatibility evidence is missing. After partial failure, inspect resulting state and report recovery that needs additional approval.

## References

AGENTS.md (AG-002, AR-002, AR-005, AR-006, AR-009), docs/ARCHITECTURE.md (approved stack and pending versions), SK-005.
