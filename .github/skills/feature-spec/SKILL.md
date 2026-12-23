---
name: feature-spec
description: Create a feature specification for the next incomplete roadmap phase, including user discovery, a feature branch, and plan, requirements, and validation documents.
---

# Feature Spec

Use this skill when asked to prepare a feature spec from the project roadmap.

## Workflow

1. Read `specs/roadmap.md` and identify the earliest non-optional phase that is not complete. Read `specs/mission.md` and `specs/tech-stack.md` for project goals and constraints. Do not assume the next phase if the roadmap is ambiguous; ask the user to choose.
2. Inspect the current Git branch and worktree. Preserve all existing changes. If the worktree has changes that could be affected by the spec workflow, explain the risk and ask before proceeding; never stash, discard, or overwrite user changes.
3. Before creating a branch or writing any spec files, use the available user-input question tool to ask discovery questions in one grouped interaction, organized into these three areas:
   - **Feature goal and scope:** desired outcome, included/excluded work, and intended users or flows.
   - **Decisions and context:** open product/technical choices, constraints, dependencies, and relevant existing behavior.
   - **Validation and merge criteria:** observable acceptance criteria, tests or checks, and any merge conditions.
   
   Include the inferred roadmap phase and its unchecked work as context. Ask focused questions that resolve real ambiguity; let the user answer, defer, or mark a decision open. Do not invent decisions or start writing the spec before receiving their answers.
4. Summarize the agreed feature scope, decisions, and validation criteria. Ask for confirmation if important ambiguity remains. After the user confirms, derive a concise kebab-case feature slug and date (`YYYY-MM-DD`) from the current local date.
5. Create a branch named `feature/YYYY-MM-DD-feature-slug`. Check whether it already exists first; if it does, ask the user how to proceed rather than switching, overwriting, or deleting it.
6. Create `specs/YYYY-MM-DD-feature-slug/` containing exactly these documents:
   - `plan.md`: implementation plan as numbered task groups. Keep groups ordered and concrete, with related work grouped together.
   - `requirements.md`: agreed scope, decisions, constraints, context, and explicitly deferred or out-of-scope work.
   - `validation.md`: measurable acceptance criteria, relevant automated/manual checks, and conditions for considering the implementation ready to merge.
7. Keep the documents consistent with one another and grounded in the roadmap, mission, tech stack, and the user's answers. Preserve existing project conventions. Do not implement the feature or change the roadmap unless the user separately asks.
8. Report the selected phase, branch, created paths, and any unresolved decisions. If branch creation or file creation fails, report the failure plainly and do not claim success.

## Output requirements

- Use the spelling `requirements.md`.
- Use the same date and feature slug for the branch and spec directory.
- Make plans and validation specific enough that an implementer can act on them and reviewers can verify completion.
- Do not create the output directory or documents until the user has answered the grouped discovery questions and confirmed the resulting scope.
