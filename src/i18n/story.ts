import type { GadgetId } from '../art';
import type { Paint, Role } from '../characters';
import type { RegularId } from '../data';

export interface Scene {
  line: string;
  /** towary na ladzie */
  items?: string[];
  options: { label: string; reply: string; money: number }[];
}

/** Teksty rozbudowanej kampanii. */
export interface Story {
  DAYS: { title: string; memo: string }[];
  /** dorzucane do podstawowych pul */
  MORE: Partial<Record<Role, { ask: string[]; sure: string[]; haggle: string[] }>>;
  MORE_SHOP: string[]; MORE_PEE: string[]; MORE_REFUSALS: string[]; MORE_LEAVE: string[];
  pressure: string; speaker: string; next: string; whatNext: string;
  eraseAsk: string; eraseYes: string; eraseNo: string;
  resume: (day: number) => string; newGame: string; endless: (best: number) => string; toMenu: string;
  endlessOver: string; endlessText: (n: number, best: number, money: string) => string; stoppedCount: (n: number) => string;
  toShop: string; shopTitle: string; shopText: (money: string) => string; skipShop: string;
  GADGETS: Record<GadgetId, [name: string, text: string]>;
  barks: string[]; growls: string[];
  pauseBtn: string; paused: string; pausedText: string; unpause: string; quit: string; lockClick: string; LOCKED: string[]; cactusSaves: string;
  STOPPED: string[]; DESPERATE: string[][]; HOLD_FAIL: string[]; HOLD_ALMOST: string[]; MEGA_FAIL: string[]; squeaks: string[]; megaFarts: string[]; kaboom: string; QUEUE_BORED: string[]; QUEUE_MAD: string[]; QUEUE_QUIT: string[]; PAINT: Record<Paint, string[]>;
  actStop: string; actPush: string; actSplit: string; actPlug: string; missed: string;
  THEFT_START: string[]; theftAlarm: string; theftHint: string; THEFT_CAUGHT: string[]; THEFT_LOST: string[];
  RAGE_START: string[]; rageHint: string; smash: string; rageGood: (n: number, all: number) => string; rageBad: (n: number, all: number) => string;
  PARCEL_START: string[]; PARCEL_NOBODY: string[]; parcelHint: string; parcelClock: string; parcelStew: string; PARCEL_SELF: string[];
  FIGHT_VICTIM: string[]; FIGHT_START: string[]; fightHint: string; slaps: string[]; shoves: string[]; FIGHT_CAUGHT: string[]; FIGHT_THANKS: string[]; FIGHT_LOST: string[];
  tiptoe: string[]; sneakLabel: string; SNEAK_CAUGHT: string[];
  BLACKOUT_START: string[]; blackoutHint: string; BLACKOUT_CAUGHT: string[];
  tankRumble: string; tankIntro: string; tankPhase1: string; tankWhack: string; tankPhase2: string; bonks: string[]; EDEK_BONK: string[]; tankRam: string; tankMid: string; tankPlugged: string; TANK_PLEAS: string[];
  tankLost: string; tankLostText: string; tankRetry: string;
  endAsk: string; endReveal: string; endBoom: string; naziEpilogue: string;
  FAKE_EDEK: { ask: string[]; sure: string[]; haggle: string[] };
  EDEK: { name: string; shop: string[]; pee: string[]; sure: string[]; epilogue: string };
  feeBtn: (money: string) => string; feeAsk: (money: string) => string; FEE_YES: string[]; FEE_NO: string[]; FEE_NAZI: string[];
  QUEUE_ACCIDENT: string[];
  REGULARS: Record<RegularId, { name: string; scenes: Scene[]; epilogue: string }>;
  regularIgnored: string;
}
