# Working with multiple agents

How people and coding agents (Codex, Claude Code, others; frontier and local models) share this repository.
Decision record: [`decisions/0003-multi-agent-workflow.md`](decisions/0003-multi-agent-workflow.md).

## Principles

1. **Contracts first, then fan out.** Types, schemas and the ink function contract are frozen; a core PR changes them, then everything else builds against them.
2. **Small tasks, explicit files.** One issue is one PR, under about 300 changed lines, with the files listed.
3. **Everything through PRs and CI.** The same checks apply to every agent, whatever it costs.
4. **Spend model cost where mistakes are expensive.** Strong models for contracts and tricky logic; cheap or local models for content and mechanical work, fenced by tests and zones.

## Zones

A PR declares one zone with a label (`zone:core`, `zone:feature`, `zone:content`, `zone:docs`) or a branch prefix (`core/`, `feature/`, `content/`, `docs/`). CI (`zones` job, `scripts/zone-check.mjs`, rules in `.github/zones.json`) fails if a PR touches files outside its zone.

| Zone | May change | Must not change |
|---|---|---|
| **core** | anything | (owner review expected on `CODEOWNERS` paths) |
| **feature** | `src/ui/**`, new files in `src/engine/**`, `tests/**`, scenes, encounter and crew/ship data, task docs | `src/engine/types.ts`, `src/engine/rules.ts`, `src/bridge/**`, `src/story/lib/**`, `src/data` schemas and `rules.json`, build and CI files |
| **content** | `src/story/scenes/**`, `src/data/encounters/**`, `src/data/keystones/**`, `src/data/season.json`, `src/data/crew.json`, `src/data/ships.json`, `src/ui/assets/**` | all code, contracts, and ink `lib/` and `main.ink` |
| **docs** | `docs/**` (not `docs/decisions/**`), `README.md` | code |

When a core PR adds a contract file, it also adds it to the `deny` lists in `.github/zones.json`.

## Tiers and routing

| Tier | Typical model | Use for | Safety net |
|---|---|---|---|
| **A** | strongest available (frontier OpenAI or Claude) | contracts, engine and bridge design, tricky logic, anything touching state ownership | owner review on every PR |
| **B** | mid-tier | well-specified features, UI screens, tests, simulation | zones, tests, a review pass by tier A or the owner |
| **C** | cheap or local open-weight | ink scenes, JSON data, mechanical edits, docs | zones, branch-walk test, content checklist |

| Task type | Zone | Tier |
|---|---|---|
| New types, schemas, ink functions, bridge changes | core | A |
| Engine modules against existing contracts (selector, scheduler) | core or feature | B (A if novel) |
| New screens and components | feature | B |
| Scenes, encounters, complication tables, crew and ship data | content | C |
| Simulation and QA tests | feature | B or C |
| Docs, status updates | docs | C |

Escalation rule: if a tier C agent needs a contract or core file, it stops and comments on the issue; the task is re-scoped as a `zone:core` task for tier A.

### Codex, OpenAI models and local models

- Codex reads `AGENTS.md` (root and nested; the closest file to the files you edit wins). That is why the instructions live there and why `src/*/AGENTS.md` are short.
- Point Codex at the model for the tier. For local or open-weight models, use Codex's model-provider configuration; check the current Codex documentation for the exact settings, because they change.
- Local models usually have smaller context and weaker tool use. Help them: list the exact files, name one file to copy, keep tasks to 1 to 3 files, paste the acceptance criteria into the prompt, and let `npm run check` be the judge.
- Tell any agent to stop and report after three failed attempts at the same error, with the exact output.
- No agent needs network access at runtime. Dependencies come from `npm ci`.

## Model routing (adopted 2026-11-04, amended 2026-11-25)

Decided by the owner after the stub trial and the bake-off pilot (`proposals/model-routing.md`, sections 9 to 11). Route by the cost of a mistake and by where the player looks hardest.

| Work | Model | Notes |
|---|---|---|
| Code, data, tools, tests, scene assembly | **Sol** | Default implementer. Also updates tests when prose replaces `[STUB]` text |
| **Narrative writing**: keystone and ending prose, roster scenes and stubs from briefs, voice files, canon steward | **Opus** | Default writer. Only role that reads `docs/canon-gm/`, and only when an issue names a file. Roster scenes go through the repair loop: `build:prompt`, write, `assemble:scene` in a throwaway root, lint messages back |
| **Fixes and edits**; reviewer of every PR; coordinator work | **Sonnet** | Applies lint repairs and reviewer-listed line edits as minimal diffs. The reviewer Action and the `@claude` assistant run here. Add the repeat limits (openers, noun phrases) to its brief |
| High-risk contract and state reviews; independent read of finished keystones, endings and the whole-text canon audit | **Astra** | Short, focused reviews. The cross-family check on Claude-written prose |
| **Targeted content only**: barks, ledger and board-card lines, short text batches, complication swap-ins, bounded fixtures | **Luna**, **Haiku** | Owner decision 2026-11-04. Trial only: a brief, the same gates and lint, a blind judge from the other family, and a human or Opus read before anything ships. Not for stubs, keystones or any scene a player reads in full. Record rounds and tokens |
| Exploratory variants | Qwen | Not used for accepted content until a repair-loop trial with structured output shows a gate-clean rate |

