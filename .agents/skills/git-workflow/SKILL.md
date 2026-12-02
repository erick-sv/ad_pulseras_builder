---
name: git-workflow
description: "Apply the approved Git workflow when preparing a task branch, commit, pull request, or integration."
---

# SK-003 — git-workflow

## Authorized Agents

AG-001 through AG-011, within existing role permissions.

## Prerequisites and Inputs

An approved task, its base revision, the intended change, and authorization for the operation.

## Procedure

AG-011 verifies the base, diff, validation, and authorization evidence in read-only mode and reports findings. The remaining steps apply to roles authorized to perform each operation. Verify the base and working state. Use a task branch with an approved prefix and Conventional Commits. Check the diff against scope and link the pull request to the task. Record applicable lint, type checking, build, and test results. Track plan approval and any dependency authorization separately. Verify independent review and record explicit owner authorization for integration before merging.

## Outputs

Applicable branch, commit, and pull request references with validation and authorization status.

## Acceptance Criteria

The diff matches the authorized task. Changes pass through a pull request. Integration evidence includes required validation, independent review, and separate owner authorization.

## Restrictions

AG-011 must not create or update branches, commits, or pull requests, or integrate changes. Preserve existing user changes. Direct changes to main are prohibited. Force pushes and branch deletion require authorization. Follow POL-001 and applicable AR, GR, and SR rules. Activate on demand within existing permissions.

## Failure Handling

If the branch diverges, validation fails, or a gate is missing, report the evidence and pause the affected operation.

## References

AGENTS.md (GR-001 through GR-010, AR-005, AR-007, AR-011), docs/SKILLS.md.
