# src/story: the writing (ink)

Zone `content` may edit `scenes/` only. `lib/` and `main.ink` are core.

- Read `docs/WRITING.md` first. Copy `scenes/written_clause.ink` for structure.
- One scene per file in `scenes/`. It is included automatically; do not edit `main.ink`.
- Every `roll(...)` has three outcome knots: clean, cost, fail. Failure must move the story on. A suggested retry should read as a future opportunity when the current scene ends.
- Use `npm run lint:content` for `stub_*` scenes. Check all scene prose manually for agency, effect reasons and player-safe canon. Show the cost and scope of hard choices before the roll.
- Read `docs/canon/README.md`: never use `[GM-ONLY]` or HELD material unless it is on the authorised list in `docs/canon/owner-decisions.md` or the issue authorises it; never name or show powers; do not invent facts about Ariadne, the pursuers or Marcus's past (use `[STUB]`).
- Writing Ariadne? Follow `docs/canon/ariadne-voice.md`. Show strangeness as evidence and costs as headaches or exhaustion; keep Miri out of danger scenes.
- Marcus is never written for. Narrate the world and the NPCs. Choices are intent, not dialogue.
- Consequences: `~ note("gain" | "cost" | "watch", "text")` after the text it relates to; `~ add("Strain", 1)`.
- Curly quotes for dialogue, `<i>` for ship names. No `|` or `{ }` in prose.
- Verify with `npm test`: the branch-walk test visits every choice and every roll outcome.
- GM-only terms are blocked by `tests/canon-guard.test.ts` (list in `.github/canon-guard.json`). If it fails on your text, remove the term; do not edit the list.
