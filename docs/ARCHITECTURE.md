# Runtime architecture

## State ownership

| Layer | Owns |
|---|---|
| [Ink](../src/story/) | Prose, choice flow, narrative flags and calls to the bridge's story functions. Scenes declare outcome notes and resource changes. |
| [Engine](../src/engine/) | Pure rules for rolls, odds, Edge, cycle settlement, eligibility and scheduling. It accepts injected randomness. |
| [Data](../src/data/) | Rules, crew and ships, encounter and keystone catalogs, and season roles. Development and tests validate the JSON. Catalog IDs link to Ink knots and may be referenced by saves. |
| [Bridge](../src/bridge/) | `RunController` owns run progression and the saved board and RNG state. `GameSession` coordinates Ink and the engine, owns the event history, and publishes a Zustand `GameView`. Failed player actions roll back before the view is published. |
| [UI](../src/ui/) | React renders the published view and sends commands via `session.act()`. The UI owns browser storage, presentation and input behavior. |

## Run progression

A fresh slice starts with the free Written Clause tutorial, then K1. The Board offers encounters and due keystones. Prepare validates ship and crew assignments before committing a scene. Ink runs the scene and returns control via `scene_end`. The bridge handles consumption of cycle actions, upkeep and the next board.

When a cycle first needs roster offers, it draws once. Later refreshes filter the cached draw in its original order without changing it or advancing RNG. The current catalog is slice-only. Its four-segment Pursuit clock uses `hardenFinale`: a full clock hardens the cycle-four finale while K2 and K3 keep their deadlines. The engine also supports full-mode scheduling when a full catalog is configured.

## Browser persistence

- `GameSession.save()` writes v4 with Ink state, resources, ledger, events, background and run state. The run includes the saved RNG state, board, assignments and crew trust, keystone and encounter history, and arrears.
- The bridge validates saves, replaces cached entries with current catalog data and normalizes supported v3 saves to v4. New saves carry a content stamp checked on restore. A changed compiled story or relevant catalog can invalidate a save. The saved clock length identifies the run mode.
- A staged but unrolled choice saves the snapshot from before the choice when one exists. A roll awaiting an Edge decision saves its event and ID. Restore reconstructs that result from the stored dice without consuming another draw.
- Full and slice saves use separate storage keys. The title checks v4 then v3 for each available mode without modifying storage. Continue mounts the session and autosaves in v4. The browser can play without storage when it is unavailable.

## Verification

Run `npm run check` for format, content lint, typecheck, tests and the production build. The tests cover save recovery, canon guarding, story outcomes and run scheduling. Run `npm run e2e` for browser-facing changes; see the [mobile playtest card](playtest/MOBILE.md) for checks on real devices.
