import type { ShipRollPart } from '../engine/ship-modifiers';
import type { Crew, Encounter, Keystone, Ships } from '../data/schema';
import type { CrewTrust, CycleState, Dice, Grade, Note, OddsInfo, RollPart, RollSetup } from '../engine/types';

/** Detached settlement projection from engine results; no extra saved run state. */
export interface UpkeepProjection {
  upkeepDue: number;
  upkeepPaid: number;
  upkeepShortfall: number;
  arrearsBefore: number;
  arrearsAfter: number;
  renownLost: number;
  strainAdded: number;
  pursuitDelta: number;
  warning: boolean;
  failed: boolean;
}

/** Plain ink notes retain their text; bridge notes carry data for the UI formatter. */
export type LedgerNote = Note & {
  command?:
    | { code: 'cycleUpkeep'; amount: number }
    | { code: 'upkeepSettlement'; settlement: UpkeepProjection }
    | { code: 'trustReward'; crewId: string; name: string; edgeAdded: number };
};
export type AssistedRollPart = RollPart & { assist?: { crewId: string; name: string }; ship?: ShipRollPart['ship'] };
export interface TargetAdjustment {
  code: 'upkeepArrears';
  n: number;
  arrears: number;
}
export type AssistedRollSetup = Omit<RollSetup, 'parts'> & {
  parts: AssistedRollPart[];
  targetAdjustment?: TargetAdjustment;
};
export type ViewOdds = Omit<OddsInfo, 'parts'> & { parts: AssistedRollPart[]; targetAdjustment?: TargetAdjustment };

export type GameEvent = { id: number } & (
  | { type: 'para'; html: string; speech: boolean }
  | { type: 'pick'; html: string }
  | { type: 'roll'; dice: Dice; mod: number; total: number; grade: Grade; label: string; edge?: string }
  | ({ type: 'note' } & LedgerNote)
  | { type: 'summary'; items: LedgerNote[] }
);
/** Diagnostic IDs only; timestamps/storage belong to the optional browser recorder. */
export interface TimingEvent {
  type:
    | 'run-start'
    | 'run-resume'
    | 'hub-shown'
    | 'offer-picked'
    | 'scene-started'
    | 'choice'
    | 'roll'
    | 'scene-ended'
    | 'cycle-end'
    | 'run-end';
  sceneId: string | null;
  cycle: number;
}
export type ChoiceKind = 'choice' | 'try' | 'odds' | 'back' | 'edge' | 'accept';
/** A dock command. The UI strings module turns codes and parameters into words. */
export type Command =
  | {
      code: 'offer';
      offerId: string;
      offerKind: 'encounter' | 'keystone';
      /** Display title from encounter or keystone data. */
      title: string;
      cost?: number;
      risk?: string;
      locked: boolean;
      forced: boolean;
      shipTag?: string;
      crew: string[];
    }
  | { code: 'endCycle'; actionsLeft: number; noEligibleOffers: boolean; upkeep?: UpkeepProjection }
  | { code: 'restart' }
  | { code: 'ship'; shipId: string; name: string; tags: string[]; selected: boolean }
  | { code: 'crew'; crewId: string; name: string; skill: string; assigned: boolean }
  | { code: 'confirm' }
  | { code: 'cancel'; ready: boolean }
  | { code: 'try' | 'odds' | 'back' | 'accept' }
  | { code: 'edge'; reroll: boolean; left: number };
export interface UIChoice {
  id: number | string;
  kind: ChoiceKind;
  /** Story text from ink. Empty for bridge commands, which carry `command`. */
  text: string;
  sub?: string;
  command?: Command;
}
/** Hub status as data: the UI writes the sentence. */
export interface HubStatus {
  cycle: number;
  actionsLeft: number;
  board: BoardStatus;
}
export interface Assignments {
  shipId: string | null;
  crewIds: string[];
}
/** Blocking facts only; UI strings own their wording. */
export type PreparationReason =
  | { code: 'unknownShip'; shipId: string }
  | { code: 'duplicateCrew' }
  | { code: 'unavailableCrew' | 'requiredCrew'; crewId: string }
  | { code: 'requiredShip'; shipTag: string }
  | { code: 'unsuitableShip'; shipId: string; shipTag: string }
  | { code: 'insufficientCredits'; required: number; available: number }
  | { code: 'noActionsLeft' };
