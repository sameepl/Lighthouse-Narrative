import type {
  AssistedRollPart,
  EvidencePiece,
  BoardStatus,
  Command,
  HubStatus,
  LedgerNote,
  UIChoice,
  UpkeepProjection,
  TargetAdjustment,
} from '../bridge/types';
import { signed } from '../engine/rules';

/** Player-visible words for bridge commands and status. */

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export function hubStatusText(hub: HubStatus): string {
  const lead = `Cycle ${hub.cycle}: ${plural(hub.actionsLeft, 'action', 'actions')} left. `;
  const board: Record<BoardStatus, string> = {
    'pursuit-full': 'Pursuit has reached its limit. No further encounter is available in this prototype.',
    'no-eligible-offers': 'No work is available. End the cycle or restart.',
    'actions-spent': 'End the cycle to pay upkeep and advance Pursuit.',
    ready: 'Choose an offer, then prepare your ship and crew.',
    ended: '',
  };
  return lead + board[hub.board];
}

export function upkeepText(upkeep: UpkeepProjection): string {
  return `Upkeep due Cr${upkeep.upkeepDue}; paid Cr${upkeep.upkeepPaid}; shortfall Cr${upkeep.upkeepShortfall}. Arrears ${upkeep.arrearsBefore} → ${upkeep.arrearsAfter}. Renown −${upkeep.renownLost}; Strain +${upkeep.strainAdded}; Pursuit ${signed(upkeep.pursuitDelta)}.${upkeep.warning ? ' Warning: arrears approaching the limit.' : ''}${upkeep.failed ? ' Arrears limit reached.' : ''}`;
}

export function commandText(command: Command): { text: string; sub?: string } {
  switch (command.code) {
    case 'offer': {
      const parts = [
        command.locked ? 'Locked: insufficient Credits.' : '',
        command.forced ? 'Forced; weaker options.' : '',
        command.offerKind === 'encounter' ? `Cost Cr${command.cost}. ${command.risk}` : 'Keystone',
        command.shipTag ? `Ship: ${command.shipTag}.` : '',
        command.crew.length ? `Crew: ${command.crew.join(', ')}.` : '',
      ];
      return {
        text: command.title ?? command.offerId.replaceAll('_', ' '),
        sub: parts.filter(Boolean).join(' '),
      };
    }
    case 'endCycle':
      return {
        text: 'End cycle',
        sub: `${plural(command.actionsLeft, 'action', 'actions')} left. Pay ship upkeep and advance Pursuit.${command.noEligibleOffers ? ' No eligible offers.' : ''}${command.upkeep ? ` Preview: ${upkeepText(command.upkeep)}` : ''}`,
      };
    case 'restart':
      return { text: 'Restart run', sub: 'Pursuit is full and no runnable finale is available.' };
    case 'ship':
      return { text: `${command.selected ? 'Selected: ' : ''}${command.name}`, sub: command.tags.join(', ') };
    case 'crew':
      return { text: `${command.assigned ? 'Unassign' : 'Assign'} ${command.name}`, sub: `${command.skill} assist` };
    case 'confirm':
      return { text: 'Confirm assignment', sub: 'Commit the action and pay the cost.' };
    case 'try':
      return { text: 'Try it' };
    case 'odds':
      return { text: 'Odds' };
    case 'back':
      return { text: 'Back' };
    case 'accept':
      return { text: 'Accept the result', sub: 'Keep this outcome without spending Edge.' };
    case 'edge':
      return {
        text: command.reroll ? 'Reroll failed check (1 Edge)' : 'Upgrade to clean success (1 Edge)',
        sub: `${command.left} Edge left. ${command.reroll ? 'The new roll stands, even if it fails again.' : 'Keep these dice; no new roll.'}`,
      };
    case 'cancel':
      return {
        text: 'Cancel',
        sub: command.ready
          ? 'Return without spending an action or Credits.'
          : 'Not ready: complete the required assignments and ensure you can pay the cost.',
      };
  }
}

