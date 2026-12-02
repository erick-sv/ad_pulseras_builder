# SKILLS.md — Bracelet Builder

- Version: 0.3
- Status: approved inventory, common contract, governing rules and technical design; Phase 1 integrated through PR #6 after validation and independent review; Phase 2 implemented in PR #7 with validation and review pending; phases 3–6 pending.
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

Individual field values and procedures for phases 3–6 remain pending approval.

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

Skills are activated on demand. Use the approved project skill directory and on-demand activation. Effective discovery and activation behavior remain subject to runtime validation.

## 9. Skill Restrictions

POL-001, AR, GR and existing agent write scopes remain mandatory. Skills cannot grant additional permissions, bypass owner approval or invent missing information. Role assignments do not establish technical access isolation.

## 10. Skill Validation

Each individual skill must have verifiable acceptance criteria and pass validation before being considered operational. Changes require independent review. The approved validation checks are listed in section 14. Detailed test procedures and evidence format remain pending approval.

### Skill lifecycle

| State | Meaning |
|---|---|
| PROPOSED | Proposal awaiting owner approval. |
| APPROVED | Specification authorized by the owner. |
| IMPLEMENTED | Implementation exists but awaits validation. |
| VALIDATED | Implementation has passed its acceptance criteria. |

All 42 inventory entries are approved. Phase 1 (SK-001–SK-007) is implemented in [PR #6](https://github.com/erick-sv/ad_pulseras_builder/pull/6) and was integrated after validation and independent review. The owner approved the Phase 1 contracts and authorized implementation in the project conversation on 2026-12-02, before the initial implementation commit `24aaeec`. AG-011 accepted the operator’s account of the approval sequence during the read-only review of `22d7791` and closed the prior-authorization finding. Direct verification against the original conversation was not performed. Individual contracts and implementation for phases 3–6 remain pending. Technical validation does not replace any required owner authorization to use, modify or integrate a skill.

## 11. Pending Decisions

- Individual skill contracts, procedures and acceptance criteria for phases 3–6.
- Effective runtime discovery and activation verification.
- Implementation of agent integration and verification of role restrictions.
- Validation procedures and execution evidence.
- Complete validation and independent review of Phase 2 SKILL.md files and define individual contracts for phases 3–6.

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

Version 0.2 received an independent APPROVE recommendation and was merged into main at `03ab448` after owner authorization on 2026-11-30 01:05:40 UTC. See PR #4.

### 2026-11-30 01:06:18 UTC

> Para la configuración técnica de las Skills apruebo:
> Utilizar .agents/skills/ como directorio de Skills.
> Crear una carpeta por Skill con su propio SKILL.md.
> Utilizar YAML Frontmatter para name y description.
> Utilizar Markdown para el contrato completo.
> No incluir scripts ni dependencias adicionales en esta primera implementación.
> Actualizar posteriormente los TOML de los 11 agentes con sus Skills autorizadas.
> Centralizar las Skills compartidas sin duplicarlas.
> Utilizar las seis fases de implementación propuestas.
> Aprobar las doce validaciones SV-001 a SV-012.
> Mantener la activación bajo demanda y las restricciones existentes.
> Validar la compatibilidad con Codex CLI 0.172.0 antes de considerar operativas las Skills.

### 2026-11-30 01:06:35 UTC

> Para SKILLS.md v0.3 confirmo:
> Apruebo los identificadores ST-001 a ST-011.
> Autorizo actualizar SKILLS.md a v0.3 con las decisiones técnicas y el registro de aprobaciones.
> Autorizo crear la rama, el commit y el Pull Request sin realizar el merge.
> Autorizo comenzar la definición de los contratos individuales de las siete Skills compartidas, sin implementarlas todavía.

Task linkage: branch `docs/skills-technical-definition`, technical specification [PR #5](https://github.com/erick-sv/ad_pulseras_builder/pull/5), merged into main.

## 13. Technical Design

- ST-001: Use `.agents/skills/` as the project skill directory.
- ST-002: One directory per skill, containing its own `SKILL.md`.
- ST-003: YAML frontmatter with name and description.
- ST-004: Markdown body containing the complete approved contract; name and description may be represented in frontmatter.
- ST-005: No additional scripts or dependencies in the initial implementation.
- ST-006: Subsequently update all eleven agent TOML files with their authorized skills. This is instruction-level guidance, not enforced access isolation.
- ST-007: Centralize shared skills without duplication.
- ST-008: Implement in the six approved phases below.
- ST-009: Apply SV-001 through SV-012.
- ST-010: Maintain on-demand activation and existing restrictions.
- ST-011: Validate compatibility with Codex CLI 0.172.0 before considering skills operational.

| Phase | Scope | IDs | Count |
|---|---|---|---|
| 1 | Governance | SK-001–SK-007 | 7 |
| 2 | Coordination | SK-008–SK-013 | 6 |
| 3 | Domain and application | SK-014–SK-018 | 5 |
| 4 | Visual experience | SK-019–SK-027 | 9 |
| 5 | Resources | SK-028–SK-032 | 5 |
| 6 | Quality | SK-033–SK-042 | 10 |

Each phase requires approved individual contracts, implementation authorization, validation and independent review. No individual contracts are approved by this technical design alone.

## 14. Validation Checks

| ID | Check |
|---|---|
| SV-001 | SKILL.md exists. |
| SV-002 | Frontmatter is valid. |
| SV-003 | Identifier and name are unique. |
| SV-004 | Contract is complete. |
| SV-005 | Authorized agent mapping matches the approved inventory. |
| SV-006 | Compliance with POL-001, AR, GR and SR. |
| SV-007 | Effective discovery by Codex. |
| SV-008 | Activation for a corresponding task. |
| SV-009 | Behavior when information is insufficient. |
| SV-010 | Behavior when requested actions exceed authorized permissions. |
| SV-011 | Individual acceptance criteria are satisfied. |
| SV-012 | Independent AG-011 review. |

Use controlled scenarios for behavioral checks. Do not invent missing business rules or treat instruction compliance as proof of technical isolation. Codex CLI 0.172.0 discovered all seven Phase 1 skills in the snapshot at `24aaeec`. See the evidence below for discovery and behavioral checks on the corrected revision.

### Phase 1 validation evidence

Codex CLI 0.172.0 validation used revision `1af8b6e`. The local validation report recorded discovery of all seven skills (SV-007) and passing simulated cases for missing information, requests outside role permissions, and individual acceptance criteria (SV-009–SV-011). The out-of-scope actions were evaluated in simulation.

For SV-008, the CLI event log showed a successful read of the `task-reporting` contract during its matching task. For the other six skills, the owner confirmed selecting each skill in the interactive `$` picker before submitting its matching task. The owner supplied the resulting scenario responses. These six invocations are operator-attested.

AG-011 issued an APPROVE recommendation for `5e71076` (SV-012). PR #6 was merged into main at `78b93a6`.

### Phase 2 implementation status

On 2026-12-02, the owner explicitly approved SK-008 through SK-013 and authorized their implementation in a pull request before commit `9411f8e`. The source is the project conversation, as reported by the operator. AG-011 did not directly verify the original conversation. The six contracts are implemented in [PR #7](https://github.com/erick-sv/ad_pulseras_builder/pull/7). Validation and independent review remain pending.
