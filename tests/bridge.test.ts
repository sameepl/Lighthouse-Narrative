import { Compiler } from 'inkjs/full';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { data, type Encounter } from '../src/data';
import { parseSeason, type GameData } from '../src/data/validate';
import { RunController } from '../src/bridge/run';
import { newGameState } from '../src/engine/rules';
import { simulationKeystones, simulationRoles, simulationSeason } from './simulation-fixtures';
import { storyData } from './helpers';
import { GameSession } from '../src/bridge/session';
import type { SessionOptions } from '../src/bridge/session';
import type { SaveData } from '../src/bridge/types';
import { assistedSetup } from '../src/bridge/roll';
import realInk from '../src/story/main.ink';

const ink = new Compiler(`${readFileSync('src/story/lib/world.ink', 'utf8')}
${readFileSync('src/story/lib/roll.ink', 'utf8')}
-> END
=== job ===
A test assignment.
+ [Finish]
    -> scene_end
+ [Risk]
    ~ add("Pursuit", 2)
    -> roll("Diplomat", 8, "", -> done, -> done, -> done)
+ [Hide]
    ~ add("Pursuit", -99)
    Pursuit now {res("Pursuit")}.
    -> scene_end
+ [Expose]
    ~ add("Pursuit", 99)
    Pursuit now {res("Pursuit")}.
    -> scene_end
+ [Trust]
    ~ trust("priya", 3)
    -> roll("Diplomat", 12, "", -> done, -> done, -> done)
+ [Trust again]
    ~ trust("priya", -99)
    ~ trust("priya", 99)
    -> scene_end
+ [Bad resolution]
    -> roll("Diplomat", 12, "", -> broken, -> broken, -> broken)
+ [Bad trust]
    ~ trust("missing", 1)
    -> scene_end
=== broken ===
~ add("Credits", 1)
~ add("invalid", 1)
-> scene_end
=== done ===
A resolved test.
-> scene_end
`)
  .Compile()
  .ToJson()!;
const encounter = (id: string): Encounter => ({
  ...data.encounters.find(entry => entry.id === 'written_clause')!,
  id,
  knot: 'job',
  cost: 10,
  repeat: { kind: 'repeatable', cooldown: 0 },
});
const fixture: GameData = {
  ...storyData,
  encounters: [encounter('a'), { ...encounter('b'), layer: 'commercial' }],
  keystones: [],
};
const hardenedFixture: GameData = {
  ...fixture,
  encounters: fixture.encounters.map(entry => ({ ...entry, cost: 0 })),
  season: { ...simulationSeason, pursuitFull: 'hardenFinale' },
  keystones: simulationKeystones.map(k => ({
    ...k,
    knot: 'job',
    availableWhen: { cycle: k.id === 'opening' ? 1 : k.id === 'finale' ? 4 : k.id === 'middle_why' ? 5 : 2 },
    deadline: k.id === 'opening' ? 1 : k.id === 'finale' ? 4 : k.id === 'middle_why' ? 6 : 3,
  })),
};
const make = (opts: Partial<SessionOptions> = {}) =>
  new GameSession({ data: fixture, inkJson: ink, seed: 17, ...opts });
const view = (s: GameSession) => s.store.getState();
const choose = (s: GameSession, text: string) => s.act(view(s).choices.find(c => c.text === text)!.id);
const expectReady = (s: GameSession, ready: boolean) => {
  expect(view(s).choices.some(c => c.command?.code === 'confirm')).toBe(ready);
  expect(view(s).choices.find(c => c.command?.code === 'cancel')?.command).toEqual({ code: 'cancel', ready });
};
const enter = (s: GameSession, crewIds: string[] = []) => {
  s.pickOffer(view(s).offers[0]!.entry.id);
  s.assign({ shipId: data.ships[0]!.id, crewIds });
  s.confirm();
};
const roundtrip = (s: GameSession, opts: Partial<SessionOptions> = {}) =>
  make({ ...opts, saved: JSON.parse(JSON.stringify(s.save())) as SaveData });

