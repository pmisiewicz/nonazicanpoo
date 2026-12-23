import type { Role } from '../characters';

export interface NaziLines {
  ask: string[];
  sure: string[];
  /** kolejne próby po odmowie, coraz głupsze */
  haggle: string[];
}

type ByRole = Record<'any' | Role, string[]>;

export interface Texts {
  /** siedem dni w kolejności z data.ts */
  DAYS: { title: string; memo: string }[];
  money: (n: number) => string;
  dayOf: (n: number) => string;
  takings: (money: string) => string;
  soundOn: string; soundOff: string; mute: string; unmute: string; viewLabel: string;
  you: string; help: string; controlsMouse: string; controlsTouch: string; start: string;
  rights: string; contact: string;
  boss: string; toWork: string;
  shiftOver: string; summary: (money: string, stopped: number) => string; nextDay: string; closeShop: string;
  lost: string; lostText: string; fired: string; firedText: string; retry: string;
  won: string; wonText: (money: string, stopped: number) => string; again: string;
  sell: (money: string) => string; refuseSale: string; letIn: string; refuse: string;
  minusStar: string; stopped: string; hungry: string; childRefused: string;
  farts: string[]; gurgles: string[];
  signs: Record<'donut' | 'fish' | 'eat' | 'drink' | 'motto' | 'onlyPee' | 'noPoo' | 'open', string>;
  NAMES: Record<Role, string>;
  NAZI: Partial<Record<Role, NaziLines>>;
  NAZI_BUY: string[]; NAZI_BUY_THANKS: string[]; NAZI_TRICK_BUY: string[]; NAZI_TRICK_ASK: string[];
  NAZI_LEAVE: string[]; NAZI_WIN: string[];
  SHOP_LINES: ByRole; PEE_LINES: ByRole; PEE_SURE: ByRole;
  PEE_THANKS: string[]; PEE_ACCIDENT: string[]; SHOP_THANKS: string[]; SHOP_REFUSED: string[];
  REFUSALS: string[]; ASK_SURE: string;
}
