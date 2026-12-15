import type { GameCanvasDirection } from './types';

const DIRECTION_CODE_MAP: Record<string, GameCanvasDirection> = {
  arrowup: 'up',
  keyw: 'up',
  arrowdown: 'down',
  keys: 'down',
  arrowleft: 'left',
  keya: 'left',
  arrowright: 'right',
  keyd: 'right',
};

const SELECT_CODE_MAP = new Set(['enter', 'space']);
const SELECT_KEY_MAP = new Set(['enter', ' ']);

const normalizeKeyboardValue = (value: string) => value.toLowerCase();

export function resolveDirectionFromKeyboardInput({
  key,
  code,
}: {
  key: string;
  code: string;
}): GameCanvasDirection | null {
  return DIRECTION_CODE_MAP[normalizeKeyboardValue(code)]
    ?? DIRECTION_CODE_MAP[normalizeKeyboardValue(key)]
    ?? null;
}

export function resolveSelectFromKeyboardInput({
  key,
  code,
}: {
  key: string;
  code: string;
}): boolean {
  return SELECT_CODE_MAP.has(normalizeKeyboardValue(code))
    || SELECT_KEY_MAP.has(normalizeKeyboardValue(key));
}