describe('Hub and scene bridge', () => {
  it('does not force onboarding into an old in-progress run with no actions left', () => {
    const tutorial: Encounter = { ...fixture.encounters[0]!, id: 'tutorial', cost: 0, repeat: { kind: 'once' } };
    const configured: GameData = {
      ...hardenedFixture,
      encounters: [...fixture.encounters, tutorial],
      season: { ...simulationSeason, slice: { ...simulationSeason.slice, tutorialId: tutorial.id } },
    };
    let s = make({ slice: true });
    enter(s);
    choose(s, 'Finish');
    enter(s);
    const legacy = s.save();
    delete legacy.contentStamp;
    s = make({ data: configured, saved: legacy });
    choose(s, 'Finish');
    expect(view(s).cycle.actionsLeft).toBe(0);
    expect(view(s).boardStatus).toBe('actions-spent');
    expect(view(s).offers).toEqual([]);
    s.endCycle();
    expect(view(s).cycle.cycle).toBe(2);
    expect(view(s).offers.some(o => o.entry.id === tutorial.id)).toBe(false);
  });
  it('forces tutorial then opening across reloads, with no end-cycle bypass', () => {
    const tutorial: Encounter = { ...fixture.encounters[0]!, cost: 0, repeat: { kind: 'once' } };
    const configured: GameData = {
      ...hardenedFixture,
      encounters: [tutorial],
      season: {
        ...simulationSeason,
        pursuitFull: 'hardenFinale',
        slice: { ...simulationSeason.slice, tutorialId: tutorial.id },
      },
    };
    expect(parseSeason(configured.season, configured.keystones, configured.encounters)).toEqual(configured.season);
    let s = make({ data: configured, slice: true });
    expect(view(s).offers.map(o => o.entry.id)).toEqual([tutorial.id]);
    expect(view(s).cycle.actionsLeft).toBe(2);
    expect(() => s.endCycle()).toThrow('forced');
    s = make({ data: configured, saved: s.save() });
    enter(s);
    s = make({ data: configured, saved: s.save() });
    choose(s, 'Finish');
    expect(view(s).offers.map(o => o.entry.id)).toEqual(['opening']);
    expect(view(s).cycle.actionsLeft).toBe(1);
    expect(() => s.endCycle()).toThrow('forced');
    s = make({ data: configured, saved: s.save() });
    enter(s);
    choose(s, 'Finish');
    expect(view(s).cycle.actionsLeft).toBe(0);
    s.endCycle();
    expect(view(s).cycle.cycle).toBe(2);
    expect(view(s).offers.some(o => o.entry.id === tutorial.id)).toBe(false);
    expect(view(make({ data: configured, slice: false })).offers[0]!.entry.id).toBe('opening');
  });
  it('resumes and restarts the saved mode even when the season default changes', () => {
    const { full: _full, ...sliceOnly } = hardenedFixture.season as typeof simulationSeason;
    const configured = { ...hardenedFixture, season: sliceOnly };
    const s = make({ data: configured });
    const saved = s.save();
    const resumed = make({ data: hardenedFixture, saved });
    expect(resumed.save()).toEqual(saved);
    resumed.restart();
    expect(view(resumed).cycle.pursuit.length).toBe(data.rules.cycle.pursuit.sliceLength);
    expect(() => make({ data: hardenedFixture, saved, slice: false })).toThrow('mode');
    const remapped = { ...configured, season: { ...sliceOnly, slice: { ...sliceOnly.slice, tutorialId: 'a' } } };
    expect(() => make({ data: remapped, saved })).toThrow('Save content has changed');
    const full = make({ data: hardenedFixture }).save();
    expect(make({ data: hardenedFixture, saved: full }).save()).toEqual(full);
    expect(() => make({ data: configured, saved: full })).toThrow('Full mode is not configured');
    const unknown = structuredClone(saved);
    unknown.run.cycle.pursuit.length = 999;
    expect(() => make({ data: hardenedFixture, saved: unknown })).toThrow('clock length');
  });

  it('exposes a read-only full-clock Ink query across changes, both lengths and reload', () => {
    const queryInk = new Compiler(`${readFileSync('src/story/lib/world.ink', 'utf8')}
-> END
=== job ===
Clock {pursuit_full()}.
+ [Fill {pursuit_full()}]
    ~ add("Pursuit", 99)
    Clock {pursuit_full()}.
    -> drain
=== drain ===
+ [Drain]
    ~ add("Pursuit", -99)
    Clock {pursuit_full()}.
    -> scene_end
`)
      .Compile()
      .ToJson()!;
    for (const slice of [false, true]) {
      let s = make({ inkJson: queryInk, slice });
      enter(s);
      expect(view(s).events.some(e => e.type === 'para' && e.html === 'Clock false.')).toBe(true);
      expect(view(s).cycle.pursuit.value).toBe(0);
      expect(view(s).choices.map(c => c.text)).toContain('Fill false');
      choose(s, 'Fill false');
      expect(view(s).events.some(e => e.type === 'para' && e.html === 'Clock true.')).toBe(true);
      expect(view(s).cycle.pursuit.value).toBe(view(s).cycle.pursuit.length);
      s = make({ inkJson: queryInk, saved: s.save() });
      choose(s, 'Drain');
      expect(view(s).cycle.pursuit.value).toBe(0);
      expect(view(s).events.filter(e => e.type === 'para' && e.html === 'Clock false.')).toHaveLength(2);
    }
  });
  it('keeps both middle deadlines and cycle-4 finale in the hardened vertical slice', () => {
    const configured = hardenedFixture,
      slice = true;
    expect(parseSeason(configured.season, configured.keystones)).toEqual(configured.season);
    for (const loud of [false, true]) {
      const depleted = make({ data: configured, slice }).save();
      depleted.res.Credits = 0;
      let s = make({ data: configured, slice, saved: depleted });
      const play = (id: string, choice = loud ? 'Expose' : 'Hide') => {
        s.pickOffer(id);
        s.confirm();
        choose(s, choice);
      };
      play('opening', 'Finish');
      play(view(s).offers.find(o => o.kind === 'encounter')!.entry.id, 'Finish');
      s.endCycle();
      expect(view(s).cycle.cycle).toBe(2);
      play(view(s).offers.find(o => o.kind === 'encounter')!.entry.id);
      expect(view(s).pursuitFull).toBe(loud);
      expect(view(s).offers.some(o => o.entry.id === 'finale')).toBe(false);
      expect(view(s).offers.some(o => o.kind === 'encounter')).toBe(true);
      expect(view(s).choices.some(c => c.id === 'endCycle')).toBe(true);
      const saved = s.save();
      s = make({ data: configured, slice, saved });
      expect(s.save()).toEqual(saved);
      expect(view(s).pursuitFull).toBe(loud);
      play(view(s).offers.find(o => o.kind === 'encounter')!.entry.id);
      expect(view(s).boardStatus).toBe('actions-spent');
      s.endCycle();
      expect(view(s).cycle.cycle).toBe(3);
      expect(view(s).offers.map(o => o.entry.id)).toEqual(['middle_where', 'middle_who']);
      expect(() => s.endCycle()).toThrow('forced keystone');
      play('middle_where');
      play('middle_who');
      s.endCycle();
      expect(view(s).cycle.cycle).toBe(4);
      expect(view(s).pursuitFull).toBe(loud);
      expect(view(s).offers).toMatchObject([{ entry: { id: 'finale' }, forced: true, weak: loud }]);
      play('finale');
      expect(view(s).ended).toBe(true);
      expect(view(s).res.Credits).toBe(0);
      expect(s.save().run.completed).toEqual(['opening', 'middle_where', 'middle_who', 'finale']);
    }
  });

  it.each([false, undefined])(
    'retains the emergency finale with a hardened slice and blocked third middle (slice=%s)',
    slice => {
      const configured: GameData = {
        ...hardenedFixture,
        season: {
          ...simulationSeason,
          pursuitFull: 'hardenFinale',
          full: { ...simulationSeason.full, minCompletedMiddle: 3 },
        },
        keystones: hardenedFixture.keystones.map(k =>
          k.id === simulationSeason.full.conditionalId ? { ...k, requires: { gear: ['missing'] } } : k,
        ),
      };
      expect(parseSeason(configured.season, configured.keystones)).toEqual(configured.season);
      const s = make({ data: configured, slice });
      enter(s);
      choose(s, 'Expose');
      expect(view(s).pursuitFull).toBe(true);
      expect(view(s).cycle.cycle).toBe(1);
      expect(s.save().run.completed).toEqual(['opening']);
      expect(view(s).offers).toMatchObject([{ entry: { id: 'finale' }, forced: true, weak: true }]);
      enter(s);
      choose(s, 'Finish');
      expect(view(s).ended).toBe(true);
    },
  );

  it.each([1, 3])('updates trust and rewards once, rolling back every pending change with Edge %s', edge => {
    const original = make().save();
    expect(original.run.crewTrust).toEqual(Object.fromEntries(fixture.crew.map(c => [c.id, c.trust])));
    original.res.Edge = edge;
    original.run.crewTrust.priya = 2;
    const s = make({ saved: original, rng: () => [1, 1] });
    enter(s, ['priya']);
    const before = s.save();
    choose(s, 'Trust');
    const reward = { code: 'trustReward', crewId: 'priya', name: 'Priya', edgeAdded: edge === 3 ? 0 : 1 };
    expect(view(s).crewTrust.priya).toBe(3);
    expect(view(s).res.Edge).toBe(Math.min(3, edge + 1));
    expect(view(s).ledger.at(-1)).toMatchObject({ t: '', command: reward });
    expect(view(s).events.at(-1)).toMatchObject({ type: 'note', command: reward });
    s.act('odds');
    expect(view(s).odds!.parts.find(p => p.assist)?.n).toBe(2);
    view(s).crewTrust.priya = 0;
    expect(roundtrip(s).save()).toEqual(before);
    s.act('back');
    expect(s.save()).toEqual(before);
    choose(s, 'Trust');
    s.act('try');
    expect(view(s).choices.some(c => c.id === 'accept')).toBe(true);
    const rolled = roundtrip(s);
    expect(rolled.save()).toEqual(s.save());
    expect(view(rolled)).toEqual(view(s));
    rolled.act('accept');
    s.act('accept');
    expect(rolled.save()).toEqual(s.save());
    const committed = s.save();
    expect(committed.run.crewTrust.priya).toBe(3);
    expect(committed.run.cycle.edgeEarnedCrewIds).toContain('priya');
    expect(roundtrip(s).save()).toEqual(committed);
    enter(s);
    choose(s, 'Trust again');
    expect(view(s).res.Edge).toBe(Math.min(3, edge + 1));
    expect(view(s).ledger.filter(n => n.command?.code === 'trustReward')).toHaveLength(1);
    expect(fixture.crew.find(c => c.id === 'priya')!.trust).toBe(0);
  });

  it('rejects unknown crew from ink and lists valid IDs', () => {
    const s = make();
    enter(s);
    expect(() => choose(s, 'Bad trust')).toThrow(`Known: ${fixture.crew.map(c => c.id).join(', ')}`);
    expect(view(s).crewTrust).toEqual(Object.fromEntries(fixture.crew.map(c => [c.id, c.trust])));
  });

  it('rejects incomplete or invalid trust maps and discards old version caches and snapshots', () => {
    const s = make();
    enter(s);
    const valid = s.save();
    const trust = valid.run.crewTrust;
    for (const bad of [
      undefined,
      null,
      [],
      {},
      { ...trust, unknown: 0 },
      Object.fromEntries(Object.entries(trust).filter(([id]) => id !== 'priya')),
      ...[-1, 4, 0.5, NaN, Infinity, '1'].map(priya => ({ ...trust, priya })),
      ...['__proto__', 'constructor', 'toString'].map(id => ({ ...trust, [id]: 0 })),
    ]) {
      expect(() => make({ saved: { ...valid, run: { ...valid.run, crewTrust: bad } } as SaveData })).toThrow(
        'Invalid version 4 save',
      );
    }
    choose(s, 'Trust');
    for (const v of [1, 2]) {
      expect(() => make({ saved: { ...s.save(), v } as unknown as SaveData })).toThrow(`Invalid version ${v} save`);
    }
  });

  it('saves structured upkeep, detaches its metadata, and retains plain ink notes', () => {
    const s = make();
    s.endCycle();
    const before = s.save();
    expect(before.ledger).toMatchObject([
      {
        kind: 'cost',
        t: '',
        command: { code: 'upkeepSettlement', settlement: { upkeepDue: 4000, upkeepPaid: 4000, upkeepShortfall: 0 } },
      },
    ]);
    expect(before.events.at(-1)).toMatchObject(before.ledger[0]!);
    Object.assign(view(s).ledger[0]!.command!, { amount: 999 });
    const event = view(s).events.at(-1)!;
    if (event.type === 'note') Object.assign(event.command!, { amount: 998 });
    expect(s.save()).toEqual(before);
    expect(roundtrip(s).save()).toEqual(before);
    const legacy = structuredClone(before);
    legacy.ledger = [{ kind: 'cost', t: 'Cycle upkeep paid: Cr4000.' }];
    legacy.events = [{ id: 1, type: 'note', ...legacy.ledger[0]! }];
    expect(make({ saved: legacy }).save()).toEqual(legacy);
  });

  it('publishes detached assist metadata with unchanged odds and restores Back', () => {
    const s = make();
    enter(s, ['priya']);
    const before = s.save();
    choose(s, 'Risk');
    expect(view(s).choices.map(c => c.command?.code)).toEqual(['try', 'odds', 'back']);
    expect(view(s).choices.every(c => c.text === '' && c.sub === undefined)).toBe(true);
    s.act('odds');
    const odds = view(s).odds!;
    expect(odds).toMatchObject({ target: 8, mod: 4, success: 92, clean: 72 });
    const part = odds.parts.find(p => p.assist)!;
    expect(part).toMatchObject({ n: 1, assist: { crewId: 'priya', name: 'Priya' } });
    part.assist!.name = 'Changed';
    part.n = 999;
    s.act('odds');
    expect(view(s).odds!.parts.find(p => p.assist)).toMatchObject({ n: 1, assist: { name: 'Priya' } });
    expect(s.save()).toEqual(before);
    s.act('back');
    expect(s.save()).toEqual(before);
  });

  it('keeps a fixed encounter draw and RNG state through scene completion', () => {
    const s = make();
    const before = s.save();
    enter(s);
    choose(s, 'Finish');
    expect(s.save().run.encounterBoard).toEqual(before.run.encounterBoard);
    expect(s.save().run.rngState).toBe(before.run.rngState);
    const originalIds = before.run.offers.map(offer => offer.entry.id);
    expect(view(s).offers.every(offer => originalIds.includes(offer.entry.id))).toBe(true);
    expect(view(s).offers.some(offer => offer.entry.id === before.run.offers[0]!.entry.id)).toBe(false);
  });
  it('starts at Hub and existing command choices can prepare, cancel, and commit exactly once', () => {
    const s = make(),
      before = s.save();
    s.act(view(s).choices[0]!.id);
    expect(view(s).phase).toBe('prepare');
    expectReady(s, true);
    s.act('ship:errant_pawn');
    s.act('crew:priya');
    s.act('cancel');
    expect(s.save()).toEqual(before);
    s.act(view(s).choices[0]!.id);
    s.act('ship:errant_pawn');
    s.act('confirm');
    expect(view(s).phase).toBe('scene');
    expect(view(s).cycle.actionsLeft).toBe(1);
    expect(view(s).res.Credits).toBe(51990);
    expect(s.save().run.played).toHaveLength(1);
    expect(() => s.confirm()).toThrow(/prepare/);
    choose(s, 'Finish');
    expect(view(s).phase).toBe('hub');
    expect(s.save().run.played).toHaveLength(1);
  });

  it('only offers assignable crew in Prepare and rejects protected assignments without changing state', () => {
    const s = make();
    s.pickOffer(view(s).offers[0]!.entry.id);
    const before = s.save();
    expect(
      view(s)
        .choices.filter(c => c.command?.code === 'crew')
        .map(c => c.id),
    ).toEqual(['crew:priya', 'crew:tally', 'crew:lysa', 'crew:eli', 'crew:ariadne']);
    for (const id of ['renata', 'halvorsen', 'wren', 'cass', 'miri']) {
      expect(() => s.assign({ shipId: null, crewIds: [id] })).toThrow(`Crew unavailable: ${id}`);
      expect(() => s.act(`crew:${id}`)).toThrow(/unavailable/);
      expect(s.save()).toEqual(before);
    }
    expect(Object.keys(before.run.crewTrust)).toEqual(data.crew.map(c => c.id));
    s.cancelPrepare();
    enter(s, ['ariadne']);
    choose(s, 'Finish');
    s.pickOffer(view(s).offers[0]!.entry.id);
    expect(view(s).choices.some(c => c.id === 'crew:ariadne')).toBe(false);
    expect(() => s.assign({ shipId: null, crewIds: ['ariadne'] })).toThrow(/unavailable/);
  });

  it.each(['renata', 'halvorsen', 'wren', 'cass', 'miri'])(
    'filters %s from encounter and keystone eligibility even with unvalidated data',
    id => {
      const gameData = {
        ...fixture,
        encounters: [{ ...encounter('blocked'), requires: { crew: [id] } }],
        keystones: simulationKeystones.map(k => (k.id === 'opening' ? { ...k, requires: { crew: [id] } } : k)),
      };
      const s = make({ data: gameData, keystoneRoles: simulationRoles });
      expect(view(s).offers).toEqual([]);
      const allowed = make({
        data: { ...gameData, crew: gameData.crew.map(c => (c.id === id ? { ...c, assignable: true } : c)) },
        keystoneRoles: simulationRoles,
      });
      expect(view(allowed).offers.map(o => o.entry.id)).toEqual(['opening', 'blocked']);
    },
  );

  it.each(['cass', 'miri', 'priya'])(
    'rechecks forged and restored assignments for unavailable %s before confirmation',
    id => {
      const controller = new RunController(fixture, {}),
        game = newGameState(data.rules);
      controller.refresh(game, {});
      controller.pick(controller.state.offers[0]!.entry.id);
      controller.state.assignments = { shipId: null, crewIds: [id] };
      if (id === 'priya') controller.state.busyCrewIds = [id];
      const before = structuredClone({ run: controller.state, game });
      expect(() => controller.confirm(game)).toThrow(`Crew unavailable: ${id}`);
      expect({ run: controller.state, game }).toEqual(before);
      const s = make();
      s.pickOffer(view(s).offers[0]!.entry.id);
      const saved = s.save();
      saved.run.assignments = controller.state.assignments;
      saved.run.busyCrewIds = controller.state.busyCrewIds;
      const restored = make({ saved });
      expectReady(restored, false);
      expect(() => restored.confirm()).toThrow(`Crew unavailable: ${id}`);
      expect(restored.save()).toEqual(saved);
    },
  );

  it('confirms The Written Clause through commands without assigning a ship', () => {
    const s = new GameSession({
      inkJson: realInk,
      data: storyData,
    });
    const before = s.save();
    s.act('offer:written_clause');
    expect(view(s).assignments).toEqual({ shipId: null, crewIds: [] });
    expectReady(s, true);
    s.act('cancel');
    expect(s.save()).toEqual(before);
    s.act('offer:written_clause');
    s.act('confirm');
    expect(view(s).phase).toBe('scene');
    expect(view(s).assignments.shipId).toBeNull();
    expect(view(s).cycle.actionsLeft).toBe(before.run.cycle.actionsLeft - 1);
    expect(view(s).res.Credits).toBe(before.res.Credits);
  });

  it('plays deterministic multiple cycles, enforces busy crew, and clears them at upkeep', () => {
    const s = make();
    enter(s, ['priya']);
    choose(s, 'Finish');
    expect(view(s).busyCrewIds).toEqual(['priya']);
    s.pickOffer(view(s).offers[0]!.entry.id);
    expect(() => s.assign({ shipId: 'errant_pawn', crewIds: ['priya'] })).toThrow(/unavailable/);
    s.assign({ shipId: 'errant_pawn', crewIds: ['tally'] });
    s.confirm();
    choose(s, 'Finish');
    expect(view(s).boardStatus).toBe('actions-spent');
    const saved = roundtrip(s);
    s.endCycle();
    saved.endCycle();
    expect(saved.save()).toEqual(s.save());
    expect(view(s).cycle).toMatchObject({ cycle: 2, actionsLeft: 2, pursuit: { value: 1 } });
    expect(view(s).busyCrewIds).toEqual([]);
    expect(view(s).res.Credits).toBe(47980);
    enter(s);
    choose(s, 'Finish');
    enter(s);
    choose(s, 'Finish');
    s.endCycle();
    expect(view(s).cycle.cycle).toBe(3);
  });

  it('roundtrips Hub, Prepare and committed mid-scene without a redraw or double charge', () => {
    const s = make();
    expect(roundtrip(s).save()).toEqual(s.save());
    s.pickOffer(view(s).offers[0]!.entry.id);
    s.assign({ shipId: 'errant_pawn', crewIds: ['priya'] });
    const prepared = roundtrip(s);
    expect(prepared.save()).toEqual(s.save());
    prepared.confirm();
    const loaded = roundtrip(prepared);
    expect(loaded.save()).toEqual(prepared.save());
    choose(loaded, 'Finish');
    expect(view(loaded).res.Credits).toBe(51990);
    expect(view(loaded).cycle.actionsLeft).toBe(1);
  });

  it('roll snapshots restore inline Pursuit, feed and full run state, including default dice seed', () => {
    const s = make();
    enter(s, ['priya']);
    const before = s.save();
    choose(s, 'Risk');
    expect(view(s).cycle.pursuit.value).toBe(2);
    expect(s.save()).toEqual(before);
    s.act('back');
    expect(s.save()).toEqual(before);
    choose(s, 'Risk');
    const loaded = roundtrip(s);
    expect(loaded.save()).toEqual(before);
    choose(loaded, 'Risk');
    s.act('try');
    loaded.act('try');
    expect(view(s)).toEqual(view(loaded));
    if (view(s).choices.some(c => c.id === 'accept')) {
      s.act('accept');
      loaded.act('accept');
    }
    expect(s.save()).toEqual(loaded.save());
  });

  it('direct ink Pursuit is one clamped clock, not a fifth resource', () => {
    const s = make();
    enter(s);
    choose(s, 'Hide');
    expect(view(s).cycle.pursuit.value).toBe(0);
    enter(s);
    choose(s, 'Expose');
    expect(view(s).cycle.pursuit.value).toBe(6);
    expect(view(s).boardStatus).toBe('actions-spent');
    s.endCycle();
    expect(view(s).boardStatus).toBe('pursuit-full');
    expect(() => s.endCycle()).toThrow(/Pursuit/);
    expect(view(s).choices.some(c => c.id === 'restart')).toBe(true);
    expect(view(s).res).not.toHaveProperty('Pursuit');
    expect(view(s).events.some(e => e.type === 'para' && e.html.includes('Pursuit now 6'))).toBe(true);
    expect(view(s).cycle).toMatchObject({ cycle: 2, actionsLeft: 2, pursuit: { value: 6 } });
    expect(view(s).boardStatus).toBe('pursuit-full');
    s.act('restart');
    expect(view(s).cycle).toMatchObject({ cycle: 1, actionsLeft: 2, pursuit: { value: 0 } });
  });

  it.each(['edge', 'accept'])('restores a direct pending roll and applies %s without rolling twice', action => {
    const direct = new Compiler(`${readFileSync('src/story/lib/world.ink', 'utf8')}
${readFileSync('src/story/lib/roll.ink', 'utf8')}
-> END
=== job ===
-> roll("Diplomat", 20, "", -> done, -> done, -> done)
=== done ===
-> scene_end
`)
      .Compile()
      .ToJson()!;
    const options = { inkJson: direct };
    const s = make(options);
    enter(s);
    expect(view(s).choices.map(c => c.id)).toEqual(['try', 'odds']);
    const empty = roundtrip(s, options);
    expect(view(empty)).toEqual(view(s));
    const seed = s.save().run.rngState;
    s.act('try');
    const pending = s.save();
    expect(pending.run.rngState).not.toBe(seed);
    const loaded = roundtrip(s, options);
    expect(loaded.save()).toEqual(pending);
    expect(view(loaded)).toEqual(view(s));
    expect(view(loaded).events.filter(e => e.type === 'roll')).toHaveLength(1);
    const corrupt = { ...pending, pendingRollId: pending.pendingRollId! + 1 };
    expect(() => make({ ...options, saved: corrupt })).toThrow('Invalid pending roll');
    s.act(action);
    loaded.act(action);
    expect(loaded.save()).toEqual(s.save());
    expect(view(loaded)).toEqual(view(s));
    expect(view(loaded).phase).toBe('hub');
  });

  it('filters a mid-cycle board in its original order without consuming another board draw', () => {
    const encounters = [
      encounter('a'),
      ...['b', 'c', 'd'].map(id => ({ ...encounter(id), layer: 'commercial' as const })),
    ];
    const s = make({ data: { ...fixture, encounters } });
    const order = view(s).offers.map(o => o.entry.id);
    expect(order).toHaveLength(4);
    enter(s);
    choose(s, 'Risk');
    s.act('try');
    const seedAfterRoll = s.save().run.rngState;
    if (view(s).choices.some(c => c.id === 'accept')) s.act('accept');
    expect(view(s).offers.map(o => o.entry.id)).toEqual(order.slice(1));
    expect(s.save().run.rngState).toBe(seedAfterRoll);
  });

  it.each(['pick', 'try', 'edge', 'accept'] as const)(
    'rolls back a failed %s before it changes the save or view',
    action => {
      let rolls = 0;
      const timing: string[] = [];
      const s = make({
        rng: () => {
          rolls++;
          if (rolls === 2) throw new Error('dice unavailable');
          return action === 'try' ? [6, 6] : [1, 1];
        },
        onTiming: event => timing.push(event.type),
      });
      enter(s);
      const risk = action === 'edge' ? 'Risk' : 'Bad resolution';
      if (action !== 'pick') {
        choose(s, risk);
        s.act('odds');
        if (action !== 'try') s.act('try');
      }
      const before = s.save();
      const beforeView = structuredClone(view(s));
      const count = timing.length;
      expect(() => (action === 'pick' ? choose(s, 'Bad trust') : s.act(action))).toThrow();
      expect(s.save()).toEqual(before);
      expect(view(s)).toEqual(beforeView);
      expect(timing).toHaveLength(count);
      // A failed Edge reroll must leave the exact pending result playable without a second spend.
      if (action === 'edge') {
        s.act('accept');
        expect(view(s).phase).toBe('hub');
        expect(view(s).res.Edge).toBe(beforeView.res.Edge);
      }
    },
  );

  it('rejects illegal actions without modifying the session', () => {
    const s = make(),
      before = s.save();
    for (const action of [0, 'try', 'edge', 'accept', 'back', 'odds'])
      expect(() => s.act(action)).toThrow(/unavailable/);
    expect(s.save()).toEqual(before);
    enter(s);
    const scene = s.save();
    expect(() => s.endCycle()).toThrow(/hub/);
    expect(() => s.act('edge')).toThrow(/unavailable/);
    expect(s.save()).toEqual(scene);
  });

  it('rejects v1 through direct construction and exposes honest single-encounter exhaustion', () => {
    expect(
      () => new GameSession({ inkJson: realInk, data: storyData, saved: { v: 1 } as unknown as SaveData }),
    ).toThrow('Invalid version 1 save');
    const s = new GameSession({ inkJson: realInk, data: storyData });
    expect(view(s).phase).toBe('hub');
    expect(view(s).schedulerStatus).toBe('unconfigured');
    enter(s);
    choose(s, 'Decline for now');
    choose(s, 'Continue');
    expect(view(s).boardStatus).toBe('no-eligible-offers');
    expect(view(s).offers).toEqual([]);
  });

  it('consumes initial trust rewards once and keeps published snapshots detached', () => {
    const trusted = { ...fixture, crew: fixture.crew.map(c => ({ ...c, trust: 3 })) };
    const s = make({ data: trusted });
    expect(s.save().run.cycle.edgeEarnedCrewIds).toHaveLength(trusted.crew.length);
    const before = s.save();
    view(s).cycle.pursuit.value = 99;
    view(s).offers.length = 0;
    expect(s.save()).toEqual(before);
    const loaded = roundtrip(s, { data: trusted });
    loaded.endCycle();
    expect(loaded.save().run.cycle.edgeEarnedCrewIds).toEqual(before.run.cycle.edgeEarnedCrewIds);
  });

  it('only uses the best matching assigned assist, including trust improvement', () => {
    const members = fixture.crew.map(c => ({ ...c, assist: { skill: 'Diplomat', n: 1 }, trust: 3 }));
    const setup = assistedSetup(
      { ...fixture, crew: members },
      { skills: ['Diplomat'], bonuses: [], target: 8 },
      () => false,
      members.map(c => c.id),
      Object.fromEntries(members.map(c => [c.id, c.trust])),
    );
    expect(setup.mod).toBe(5);
    expect(setup.parts.filter(p => p.assist)).toEqual([
      { label: members[0]!.name, n: 2, assist: { crewId: members[0]!.id, name: members[0]!.name } },
    ]);
    expect(
      assistedSetup(fixture, { skills: ['Diplomat'], bonuses: [], target: 8 }, () => false, ['cass'], { cass: 0 }).mod,
    ).toBe(3);
  });
});

