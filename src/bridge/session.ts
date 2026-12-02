// Glue between the ink story (writing), the rules engine (numbers) and the UI.
//
// Ownership: ink owns narrative flags and what happens next; the engine owns resources and dice.
// The story calls res/add/note/trust (see story/lib/world.ink) and pauses at roll() (story/lib/roll.ink),
// where this session runs the interactive roll and then tells the story which outcome happened.
import { changeTrust } from '../engine/cycle';
import { assistedSetup } from './roll';
import { createSeededRng } from '../engine/rng';
import { RunController, type RunOptions } from './run';
import { migrateSave, saveContentStamp } from './save';
import { runChoices } from './run-choices';
import { preparationProjection } from './view';
import type { Assignments, EvidencePiece } from './types';
import type { TimingEvent } from './types';
import { Story } from 'inkjs';
import { createStore, type StoreApi } from 'zustand/vanilla';
import type { GameData } from '../data/validate';
import { addResource, makeRoll, newGameState, oddsOf, spendEdge } from '../engine/rules';
import type { CheckRequest, GameState, Grade, NoteKind, Rng, RollResult } from '../engine/types';
import type { AssistedRollSetup, GameEvent, GameView, LedgerNote, LegacySaveData, SaveData, UIChoice } from './types';

const CHECK_CHOICE = '__check__';
const GRADE_VALUE: Record<Grade, number> = { clean: 2, cost: 1, fail: 0 };
const NOTE_KINDS: NoteKind[] = ['gain', 'cost', 'watch'];
const isSpeech = (html: string) => /^(<[^>]+>)*[“"]/.test(html);

type Phase = 'story' | 'staged' | 'rolled';
type Draft = GameEvent extends infer E ? (E extends GameEvent ? Omit<E, 'id'> : never) : never;

export interface SessionOptions extends RunOptions {
  onTiming?: (event: TimingEvent) => void;
  inkJson: string;
  data: GameData;
  rng?: Rng;
  saved?: SaveData | LegacySaveData | null;
}

export class GameSession {
  readonly store: StoreApi<GameView>;
  private contentStamp!: string;
  private story!: Story;
  private game!: GameState;
  private run!: RunController;
  private events: GameEvent[] = [];
  private nextId = 1;
  private phase: Phase = 'story';
  private request: CheckRequest | null = null;
  private setup: AssistedRollSetup | null = null;
  private pending: RollResult | null = null;
  private checkIndex = -1;
  private showOdds = false;
  private bg = 'hall';
  private snapshot: SaveData | null = null;
  private errors: string[] = [];
  private timings: TimingEvent[] = [];
  private timingStarted = false;

  constructor(private opts: SessionOptions) {
    this.store = createStore<GameView>(() => ({}) as GameView);
    this.init(opts.saved ?? null);
  }

  // ---- lifecycle ---------------------------------------------------------------------

  restart(): void {
    this.init(null);
  }

  private init(saved: SaveData | LegacySaveData | null): void {
    const { data, inkJson } = this.opts;
    this.errors = [];
    let slice = this.run?.slice ?? this.opts.slice;
    const restored = saved && migrateSave(saved, data);
    if (restored) {
      const { length, sliceLength } = data.rules.cycle.pursuit;
      const stored = restored.run.cycle.pursuit.length;
      if (length === sliceLength || (stored !== length && stored !== sliceLength))
        throw new Error('Saved clock length does not identify a supported run mode');
      slice = stored === sliceLength;
      if (this.opts.slice !== undefined && this.opts.slice !== slice)
        throw new Error('Saved run mode does not match requested mode');
    }
    this.run = new RunController(data, { ...this.opts, slice });
    this.contentStamp = saveContentStamp(inkJson, data, this.run.slice);
    if (restored?.contentStamp !== undefined && restored.contentStamp !== this.contentStamp)
      throw new Error('Save content has changed');
    this.story = new Story(inkJson);
    this.story.onError = msg => this.errors.push(msg);
    this.bindExternals();
    this.game = newGameState(data.rules);
    this.events = [];
    this.nextId = 1;
    this.phase = 'story';
    this.showOdds = false;
    this.request = this.setup = this.pending = this.snapshot = null;
    this.bg = 'hall';
    if (restored) {
      this.restore(restored);
    } else {
      this.rewards();
      this.run.refresh(this.game, this.flags());
    }
    this.trace(saved ? 'run-resume' : 'run-start');
    this.timingStarted = true;
    this.publish();
  }

  /** An unrolled approach rewinds on reload when a preceding choice exists. */
  save(): SaveData {
    return structuredClone(
      this.snapshot && this.phase === 'staged'
        ? this.snapshot
        : {
            v: 4,
            contentStamp: this.contentStamp,
            ...(this.phase === 'rolled' ? { pendingRollId: this.nextId - 1 } : {}),
            ink: this.story.state.toJson(),
            res: this.game.res,
            ledger: this.game.ledger,
            events: this.events,
            bg: this.bg,
            run: this.run.state,
          },
    );
  }

  private restore(s: SaveData): void {
    this.story.state.LoadJson(s.ink);
    this.game = { res: s.res, ledger: s.ledger };
    delete this.game.res.Pursuit;
    this.run.state = s.run;
    this.events = s.events;
    this.bg = s.bg;
    this.nextId = Math.max(0, ...s.events.map(e => e.id)) + 1;
    this.snapshot = null;
    this.request = this.setup = this.pending = null;
    this.showOdds = false;
    this.phase = 'story';
    if (this.run.state.phase === 'scene') this.refreshChoices();
    if (s.pendingRollId !== undefined) this.restorePendingRoll(s.pendingRollId);
  }

  private restorePendingRoll(id: number): void {
    const last = this.events.at(-1);
    if (
      this.run.state.phase !== 'scene' ||
      this.phase !== 'staged' ||
      !this.setup ||
      !last ||
      last.type !== 'roll' ||
      !Number.isSafeInteger(id) ||
      id < 1 ||
      last.id !== id ||
      !Array.isArray(last.dice) ||
      last.dice.length !== 2 ||
      !last.dice.every(die => Number.isInteger(die) && die >= 1 && die <= 6) ||
      (this.game.res.Edge ?? 0) <= 0
    )
      throw new Error('Invalid pending roll');
    const pending = makeRoll(this.setup, this.opts.data.rules, () => last.dice);
    if (
      pending.grade === 'clean' ||
      pending.grade !== last.grade ||
      pending.total !== last.total ||
      pending.mod !== last.mod ||
      pending.label !== last.label ||
      last.edge !== undefined
    )
      throw new Error('Invalid pending roll');
    this.pending = pending;
    this.phase = 'rolled';
  }

  private flags(): Record<string, boolean> {
    const flags: Record<string, boolean> = {};
    const names = new Set(
      [...this.opts.data.encounters, ...this.opts.data.keystones].flatMap(entry => entry.requires.flags ?? []),
    );
    for (const name of names) flags[name] = this.story.variablesState.$(name) === true;
    return flags;
  }

  pickOffer(id: string): void {
    this.run.pick(id);
    this.trace('offer-picked');
    this.publish();
  }
  assign(value: Assignments): void {
    this.run.assign(value);
    this.publish();
  }
  cancelPrepare(): void {
    this.run.cancel();
    this.publish();
  }
  confirm(): void {
    this.transact(() => this.confirmScene());
  }

  private confirmScene(): void {
    this.run.confirm(this.game);
    this.trace('scene-started');
    this.story.ChoosePathString(this.run.state.active!.entry.knot);
    this.phase = 'story';
    this.snapshot = null;
    this.advance();
    this.publish();
  }

  endCycle(): void {
    this.transact(() => this.settleCycle());
  }

  private settleCycle(): void {
    this.trace('cycle-end', null);
    const result = this.run.end(this.game, this.flags());
    this.game = result.game;
    const note: LedgerNote = {
      kind: 'cost',
      t: '',
      command: { code: 'upkeepSettlement', settlement: result.projection },
    };
    this.game.ledger.push(note);
    this.push({ type: 'note', ...note });
    if (this.run.state.ending === 'foreclosure') {
      this.trace('scene-started', 'foreclosure');
      this.story.ChoosePathString('foreclosure');
      this.phase = 'story';
      this.snapshot = null;
      this.advance();
    } else this.rewards();
    this.publish();
  }

  /** Capture live state, including an in-flight roll that save() may intentionally hide. */
  private transact(action: () => void): void {
    const { story, run } = this;
    const ink = story.state.toJson();
    const runState = structuredClone(run.state);
    const before = structuredClone({
      game: this.game,
      events: this.events,
      errors: this.errors,
      timings: this.timings,
      nextId: this.nextId,
      phase: this.phase,
      request: this.request,
      setup: this.setup,
      pending: this.pending,
      checkIndex: this.checkIndex,
      showOdds: this.showOdds,
      bg: this.bg,
      contentStamp: this.contentStamp,
      snapshot: this.snapshot,
      timingStarted: this.timingStarted,
    });
    const view = this.store.getState();
    try {
      action();
    } catch (error) {
      story.state.LoadJson(ink);
      run.state = runState;
      Object.assign(this, before, { run, story });
      if (this.store.getState() !== view) this.store.setState(view, true);
      throw error;
    }
  }

  private rewards(): void {
    const { game, notes } = this.run.rewards(this.game);
    this.game = game;
    this.game.ledger.push(...notes);
    for (const note of notes) this.push({ type: 'note', ...note });
  }

  // ---- player input ------------------------------------------------------------------

  /** id is a story choice index (number) or 'try' | 'odds' | 'back' | 'edge' | 'accept'. */
  act(id: number | string): void {
    if (!this.choices().some(choice => choice.id === id)) throw new Error(`Action unavailable: ${id}`);
    this.transact(() => {
      this.trace(
        'choice',
        typeof id === 'string' && id.startsWith('offer:')
          ? id.slice(6)
          : (this.run.state.active?.entry.id ?? this.run.state.ending),
      );
      this.actAvailable(id);
    });
  }

  private actAvailable(id: number | string): void {
    if (id === 'restart') return this.restart();
    if (typeof id === 'string' && id.startsWith('offer:')) return this.pickOffer(id.slice(6));
    if (id === 'confirm') return this.confirmScene();
    if (id === 'cancel') return this.cancelPrepare();
    if (id === 'endCycle') return this.settleCycle();
    if (typeof id === 'string' && id.startsWith('ship:'))
      return this.assign({ ...this.run.state.assignments, shipId: id.slice(5) });
    if (typeof id === 'string' && id.startsWith('crew:')) {
      const crewId = id.slice(5),
        current = this.run.state.assignments;
      return this.assign({
        ...current,
        crewIds: current.crewIds.includes(crewId)
          ? current.crewIds.filter(c => c !== crewId)
          : [...current.crewIds, crewId],
      });
    }
    if (typeof id === 'number') this.pick(id);
    else if (id === 'odds') this.showOdds = true;
    else if (id === 'back') this.back();
    else if (id === 'try') this.try();
    else if (id === 'edge') this.edge();
    else if (id === 'accept') this.finalize(this.pending!.grade);
    this.publish();
  }

  private pick(index: number): void {
    const choice = this.story.currentChoices[index];
    if (!choice) throw new Error(`No story choice ${index}`);
    this.snapshot = this.save();
    this.push({ type: 'pick', html: choice.text });
    this.story.ChooseChoiceIndex(index);
    this.advance();
  }

  private back(): void {
    const s = this.snapshot;
    if (!s) return;
    this.restore(structuredClone(s));
  }

  private dice: Rng = () => {
    if (this.opts.rng) return this.opts.rng();
    const rng = createSeededRng(this.run.state.rngState);
    const dice: ReturnType<Rng> = [1 + Math.floor(rng.next() * 6), 1 + Math.floor(rng.next() * 6)];
    this.run.state.rngState = rng.getState();
    return dice;
  };

  private try(): void {
    this.pending = makeRoll(this.setup!, this.opts.data.rules, this.dice);
    this.trace('roll');
    this.push({ type: 'roll', ...this.pending });
    if (this.pending.grade !== 'clean' && (this.game.res.Edge ?? 0) > 0) this.phase = 'rolled';
    else this.finalize(this.pending.grade);
  }

  private edge(): void {
    addResource(this.game.res, this.opts.data.rules, 'Edge', -1);
    const reroll = this.pending!.grade === 'fail';
    this.pending = spendEdge(this.pending!, this.setup!, this.opts.data.rules, this.dice);
    if (reroll) this.trace('roll');
    this.push({ type: 'roll', ...this.pending });
    this.finalize(this.pending.grade);
  }

  private finalize(grade: Grade): void {
    this.story.variablesState['roll_grade'] = GRADE_VALUE[grade];
    this.story.ChooseChoiceIndex(this.checkIndex);
    this.pending = null;
    this.request = this.setup = null;
    this.snapshot = null;
    this.showOdds = false;
    this.advance();
  }

  // ---- story plumbing ----------------------------------------------------------------

  private bindExternals(): void {
    const { rules } = this.opts.data;
    this.story.BindExternalFunction(
      'pursuit_full',
      () => {
        const clock = this.run.state.cycle.pursuit;
        return clock.value === clock.length;
      },
      true,
    );
    this.story.BindExternalFunction('res', (name: string) => {
      if (name === 'Pursuit') return this.run.state.cycle.pursuit.value;
      if (!(name in rules.resources))
        throw new Error(`res("${name}"): unknown resource. Known: ${Object.keys(rules.resources).join(', ')}, Pursuit`);
      return this.game.res[name] ?? 0;
    });
    this.story.BindExternalFunction('add', (name: string, n: number) => {
      if (!Number.isFinite(n) || !Number.isInteger(n)) throw new Error('Resource delta must be a finite integer');
      if (name !== 'Pursuit' && !(name in rules.resources))
        throw new Error(`Unknown resource ${name}. Known: ${Object.keys(rules.resources).join(', ')}, Pursuit`);
      if (name !== 'Pursuit') return addResource(this.game.res, rules, name, n);
      const clock = this.run.state.cycle.pursuit;
      return (clock.value = Math.max(0, Math.min(clock.length, clock.value + n)));
    });
    this.story.BindExternalFunction('trust', (id: string, delta: number) => {
      this.run.state.crewTrust = changeTrust(this.run.state.crewTrust, id, delta);
      this.rewards();
      return this.run.state.crewTrust[id];
    });
    this.story.BindExternalFunction('note', (kind: string, t: string) => {
      if (!NOTE_KINDS.includes(kind as NoteKind))
        throw new Error(`note("${kind}", ...): kind must be ${NOTE_KINDS.join(', ')}`);
      const note = { kind: kind as NoteKind, t };
      this.game.ledger.push(note);
      this.push({ type: 'note', ...note });
    });
  }

  private advance(): void {
    while (this.story.canContinue) {
      const text = (this.story.Continue() ?? '').trim();
      const tags = this.story.currentTags ?? [];
      for (const tag of tags) if (tag.startsWith('bg:')) this.bg = tag.slice(3).trim();
      if (text) this.push({ type: 'para', html: text, speech: isSpeech(text) });
      if (tags.includes('summary')) this.push({ type: 'summary', items: [...this.game.ledger] });
    }
    this.refreshChoices();
    if (this.errors.length) {
      const e = this.errors.splice(0);
      throw new Error(`ink runtime error:\n${e.join('\n')}`);
    }
  }

  /** Decide whether the story is waiting on a player choice, a roll, or has ended. */
  private refreshChoices(): void {
    const choices = this.story.currentChoices;
    const end = choices.find(c => c.text === '__scene_end__');
    if (end) {
      this.trace('scene-ended', this.run.state.active?.entry.id ?? this.run.state.ending);
      this.story.ChooseChoiceIndex(end.index);
      while (this.story.canContinue) this.story.Continue();
      this.snapshot = null;
      this.phase = 'story';
      this.run.finish(this.game, this.flags());
      return;
    }
    this.checkIndex = choices.findIndex(c => c.text === CHECK_CHOICE);
    if (this.checkIndex >= 0) {
      const v = this.story.variablesState;
      this.request = {
        skills: String(v['chk_skills'])
          .split(',')
          .map(s => s.trim())
          .filter(Boolean),
        target: Number(v['chk_target']),
        bonuses: String(v['chk_bonus'])
          .split(',')
          .map(s => s.trim())
          .filter(Boolean),
      };
      this.setup = assistedSetup(
        this.opts.data,
        this.request,
        flag => v[flag] === true,
        this.run.state.assignments.crewIds,
        this.run.state.crewTrust,
        this.run.state,
      );
      this.phase = 'staged';
    } else {
      if (!choices.length) throw new Error('Scene ended without scene_end');
      this.phase = 'story';
    }
  }

  private push(e: Draft): void {
    this.events.push({ ...e, id: this.nextId++ } as GameEvent);
  }
  private trace(
    type: TimingEvent['type'],
    sceneId: string | null = this.run.state.active?.entry.id ?? this.run.state.ending,
  ): void {
    if (this.opts.onTiming) this.timings.push({ type, sceneId, cycle: this.run.state.cycle.cycle });
  }

  // ---- view --------------------------------------------------------------------------

  private choices(): UIChoice[] {
    if (this.run.state.phase === 'ended' && this.run.state.cycle.failed)
      return [{ id: 'restart', kind: 'choice', text: '', command: { code: 'restart' } }];
    if (this.run.state.phase !== 'scene') {
      const choices = runChoices(this.run.state, this.opts.data, this.game.res);
      for (const choice of choices)
        if (choice.command?.code === 'endCycle') choice.command.upkeep = this.run.preview(this.game);
      return choices;
    }
    if (this.phase === 'staged') {
      return [
        { id: 'try', kind: 'try', text: '', command: { code: 'try' } },
        { id: 'odds', kind: 'odds', text: '', command: { code: 'odds' } },
        ...(this.snapshot ? [{ id: 'back', kind: 'back', text: '', command: { code: 'back' } } as const] : []),
      ];
    }
    if (this.phase === 'rolled') {
      const fail = this.pending!.grade === 'fail';
      return [
        {
          id: 'edge',
          kind: 'edge',
          text: '',
          command: { code: 'edge', reroll: fail, left: this.game.res.Edge ?? 0 },
        },
        { id: 'accept', kind: 'accept', text: '', command: { code: 'accept' } },
      ];
    }
    return this.story.currentChoices.map(c => {
      const hint = c.tags?.find(t => t.startsWith('hint:'));
      return { id: c.index, kind: 'choice' as const, text: c.text, ...(hint ? { sub: hint.slice(5).trim() } : {}) };
    });
  }

  /** Match the scheduler's completed-middle evidence; story flags only refine what was recovered. */
  private evidence(): EvidencePiece[] {
    const roles =
      this.opts.keystoneRoles ??
      (this.opts.data.season.status === 'configured'
        ? this.opts.data.season[this.run.slice ? 'slice' : 'full']
        : undefined);
    const completed = this.opts.data.keystones.filter(
      entry => roles?.middleIds.includes(entry.id) && this.run.state.completed.includes(entry.id),
    );
    return (['removed', 'six', 'claim'] as const)
      .filter(id => completed.some(entry => entry.piece === id))
      .map(id =>
        id === 'six' && completed.some(entry => entry.id === 'slice_k2_hab' && entry.piece === id)
          ? { id, variant: this.story.variablesState.$('k2_records_saved') === true ? 'copy' : 'header' }
          : { id },
      );
  }

  private publish(): void {
    const previous = this.store.getState();
    this.store.setState(
      structuredClone({
        events: this.events,
        choices: this.choices(),
        odds:
          this.phase === 'staged' && this.showOdds && this.setup
            ? {
                ...oddsOf(this.setup, this.opts.data.rules),
                parts: this.setup.parts,
                ...(this.setup.targetAdjustment ? { targetAdjustment: this.setup.targetAdjustment } : {}),
              }
            : null,
        bg: this.bg,
        ended: this.run.state.phase === 'ended',
        phase: this.run.state.phase,
        offers: this.run.state.offers,
        ...preparationProjection(this.run.state, this.opts.data, this.game.res),
        cycle: this.run.state.cycle,
        pursuitFull: this.run.state.cycle.pursuit.value === this.run.state.cycle.pursuit.length,
        crewTrust: this.run.state.crewTrust,
        assignments: this.run.state.assignments,
        busyCrewIds: this.run.state.busyCrewIds,
        boardStatus: this.run.state.boardStatus,
        hub:
          this.run.state.phase === 'hub'
            ? {
                cycle: this.run.state.cycle.cycle,
                actionsLeft: this.run.state.cycle.actionsLeft,
                board: this.run.state.boardStatus,
              }
            : null,
        schedulerStatus: this.run.configured ? 'configured' : 'unconfigured',
        unmetGuarantees: this.run.state.unmetGuarantees,
        blockedDue: this.run.state.blockedDue,
        commercialReplacement: this.run.state.commercialReplacement,
        res: { ...this.game.res },
        ledger: [...this.game.ledger],
        evidence: this.evidence(),
      }),
      true,
    );
    const current = this.store.getState();
    if (
      current.phase === 'hub' &&
      (this.timingStarted || previous.phase !== 'hub' || previous.cycle?.cycle !== current.cycle.cycle)
    )
      this.trace('hub-shown', null);
    if (current.ended && !this.timingStarted && previous.phase !== undefined && !previous.ended)
      this.trace('run-end', this.timings.filter(e => e.type === 'scene-ended').at(-1)?.sceneId ?? null);
    this.timingStarted = false;
    const pending = this.timings.splice(0);
    for (const event of pending) {
      try {
        this.opts.onTiming?.(event);
      } catch {
        /* diagnostics never affect play */
      }
    }
  }
}
