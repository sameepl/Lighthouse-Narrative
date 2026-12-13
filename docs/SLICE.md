# M1 slice: the 20-minute playtest

The slice is playable on [GitHub Pages](https://sameepl.github.io/Lighthouse-Narrative/). It has the Written Clause tutorial, final prose for K1, K2, K3 and K5, six roster stubs, upkeep and an ending ledger. The playtest goal is still three first-time players finishing unaided in **18 to 24 minutes** on a phone. Use the [playtest kit](playtest/KIT.md) to collect evidence.

## What a player experiences

| Cycle | Hub | Action 1 | Action 2 |
|---|---|---|---|
| 1 | brief, board, meters learned by use | the tutorial scene `written_clause` (a social standoff) | **K1 The Passenger** |
| 2 | upkeep, first Pursuit tick, new board | one roster encounter | **K2 The Silent Hab** or **K3 The Dark Lane** (the lead and ship decide) |
| 3 | Pursuit pressure shows | the other of K2 and K3 | one roster encounter |
| 4 | the clock is nearly full | **K5 The Asking** (forced, whatever the clock says), then the ending | none: the run ends |

**Seven scenes on the planned route:** the tutorial, four keystones (K1, K2, K3, K5) and up to two roster encounters if the player spends the available actions. The board draws from six roster encounters: courier, distress call, scout, trade run, salvage and standoff.

## Time budget (using `game-design.md` section 2 rates)

| Part | Minutes |
|---|---|
| Title and onboarding | 0.5 |
| Four hubs (about 45 seconds each, the first with teaching) | 3.5 |
| Tutorial scene | 1.5 |
| Four keystones at 2.5 minutes, plus 1 for K2's action beat | 11 |
| Two roster encounters at 1.75 | 3.5 |
| Ending and ledger | 1 |
| **Total** | **about 21** |

Keystone read length is therefore capped near 350 words each, not 450. Reading budget: about 3,300 words per run. First-time phone readers are slower than 250 words per minute, so the grey-box timing run decides whether to trim further.

## The action scene: ship versus ship

Every run has at least one, guaranteed by making it part of a keystone. **K2 The Silent Hab** gets a first beat on the lane: an unmarked cutter has come to strip the failing hab, and the player's ship meets it before it can dock. Then the rescue choice follows (people, records or split the crew), shaped by how the beat went. Keystones are forced at their deadline, so the beat cannot be skipped.

- **Beat 1, the intercept.** Three approaches, each with three written outcomes: *Run the cutter down* (Pilot, Astrogation), *Open fire to drive it off* (Gunnery, Tactics), *Jam its sensors and talk it off* (Electronics, Diplomat). The ship's part shows in the Odds panel. Clean means the cutter breaks off and the player arrives with time in hand. Cost means it breaks off but the ship or the hab pays. Fail means the cutter docks first and the rescue starts under pressure. Failure still moves the story on.
- **Beat 2, the rescue.** Ferry the residents, recover the records, or split the crew. Keep the people off screen and adult, and leave the number of dead unstated.
- Only an **unnamed, unmarked cutter** appears (the planner approved it unnamed). No Hunter craft and nothing from the sealed canon.
- Cost: about 350 more authored words and about one extra minute, already in the time budget above.
- Art: `skirmish` and `hab` in `art/ART_PLAN.md`.
- **Implemented:** `armed` and `fast` can improve matching K2 checks. Odds shows the applied ship modifier and Prepare warns when no armed ship is assigned. The branch walk covers both beats.

## Rules for the slice

- **The clock (decided 2026-10-28, Option A).** K5 is due in cycle 4, after both middles. K2 and K3 are due by cycle 3. With `hardenFinale`, a full clock raises both finale targets from 8 to 9 and preserves both choices and the schedule.
- **K4 is out.** The slice `season.json` lists only K1, K2, K3 and K5, so K4 can never be forced.
- **The price of knowing** is a **+2 Pursuit tick only when a channel is opened**, per `canon/owner-decisions.md` section 7. Asking Ariadne a question does not tick the clock. (`game-design.md` is corrected to match.)
- **K5's reaffirm cost** is expressed through the filing outcome, ledger and ending. The finale rolls can change Credits without adding Pursuit.

## Content for the slice

| Item | Count | Notes |
|---|---|---|
| Keystones | 4 | K1, K2, K3, K5. Final prose is playable. Remaining canon questions are tracked in #103; HELD facts stay unresolved |
| Roster encounters | 6 authored, up to 2 on the planned route | Six playable stubs, one location each. #164 tracks revisions. `written_clause` is the separate tutorial |
| Endings | 2, each with its own backdrop, plus the foreclosure ending | Decided 2026-10-28; three stances are deferred to M2. Foreclosure reuses `end_closed` with a tint (about 150 words, #29) |
| Hub, downtime, crew lines, ledger | about 1,700 words | Hub 1,200 plus crew and ship text 500, as in `game-design.md` section 9 |

Authored budget: about 13,500 words for the slice proper (`game-design.md` section 9 adds to 13,600) plus about 350 for the action beat. No complication tables in M1: each archetype is seen once per run, so they only pay off in M2.

## Canon cautions for the keystones

- **K1.** The writ stops the booked passage. A successful handoff leaves the passenger in the writ clerk's custody and pays the ship to settle the booking. The unmarked hull's motives and the passenger's fate stay unresolved.
- **K2.** "The Six" stays as bare identifiers (a manifest of six, one matching no one). Do not state that they are children. Nothing implies harm to children.
- **K3.** The folder opens on screen with a blank segment designation and Merrow's initials. The separate note has a roster title and no signed name.
- **K5.** The player keeps Marcus's request under seal or withdraws it. The recovered folder is a separate record. Ariadne decides what to do about her earlier image.
- Keep a **flag register** against the cap of 25 (arrears, trust per crew, pieces, stance, leads).

## Delivery and remaining work

- The Board, Prepare, tutorial, timing export, upkeep, ending ledger and CI smoke test are in play. See the [runtime architecture](ARCHITECTURE.md) for scheduler and save behavior.
- Track remaining work under [M1 epic #105](https://github.com/sameepl/Lighthouse-Narrative/issues/105). Roster revisions (#164) and planner questions (#103) are still open. Run the [first-player test kit](playtest/KIT.md) with the current build.
- Fresh-run seeding and ordinary-play foreclosure reachability remain open under #183. Ship and economy calibration is tracked by #35.

## Done when

- A first-time player finishes a run in 18 to 24 minutes, on a phone, with no help (three testers, timed).
- Every keystone order the scheduler allows reaches an ending (#26, #27 and the simulation cover this).
- Both K5 endings and the foreclosure ending are reachable and show a ledger summary.
- `npm run check` and the end-to-end smoke test pass in CI, and the Pages deploy serves the run.
- No `[GM-ONLY]` or HELD material in player-visible text (the canon guard and the owner's read).

## Not in the slice

K4, the other roster encounters, complication tables, audio, ship art beyond what Prepare needs, PWA install, three stances, and anything that makes a run longer than 20 minutes. "Several hours of play" is a later structure (many linked runs or one long campaign) and the owner has not chosen it. The save format should stay extensible for it.