export interface PreparationView {
  ready: boolean;
  reasons: PreparationReason[];
  shipRequirement: { kind: 'optional' } | { kind: 'required'; tag: string };
  crew: (Pick<Crew[number], 'name' | 'role' | 'assist' | 'trait' | 'assignable'> & {
    crewId: string;
    trust: number;
    busy: boolean;
    assigned: boolean;
  })[];
  ships: (Pick<Ships[number], 'name' | 'role' | 'tags' | 'upkeep'> & { shipId: string; selected: boolean })[];
}
export type Offer =
  | { kind: 'encounter'; entry: Encounter; forced: boolean; weak: false }
  | { kind: 'keystone'; entry: Keystone; forced: boolean; weak: boolean };
export type RunPhase = 'hub' | 'prepare' | 'scene' | 'ended';
export type BoardStatus = 'ready' | 'no-eligible-offers' | 'actions-spent' | 'pursuit-full' | 'ended';
/** Plain engine-owned run state; saving offers prevents a reload from redrawing the board. */
export interface RunState {
  ending: 'foreclosure' | null;
  phase: RunPhase;
  cycle: CycleState;
  crewTrust: CrewTrust;
  rngState: number;
  played: { id: string; cycle: number }[];
  completed: string[];
  leads: string[];
  assignments: Assignments;
  busyCrewIds: string[];
  active: Offer | null;
  offers: Offer[];
  /** The fixed encounter draw for this cycle; null until its first draw. */
  encounterBoard: Encounter[] | null;
  boardStatus: BoardStatus;
  unmetGuarantees: string[];
  blockedDue: string[];
  commercialReplacement: boolean;
}
/** Held player-visible evidence. Optional variant describes the slice manifest, not new state. */
export type EvidencePiece = { id: 'removed' | 'claim' } | { id: 'six'; variant?: 'header' | 'copy' };

/** Everything the UI renders. Values are detached snapshots, never mutable session state. */
export interface GameView {
  events: GameEvent[];
  choices: UIChoice[];
  odds: ViewOdds | null;
  bg: string;
  ended: boolean;
  res: Record<string, number>;
  ledger: LedgerNote[];
  evidence: EvidencePiece[];
  crewTrust: CrewTrust;
  /** Scheduling phase, separate from the scene's internal roll interaction. */
  phase: RunPhase;
  offers: Offer[];
  active: Offer | null;
  /** Existing Board affordability locks; selecting a locked offer remains allowed. */
  offerLocks: { offerId: string; reasons: PreparationReason[] }[];
  preparation: PreparationView | null;
  /** Pursuit is only here, never in res. */
  cycle: CycleState;
  /** Derived from the clock, including during scenes; never stored as a narrative flag. */
  pursuitFull: boolean;
  assignments: Assignments;
  busyCrewIds: string[];
  boardStatus: BoardStatus;
  /** Set only in the hub phase. */
  hub: HubStatus | null;
  schedulerStatus: 'configured' | 'unconfigured';
  unmetGuarantees: string[];
  blockedDue: string[];
  commercialReplacement: boolean;
}
export interface SaveData {
  v: 4;
  /** Absent on saves written before content compatibility was checked. */
  contentStamp?: string;
  /** ID of the unresolved roll at the end of events. */
  pendingRollId?: number;
  ink: string;
  res: Record<string, number>;
  ledger: LedgerNote[];
  events: GameEvent[];
  bg: string;
  run: RunState;
}

export type LegacySaveData = Omit<SaveData, 'v' | 'run' | 'pendingRollId'> & {
  v: 3;
  run: Omit<RunState, 'ending' | 'cycle'> & { cycle: Omit<CycleState, 'arrears' | 'upkeepShortfall' | 'failed'> };
};
