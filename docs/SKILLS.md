# SKILLS.md — Bracelet Builder

- Version: 0.2
- Status: approved inventory, contract and governing rules; individual skill contracts and technical implementation pending.
- References: docs/REQUIREMENTS.md, docs/DOMAIN_RULES.md, docs/ARCHITECTURE.md, docs/DESIGN_SYSTEM.md, AGENTS.md, docs/AGENT_VALIDATION.md.

## 1. Purpose

Define reusable procedures for the approved specialized agents.

## 2. Scope

42 approved skills: 7 shared and 35 specialized. This document defines their inventory and common contract, not executable skill definitions.

## 3. Governing Policies

- SR-001: A skill must not expand an agent's permissions.
- SR-002: Every skill must comply with POL-001, AR and GR.
- SR-003: Operational instructions must be written in English.
- SR-004: Skills are used on demand.
- SR-005: Each skill must have a unique identifier.
- SR-006: Each skill must define verifiable acceptance criteria.
- SR-007: A skill must not replace human approval.
- SR-008: Skills must use approved specifications.
- SR-009: Changes to skills require independent review.
- SR-010: A skill is not operational until it passes validation.

## 4. Skill Contract

| Field | Meaning |
|---|---|
| ID | Unique identifier |
| Name | Skill name |
| Description | Purpose and activation condition |
| Authorized Agents | Roles authorized to use the skill |
| Prerequisites | Required preconditions |
| Inputs | Required information |
| Procedure | Steps to execute |
| Outputs | Expected results |
| Acceptance Criteria | Verifiable acceptance criteria |
| Restrictions | Prohibited actions |
| Failure Handling | Behavior on failure |
| References | Governing documentation |

Individual field values and procedures remain pending approval.

## 5. Shared Skills

| ID | Name | Authorized agents | Group |
|---|---|---|---|
| SK-001 | `requirements-validation` | AG-001–AG-011 | Shared |
| SK-002 | `spec-driven-development` | AG-001–AG-011 | Shared |
| SK-003 | `git-workflow` | AG-001–AG-011 | Shared |
| SK-004 | `traceability` | AG-001–AG-011 | Shared |
| SK-005 | `error-handling` | AG-001–AG-011 | Shared |
| SK-006 | `task-reporting` | AG-001–AG-011 | Shared |
| SK-007 | `security-validation` | AG-001–AG-011 | Shared |

## 6. Specialized Skills

| ID | Name | Authorized agents | Group |
|---|---|---|---|
| SK-008 | `task-planning` | AG-001 | Orchestrator |
| SK-009 | `agent-delegation` | AG-001 | Orchestrator |
| SK-010 | `approval-management` | AG-001 | Orchestrator |
| SK-011 | `architecture-validation` | AG-002 | Architect |
| SK-012 | `dependency-management` | AG-002 | Architect |
| SK-013 | `adr-management` | AG-002 | Architect |
| SK-014 | `business-rule-validation` | AG-003 | Domain |
| SK-015 | `bracelet-sizing` | AG-003 | Domain |
| SK-016 | `pattern-generation` | AG-003 | Domain |
| SK-017 | `zustand-state-management` | AG-004 | Application |
| SK-018 | `use-case-implementation` | AG-004 | Application |
| SK-019 | `bracelet-geometry` | AG-005 | 3D Engine |
| SK-020 | `threejs-rendering` | AG-005 | 3D Engine |
| SK-021 | `material-rendering` | AG-005 | 3D Engine |
| SK-022 | `3d-performance` | AG-005 | 3D Engine |
| SK-023 | `react-components` | AG-006 | Frontend |
| SK-024 | `responsive-design` | AG-006 | Frontend |
| SK-025 | `accessibility` | AG-006 | Frontend |
| SK-026 | `design-system-compliance` | AG-006 | Frontend |
| SK-027 | `drag-and-drop` | AG-006 | Frontend |
| SK-028 | `catalog-management` | AG-007 | Catalog |
| SK-029 | `material-validation` | AG-007 | Catalog |
| SK-030 | `texture-management` | AG-008 | Assets |
| SK-031 | `3d-model-management` | AG-008 | Assets |
| SK-032 | `asset-optimization` | AG-008 | Assets |
| SK-033 | `unit-testing` | AG-009 | QA |
| SK-034 | `integration-testing` | AG-009 | QA |
| SK-035 | `e2e-testing` | AG-009 | QA |
| SK-036 | `regression-testing` | AG-009 | QA |
| SK-037 | `documentation-management` | AG-010 | Documentation |
| SK-038 | `documentation-consistency` | AG-010 | Documentation |
| SK-039 | `independent-code-review` | AG-011 | Code Review |
| SK-040 | `architecture-review` | AG-011 | Code Review |
| SK-041 | `security-review` | AG-011 | Code Review |
| SK-042 | `test-coverage-review` | AG-011 | Code Review |