// All metadata and knots below are test fixtures, not canonical campaign content.
describe('bridge scheduling and assignment boundaries', () => {
  it('schedules explicit keystone roles, preserves forced priority and ends only after finale completion', () => {
    const keys = ['opening', 'middle', 'finale'].map(id => ({
      id,
      knot: 'job',
      title: `Test ${id} title`,
      elevates: 'courier' as const,
      availableWhen: { cycle: 1 },
      deadline: 9,
      piece: id === 'middle' ? ('removed' as const) : ('none' as const),
      requires: {},
    }));
    const opts = {
      data: { ...fixture, keystones: keys },
      keystoneRoles: { firstId: 'opening', middleIds: ['middle'], finaleId: 'finale', minCompletedMiddle: 1 },
    };
    const s = make(opts);
    expect(view(s).choices.find(c => c.id === 'offer:opening')?.command).toMatchObject({
      code: 'offer',
      offerKind: 'keystone',
      title: 'Test opening title',
    });
    expect(
      view(s).choices.find(c => c.command?.code === 'offer' && c.command.offerKind === 'encounter')?.command,
    ).toMatchObject({
      code: 'offer',
      title: 'The Written Clause',
    });
    s.pickOffer('opening');
    s.assign({ shipId: 'errant_pawn', crewIds: [] });
    s.confirm();
    choose(s, 'Finish');
    const saved = s.save();
    saved.run.cycle.pursuit.value = saved.run.cycle.pursuit.length;
    const full = make({ ...opts, saved });
    // Restore preserves the saved board; a cycle refresh after completion handles the clock change.
    const direct = make(opts);
    direct.pickOffer('opening');
    direct.assign({ shipId: 'errant_pawn', crewIds: [] });
    direct.confirm();
    choose(direct, 'Expose');
    expect(view(direct).offers.map(o => o.entry.id)).toEqual(['finale']);
    expect(() => direct.endCycle()).toThrow(/forced/);
    direct.pickOffer('finale');
    direct.assign({ shipId: 'errant_pawn', crewIds: [] });
    direct.confirm();
    choose(direct, 'Finish');
    expect(view(direct).ended).toBe(true);
    expect(view(direct).choices).toEqual([]);
    expect(full.save().run.rngState).toBe(saved.run.rngState);
  });

  it('enforces required assignments and affordability without spending on failed confirmation', () => {
    const job = { ...encounter('a'), requires: { shipTag: 'quiet', crew: ['priya'] } };
    const s = make({ data: { ...fixture, encounters: [job] } });
    const hub = s.save();
    s.pickOffer('a');
    s.assign({ shipId: null, crewIds: ['priya'] });
    for (const shipId of [null, 'ardent_venture']) {
      s.assign({ shipId, crewIds: ['priya'] });
      expectReady(s, false);
      const before = s.save();
      expect(() => s.confirm()).toThrow('Assign a suitable ship');
      expect(s.save()).toEqual(before);
    }
    s.act('cancel');
    expect(s.save()).toEqual(hub);
    s.act('offer:a');
    s.assign({ shipId: 'errant_pawn', crewIds: [] });
    expectReady(s, false);
    const missingCrew = s.save();
    expect(() => s.confirm()).toThrow(/required crew/);
    expect(s.save()).toEqual(missingCrew);
    expect(() => s.assign({ shipId: 'errant_pawn', crewIds: ['priya', 'priya'] })).toThrow(/Duplicate/);
    s.act('crew:priya');
    expectReady(s, true);
    s.act('confirm');
    expect(view(s).phase).toBe('scene');
    expect(view(s).cycle.actionsLeft).toBe(hub.run.cycle.actionsLeft - 1);
    expect(view(s).res.Credits).toBe(hub.res.Credits! - job.cost);
    const expensive = make({ data: { ...fixture, encounters: [{ ...encounter('expensive'), cost: 999999 }] } });
    expensive.pickOffer('expensive');
    expectReady(expensive, false);
    const before = expensive.save();
    expect(() => expensive.confirm()).toThrow(/Credits/);
    expect(expensive.save()).toEqual(before);
  });

  it('still requires crew for a shipless offer and pays catalog upkeep after completing it', () => {
    const job = { ...encounter('a'), requires: { crew: ['priya'] } };
    const s = make({ data: { ...fixture, encounters: [job] } });
    s.act('offer:a');
    expectReady(s, false);
    const before = s.save();
    expect(() => s.confirm()).toThrow(/required crew/);
    expect(s.save()).toEqual(before);
    s.act('crew:priya');
    expectReady(s, true);
    s.act('confirm');
    expect(view(s).assignments.shipId).toBeNull();
    choose(s, 'Finish');
    s.act('endCycle');
    expect(view(s).res.Credits).toBe(
      before.res.Credits! - job.cost - data.ships.reduce((n, ship) => n + ship.upkeep, 0),
    );
    expect(view(s).cycle).toMatchObject({ cycle: 2, actionsLeft: 2 });
  });

  it('rolls back failed scene entry without charging or reserving the offer', () => {
    const s = make({ data: { ...fixture, encounters: [{ ...encounter('broken'), knot: 'does_not_exist' }] } });
    s.pickOffer('broken');
    s.assign({ shipId: 'errant_pawn', crewIds: [] });
    const before = s.save();
    expect(() => s.confirm()).toThrow();
    expect(s.save()).toEqual(before);
  });
});