Narrative pipeline (keystones, endings, and any scene the player reads in full):
1. **Opus drafts** from the brief, the voice files and the player-safe canon.
2. **Automated gates** run via `npm run check`, including content lint, the branch walk and the canon guard. Stub lint applies to `stub_*` scenes. Review final prose for player agency, effect reasons and approved canon even when automation passes.
3. **Independent review** by Astra, or by an Opus pass in a fresh context with a review-only brief. The reviewer lists findings with line references and severity, and tags each one **edit** or **rewrite**.
4. **Edits** (wording, a flagged line, a lint fix) go to Sonnet as minimal diffs. **Rewrites** (voice, structure, weight) go back to Opus with the reviewer's notes.
5. At most two review rounds. A re-review is needed only after a rewrite, not after an edit.
6. The owner rates keystone and ending finalists.

Rules:
1. **Cross-review.** A model family does not review its own output as the only check. Sol or Astra reviews Claude-written code; Astra and the owner check Claude-written prose.
2. **Edit boundary.** Sonnet's edits must not change a fact, a cost, a flag, a roll or a character's stance. Anything that does goes back to Opus. This replaces the earlier "never hand-edit the writer's text", which was written for the Sol repair loop.
3. **Judging.** Astra judges candidates blind, Opus judges only candidates it did not write, and the owner rates the finalists. Report a same-family score as one input and the cross-family gap as a bias check.
4. **Escalate by archetype.** If a model cannot reach the bar on a scene type after three repair rounds, that type moves up a tier. The pipeline stays the same.
5. **Automation first.** The content lint, the gates and the zone check carry the volume. Model review is for voice, canon and whether a scene is worth playing.
6. **Canon access by role.** Writers get briefs and player-safe location files only.
7. **Playtest-driven rewrites.** After each build, the lowest-rated scenes move up a tier.
8. **Availability.** A model that is unavailable (Fable, as of 2026-11-25) is not in the routing. Do not claim it ran or reviewed work.

## Task lifecycle

1. **Issue.** Open an "Agent task" issue (template in `.github/ISSUE_TEMPLATE`). Add the labels `task`, `zone:*`, `tier:*`. The cards in [`tasks/`](tasks/) are ready to paste.
2. **Branch.** `<zone>/<topic>` from the latest `main`. One agent per branch.
3. **Work.** Follow `AGENTS.md`. Run `npm run check` before pushing.
4. **PR.** Fill the PR template, label it `zone:*`, link the issue (`Closes #N`).
5. **CI.** `check` (format, typecheck, tests, build) and `zones` must pass.
6. **Review.** See the ladder below.
7. **Merge.** Squash merge, delete the branch. The Pages deploy runs from `main`.

## Review ladder

| PR | Reviewer |
|---|---|
| core | owner, or a tier A agent plus owner |
| feature | tier A or B agent using the `code-review` skill, or the owner |
| content | CI plus a read-through by the owner for voice and the Marcus rule |
| docs | owner skims |

## Writing a good task

- Goal in one or two sentences, with a link to the design doc section.
- Files you may change (exact paths) and files you must not.
- A file to copy the pattern from.
- Acceptance criteria as a checklist, including the tests to add.
- Commands to verify (`npm run check`).
- Dependencies (which tasks must merge first).

## Prompts to paste into an agent

**Any tier**

```
Read AGENTS.md and the nested AGENTS.md for the folders you will edit. Work on GitHub issue #N (task below).
Branch: <zone>/<topic>. Stay inside the zone. Make the smallest change that meets the acceptance criteria.
Run `npm run check` and fix failures. If you need a file outside your zone, stop and say which and why.
After three failed attempts at the same error, stop and report the exact output. Open a PR, label it zone:<zone>.

<paste the issue>
```

**Content agent (tier C) addition**

```
Copy the structure of src/story/scenes/written_clause.ink. Write all three outcomes for every roll.
Never write speech, thoughts or actions for Marcus. Narrate the world and NPCs. Verify with `npm test`.
```

**Reviewer agent**

```
Review this PR against AGENTS.md and the issue's acceptance criteria. Check: stays in zone, no contract
changes, tests cover new behaviour, the Marcus rule, no invented fields, no reformatting noise.
List problems by severity. Do not rewrite the PR.
```

## Avoiding conflicts

- One file per scene, per encounter, per keystone. Never add to a shared list by editing a shared file.
- Scenes are included automatically; do not edit `main.ink`.
- Rebase on `main` before opening the PR. If a PR conflicts in a core file, the author re-does it on the new `main`; do not hand-merge contracts.
- Contract change protocol: a `zone:core` PR changes the contract and updates dependent code and tests; downstream tasks start after it merges.

