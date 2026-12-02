import type { GameData } from '../data/validate';
import { createSeededRng } from '../engine/rng';
import type { LegacySaveData, Offer, SaveData } from './types';

/** Stamp the active content. Activating the other mode does not change this run's season. */
export function saveContentStamp(inkJson: string, { season, ...content }: GameData, slice: boolean): string {
  const mode = season.status === 'configured' ? season[slice ? 'slice' : 'full'] : undefined;
  const policy = slice && season.status === 'configured' ? (season.pursuitFull ?? 'forceFinale') : 'forceFinale';
  const source = JSON.stringify([inkJson, content, mode, policy]);
  let hash = 2166136261;
  for (let i = 0; i < source.length; i++) hash = Math.imul(hash ^ source.charCodeAt(i), 16777619);
  return (hash >>> 0).toString(16);
}

/** Reject broken persisted state before applying any part of it; caller can start fresh. */
function validateSave(save: SaveData | LegacySaveData, data: GameData): void {
  const fail = () => {
    throw new Error(`Invalid version ${save.v} save`);
  };
  if (
    (save.v !== 3 && save.v !== 4) ||
    typeof save.ink !== 'string' ||
    typeof save.bg !== 'string' ||
    !save.res ||
    !Array.isArray(save.ledger) ||
    !Array.isArray(save.events) ||
    !save.run
  )
    fail();
  const s = save.run,
    c = s.cycle;
  if (
    !['hub', 'prepare', 'scene', 'ended'].includes(s.phase) ||
    !c ||
    !c.pursuit ||
    !Number.isInteger(c.cycle) ||
    c.cycle < 1 ||
    !Number.isInteger(c.actionsLeft) ||
    c.actionsLeft < 0 ||
    c.actionsLeft > data.rules.cycle.actions ||
    !Number.isInteger(c.pursuit.length) ||
    c.pursuit.length < 1 ||
    !Number.isInteger(c.pursuit.value) ||
    c.pursuit.value < 0 ||
    c.pursuit.value > c.pursuit.length ||
    !Array.isArray(c.edgeEarnedCrewIds) ||
    !Array.isArray(s.played) ||
    !Array.isArray(s.completed) ||
    !Array.isArray(s.leads) ||
    !Array.isArray(s.offers) ||
    (s.encounterBoard !== null && !Array.isArray(s.encounterBoard)) ||
    !Array.isArray(s.busyCrewIds) ||
    !s.assignments ||
    !Array.isArray(s.assignments.crewIds)
  )
    fail();
  if (save.v === 4) {
    const { arrears, upkeepShortfall, failed } = save.run.cycle;
    const limit = data.rules.cycle.upkeep.arrearsLimit;
    if (
      !Number.isSafeInteger(arrears) ||
      arrears < 0 ||
      arrears > limit ||
      !Number.isSafeInteger(upkeepShortfall) ||
      upkeepShortfall < 0 ||
      typeof failed !== 'boolean' ||
      failed !== (arrears === limit) ||
      ![null, 'foreclosure'].includes(save.run.ending) ||
      (save.run.ending === 'foreclosure' && !failed) ||
      (failed && !((save.run.phase === 'scene' && save.run.ending === 'foreclosure') || save.run.phase === 'ended')) ||
      (failed && (s.active !== null || s.offers.length !== 0 || s.boardStatus !== 'ended'))
    )
      fail();
  }
  const trust = s.crewTrust;
  if (
    !trust ||
    typeof trust !== 'object' ||
    Array.isArray(trust) ||
    Object.keys(trust).length !== data.crew.length ||
    data.crew.some(
      ({ id }) => !Object.hasOwn(trust, id) || !Number.isInteger(trust[id]) || trust[id]! < 0 || trust[id]! > 3,
    )
  )
    fail();
  createSeededRng(s.rngState);
  for (const [name, definition] of Object.entries(data.rules.resources)) {
    const value = save.res[name];
    if (
      typeof value !== 'number' ||
      !Number.isInteger(value) ||
      value < definition.min ||
      value > (definition.max ?? Infinity)
    )
      fail();
  }
  const keystoneIds = new Set(data.keystones.map(entry => entry.id));
  if (s.completed.some(id => !keystoneIds.has(id)) || s.leads.some(id => !keystoneIds.has(id))) fail();
  const hasTitle = (entry: { title: unknown }) => typeof entry.title === 'string' && entry.title.length > 0;
  for (const offer of [...s.offers, ...(s.active ? [s.active] : [])])
    if (
      !offer?.entry ||
      !hasTitle(offer.entry) ||
      typeof offer.forced !== 'boolean' ||
      (offer.kind === 'encounter'
        ? offer.weak !== false || !data.encounters.some(entry => entry.id === offer.entry.id)
        : offer.kind !== 'keystone' || typeof offer.weak !== 'boolean' || !keystoneIds.has(offer.entry.id))
    )
      fail();
  for (const entry of s.encounterBoard ?? [])
    if (!entry || !data.encounters.some(value => value.id === entry.id) || !hasTitle(entry)) fail();
  const endingScene = save.v === 4 && save.run.ending === 'foreclosure' && s.phase === 'scene';
  if ((s.phase === 'prepare' || (s.phase === 'scene' && !endingScene)) !== Boolean(s.active)) fail();
  if (s.assignments.shipId !== null && !data.ships.some(ship => ship.id === s.assignments.shipId)) fail();
  for (const id of [...s.busyCrewIds, ...s.assignments.crewIds, ...c.edgeEarnedCrewIds])
    if (!data.crew.some(member => member.id === id)) fail();
  for (const play of s.played)
    if (
      !data.encounters.some(entry => entry.id === play.id) ||
      !Number.isInteger(play.cycle) ||
      play.cycle < 1 ||
      play.cycle > c.cycle
    )
      fail();
}

/** Normalize detached persisted state, replacing cached entries with current content. */
export function migrateSave(save: SaveData | LegacySaveData, data: GameData): SaveData {
  validateSave(save, data);
  const copy = structuredClone(save);
  const current: SaveData =
    copy.v === 4
      ? copy
      : {
          ...copy,
          v: 4,
          run: {
            ...copy.run,
            ending: null,
            cycle: { ...copy.run.cycle, arrears: 0, upkeepShortfall: 0, failed: false },
          },
        };
  const hardenedSlice =
    current.run.cycle.pursuit.length === data.rules.cycle.pursuit.sliceLength &&
    data.season.status === 'configured' &&
    data.season.pursuitFull === 'hardenFinale'
      ? data.season.slice
      : null;
  const canonical = (offer: Offer): Offer =>
    offer.kind === 'encounter'
      ? { ...offer, entry: data.encounters.find(entry => entry.id === offer.entry.id)! }
      : {
          ...offer,
          entry: data.keystones.find(entry => entry.id === offer.entry.id)!,
          weak: hardenedSlice && offer.entry.id !== hardenedSlice.finaleId ? false : offer.weak,
        };
  const { run } = current;
  run.offers = run.offers.map(canonical);
  run.active = run.active && canonical(run.active);
  run.encounterBoard =
    run.encounterBoard?.map(cached => data.encounters.find(entry => entry.id === cached.id)!) ?? null;
  // Previously shipped v4 saves kept the marker after the terminal run ended.
  if (run.phase === 'ended' && run.cycle.failed) run.ending = null;
  return current;
}