## 7. Agent-Skill Mapping

All eleven agents may use the seven shared skills within their existing authorized scope. Specialized skills are assigned as follows:

| Agent | Specialized skill IDs | Count |
|---|---|---|
| AG-001 — Orchestrator | SK-008–SK-010 | 3 |
| AG-002 — Architect | SK-011–SK-013 | 3 |
| AG-003 — Domain | SK-014–SK-016 | 3 |
| AG-004 — Application | SK-017–SK-018 | 2 |
| AG-005 — 3D Engine | SK-019–SK-022 | 4 |
| AG-006 — Frontend | SK-023–SK-027 | 5 |
| AG-007 — Catalog | SK-028–SK-029 | 2 |
| AG-008 — Assets | SK-030–SK-032 | 3 |
| AG-009 — QA | SK-033–SK-036 | 4 |
| AG-010 — Documentation | SK-037–SK-038 | 2 |
| AG-011 — Code Review | SK-039–SK-042 | 4 |

## 8. Skill Activation

Skills are activated on demand. The technical activation and discovery mechanism is pending approval.

## 9. Skill Restrictions

POL-001, AR, GR and existing agent write scopes remain mandatory. Skills cannot grant additional permissions, bypass owner approval or invent missing information. Role assignments do not establish technical access isolation.

## 10. Skill Validation

Each individual skill must have verifiable acceptance criteria and pass validation before being considered operational. Changes require independent review. The validation procedure and evidence format remain pending approval.

### Skill lifecycle

| State | Meaning |
|---|---|
| PROPOSED | Proposal awaiting owner approval. |
| APPROVED | Specification authorized by the owner. |
| IMPLEMENTED | Implementation exists but awaits validation. |
| VALIDATED | Implementation has passed its acceptance criteria. |

All 42 inventory entries are approved; individual contracts remain pending approval. No individual skill is implemented or validated. Technical validation does not replace any required owner authorization to use, modify or integrate a skill.

## 11. Pending Decisions

- Individual skill contracts, procedures and acceptance criteria.
- Technical directory structure, discovery and activation mechanism.
- Agent integration and technical enforcement of role assignments.
- Validation procedures and execution evidence.
- Individual SKILL.md files have not been created or validated.

## 12. Owner Approval Record

Source: owner confirmations in the ChatGPT project conversation, transcribed by the authorized operator on 2026-11-30 (UTC). Related task and change: [PR #4](https://github.com/erick-sv/ad_pulseras_builder/pull/4). These records are not formal GitHub review approvals.

### 2026-11-30 00:59:05 UTC

> Para SKILLS.md apruebo:
> Las 7 Skills compartidas
> Las 35 Skills especializadas y su distribución por agente
> El contrato estandarizado de cada Skill
> Instrucciones de las Skills en inglés
> Identificadores únicos para todas las Skills
> Cumplimiento obligatorio de POL-001, AR y GR
> Activación de Skills bajo demanda
> Prohibición de ampliar los permisos de un agente mediante Skills
> Definir primero docs/SKILLS.md antes de implementar las Skills individuales

### 2026-11-30 00:59:24 UTC

> Para la creación de SKILLS.md confirmo:
> Apruebo la asignación de identificadores SK-001 a SK-042.
> Apruebo la estructura documental propuesta.
> Apruebo las reglas SR-001 a SR-010.
> Autorizo crear la rama, el archivo SKILLS.md, el commit y el Pull Request sin realizar el merge.

### 2026-11-30 01:02:44 UTC

> Autorizo las siguientes correcciones del PR #4:
> Agregar el registro de aprobaciones del propietario.
> Aprobar los cuatro estados del ciclo de vida de las Skills.
> Establecer que la validación técnica no sustituye la autorización humana.
> Registrar el resultado de AG-011 en el PR #4.
> Actualizar SKILLS.md a v0.2 y crear el commit sin realizar el merge.

Independent review of v0.2 and owner authorization to merge remain pending.