## Owner setup checklist (GitHub settings, once)

- [ ] **Settings, Branches, add rule for `main`:** require a pull request; require status checks `check` and `zones`; block force pushes; require branches to be up to date.
- [ ] **Settings, General:** allow squash merging only; automatically delete head branches.
- [ ] **Settings, Pages:** source "GitHub Actions" (already set).
- [ ] **Code owners:** only turn on "Require review from Code Owners" if PRs are opened by an account other than yours. If agents push as you, GitHub will not let you approve your own PR; rely on the required checks and your own merge decision instead.
- [ ] **Codex:** connect it to this repository and confirm it picks up `AGENTS.md`; set the model per tier.
- [ ] Labels exist (`zone:*`, `tier:*`, `task`, `blocked`); the repo already has them.

## Troubleshooting

| Symptom | Fix |
|---|---|
| `zones` fails: "No zone declared" | Add one `zone:*` label to the PR (or rename the branch `<zone>/...`) |
| `zones` fails: files outside the zone | Split the PR, or ask the owner to relabel it `zone:core` if the change is truly core |
| `check` fails on format | `npm run format`, commit only the files you changed |
| Story test fails after a scene edit | Read the failing branch path in the test output; fix the divert or missing outcome |
| An agent edited `package-lock.json` | Revert it unless the task is core and adds a dependency |

## Triggers for the reviewer

The reviewer brief is `REVIEWER_PROMPT.md`; the checklist is `REVIEW_CHECKLIST.md`. Ways to start it, in order of preference:

1. **GitHub Action on each PR (chosen; `.github/workflows/review.yml`).** A workflow on `pull_request` (opened, synchronize, ready for review) runs the reviewer with the prompt and a credential stored as a repository secret. It comments the verdict. Needs a core PR for the workflow file and the owner adding the secret. Do not run it on forks, and give it read access plus permission to comment only.
2. **Scheduled task (fallback).** A cloud scheduled task that runs about hourly, lists open PRs whose latest commit has no verdict comment and a green `check`, and reviews each. Simple, but up to an hour late.
3. **A watching session.** A Claude Code session can subscribe to a PR's activity (comments, reviews, CI results) and respond as events arrive. Good for the author following their own PR, not for a standing reviewer: it ends when the session ends and only one session watches a PR.

The reviewer never merges. The owner merges after the verdict (and an independent Astra or Opus review for core PRs; either suffices).

### Reviewer Action: setup and limits

- Owner setup: run `claude setup-token` locally (Pro or Max plan), save the output as the repository secret `CLAUDE_CODE_OAUTH_TOKEN` (Settings, Secrets and variables, Actions), and install the Claude GitHub app on the repo. Reviews use the plan's usage limits. To use an API key instead, swap the input to `anthropic_api_key` and the secret to `ANTHROPIC_API_KEY`.
- The job waits for `check` and `zones` to pass, skips drafts and fork PRs, and reads its instructions from `main` (the `trusted/` checkout), so a PR cannot rewrite its reviewer.
- Tools are read-only plus `gh pr view/diff` and `gh issue view`; it posts one pull request comment with `gh pr comment` (it needs `Write` only to save the comment body to a temporary file). It cannot push or merge. In agent mode the action does not post the model's final message for you, so the prompt tells the reviewer to post it.
- Strong-model second opinion: every core PR requires an independent Astra or Opus review under `REVIEW_CHECKLIST.md`. Either suffices; both are not required. The Action runs Sonnet and can start an Opus subagent (`Task`). A separate Codex host may provide Astra; the Action can cite that review for the same commit or tree. Record the actual model and reviewed revision, and report missing delegation capability instead of claiming a review. This policy changes no workflow configuration or model availability.
- Residual risk: this workflow runs from the PR's own copy for same-repository PRs, so a PR that edits `.github/workflows/review.yml` could change what runs with the secret. The `zones` check forces such a PR to be `zone:core`, and the owner should read any change to this file before merging.

`claude.yml` (added by the Claude GitHub app installer) lets collaborators ask `@claude` a question in an issue or PR comment. It sets up Node 22 and may run `npm ci`, `npm run check`, `npm run build:prompt`, `npm run assemble:scene`, `npm test`, `node scripts/*` and read-only `git` and `gh`, so it can validate what it writes. It still has `contents: read`: it cannot push to `main` or merge. It runs on the default branch checkout, so it does not execute code from a pull request branch unless it fetches one itself. To test it, comment `@claude run npm run build:prompt on docs/targets/slice/briefs/stub_trade_convoy.json and report whether it passes.` `claude-code-review.yml` from the same installer was removed: it duplicated `review.yml` (two reviews per PR, double usage) and read its instructions from the PR itself rather than from `main`.