export function noteText(note: LedgerNote): string {
  const command = note.command;
  if (command?.code === 'upkeepSettlement') return upkeepText(command.settlement);
  if (command?.code === 'cycleUpkeep') return `Cycle upkeep paid: Cr${command.amount}.`;
  if (command?.code === 'trustReward')
    return command.edgeAdded > 0
      ? `${command.name} trusts you: Edge +${command.edgeAdded}.`
      : `${command.name} trusts you: Edge reward consumed; pool full.`;
  return note.t;
}

export function targetAdjustmentText(adjustment: TargetAdjustment): string {
  return `Upkeep arrears ${adjustment.arrears}: target ${signed(adjustment.n)} for this required-ship check.`;
}

export function rollPartText(part: AssistedRollPart): string {
  return `${part.ship ? `Ship: ${part.ship.tag}` : part.assist ? `${part.assist.name} assist` : part.label} ${signed(part.n)}`;
}

/** Text and hint for a dock button: ink text as written, bridge commands from codes. */
export function choiceText(choice: UIChoice): { text: string; sub?: string } {
  return choice.command
    ? commandText(choice.command)
    : { text: choice.text, ...(choice.sub ? { sub: choice.sub } : {}) };
}

export const rollResultCopy = {
  original: 'Original roll',
  rerolled: 'Rerolled result (1 Edge spent)',
  upgraded: 'Upgraded to clean success (1 Edge spent; no new roll)',
};

export const onboarding = {
  title: 'Lighthouse Narrative',
  start: 'Start',
  continue: 'Continue',
  newRun: 'New run',
  replace: 'New run replaces the saved run in this browser.',
  theme: 'Change colour theme',
  feedback: 'Send feedback',
  build: 'Preview build 0.1.0',
  dismiss: 'Dismiss hint',
  hints: {
    board: 'Board: choose an offer to inspect it before committing.',
    prepare: 'Prepare: assign available crew and a ship, then confirm. Cancel spends nothing.',
    odds: 'Odds: inspect success chances before rolling. Back returns to the choice.',
    edge: 'Edge: spend one to reroll a failure (it may fail again), or upgrade a success with a cost to clean without rolling. Accept keeps the outcome without spending Edge.',
  },
};

export const briefingCopy = {
  title: 'Opening briefing',
  body: 'Open the profiles beside ship and crew choices to learn more.',
};

export const timingExportLabel = 'Export timing log';

export const downtimeCopy = {
  empty: 'No other ledger entries this cycle.',
  settling: 'Settling cycle upkeep…',
  ledger: 'Cycle ledger',
  arrears: 'Unpaid upkeep remains. Check Odds for any arrears penalty.',
  error: 'Upkeep could not be settled. Your run has not advanced.',
  retry: 'Retry upkeep',
};
export const downtimeTitle = (cycle: number) => `Cycle ${cycle} settled`;
export const downtimeNext = (cycle: number) => `Start cycle ${cycle}`;
export function downtimeBalances(
  resources: Record<string, number>,
  pursuit: { value: number; length: number },
): string {
  return `Credits Cr${resources.Credits}; Renown ${resources.Renown}; Strain ${resources.Strain}; Pursuit ${pursuit.value}/${pursuit.length}.`;
}

export const endingCopy = {
  end_open: 'Request withdrawn',
  end_closed: 'Request kept on file',
  foreclosure: 'Foreclosure',
  unknown: 'Run ended',
  balances: 'Final balances',
  gains: 'Gains',
  costs: 'Costs',
  watch: 'Other consequences',
  empty: 'No entries.',
  pieces: 'Evidence held',
  noPieces: 'No evidence pieces held.',
  restart: 'Play again',
};

export function evidenceText(piece: EvidencePiece): string {
  if (piece.id === 'six') {
    return piece.variant === 'header'
      ? 'Manifest fragment (header only; entries missing)'
      : piece.variant === 'copy'
        ? 'Manifest copy (six identifiers)'
        : 'Manifest record';
  }
  return piece.id === 'removed' ? 'Removal record' : 'Claim record';
}
