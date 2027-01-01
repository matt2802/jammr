import { relativeMinor } from '../theory';

/** A key as its major / relative-minor pair: `C / Am`. */
export function keyLabel(key: string): string {
  return `${key} / ${relativeMinor(key)}m`;
}
