import { describe, expect, it } from 'vitest';
import { chordToneNeckPositions, chordTonePitchClasses } from './chordTones';
import { diatonicTriads } from './diatonic';
import { cellKey, pentatonicBoard } from './fretboard';
import { mod } from './notes';
import { OPEN_STRING_PC } from './tuning';
import type { DiatonicTriad } from './types';

const C_MAJOR: DiatonicTriad = { root: 'C', quality: 'major', number: 1 };
const A_MINOR: DiatonicTriad = { root: 'A', quality: 'minor', number: 6 };
const F_MAJOR: DiatonicTriad = { root: 'F', quality: 'major', number: 4 };

const keys = (tones: { string: number; fret: number }[]) =>
  new Set(tones.map((t) => cellKey(t)));

describe('chordTonePitchClasses', () => {
  it('spells a minor triad as root / minor third / fifth', () => {
    expect(chordTonePitchClasses(A_MINOR)).toEqual([
      { pitchClass: 9, role: 'root' }, // A
      { pitchClass: 0, role: 'third' }, // C
      { pitchClass: 4, role: 'fifth' }, // E
    ]);
  });

  it('spells a major triad as root / major third / fifth', () => {
    expect(chordTonePitchClasses(C_MAJOR)).toEqual([
      { pitchClass: 0, role: 'root' }, // C
      { pitchClass: 4, role: 'third' }, // E
      { pitchClass: 7, role: 'fifth' }, // G
    ]);
  });
});

describe('chordToneNeckPositions', () => {
  it("is only the chord's three pitch classes, each tagged with its role", () => {
    const positions = chordToneNeckPositions('C', 'major', A_MINOR);
    expect(positions.length).toBeGreaterThan(0);
    for (const p of positions) {
      expect(mod(OPEN_STRING_PC[p.string - 1] + p.fret, 12)).toBe(p.pitchClass);
      const role = { 9: 'root', 0: 'third', 4: 'fifth' }[p.pitchClass];
      expect(p.role).toBe(role);
    }
  });

  it("marks a tone inScale when it is in the key's pentatonic", () => {
    // A minor's A / C / E are all in C major pentatonic (C D E G A).
    const positions = chordToneNeckPositions('C', 'major', A_MINOR);
    expect(positions.every((p) => p.inScale)).toBe(true);
  });

  it('is the pentatonic-board cells filtered to the chord tones', () => {
    const inScale = chordToneNeckPositions('C', 'major', A_MINOR).filter((p) => p.inScale);
    const wanted = new Set([9, 0, 4]);
    const fromBoard = pentatonicBoard('C', 'major').filter((t) => wanted.has(t.pitchClass));
    expect(keys(inScale)).toEqual(keys(fromBoard));
  });

  it('still plots a chord tone that falls outside the scale, marked inScale false', () => {
    // F major's root F is not in C major pentatonic; its A and C are.
    const positions = chordToneNeckPositions('C', 'major', F_MAJOR);
    const offScale = positions.filter((p) => !p.inScale);
    expect(offScale.length).toBeGreaterThan(0);
    expect(offScale.every((p) => p.pitchClass === 5)).toBe(true); // F only
    expect(positions.filter((p) => p.pitchClass !== 5).every((p) => p.inScale)).toBe(true);
  });

  it('every returned position sounds one of the chord tones, for every diatonic triad', () => {
    for (const quality of ['major', 'minor'] as const) {
      for (const key of ['C', 'G', 'F', 'A', 'Eb']) {
        for (const chord of diatonicTriads(key, quality)) {
          const wanted = new Set(chordTonePitchClasses(chord).map((t) => t.pitchClass));
          for (const p of chordToneNeckPositions(key, quality, chord)) {
            expect(wanted.has(mod(OPEN_STRING_PC[p.string - 1] + p.fret, 12))).toBe(true);
          }
        }
      }
    }
  });
});

describe('composition of two chord-tone sets', () => {
  it('shares exactly the cells whose pitch class both chords contain', () => {
    // I = C E G, vi = A C E, over C major — both fully in the pentatonic.
    const i = chordToneNeckPositions('C', 'major', C_MAJOR).filter((p) => p.inScale);
    const vi = chordToneNeckPositions('C', 'major', A_MINOR).filter((p) => p.inScale);

    const shared = [...keys(i)].filter((k) => keys(vi).has(k));
    // C (0) and E (4) are common to both triads; G (7) and A (9) are not.
    const sharedPcs = new Set(
      i.filter((p) => shared.includes(cellKey(p))).map((p) => p.pitchClass),
    );
    expect(sharedPcs).toEqual(new Set([0, 4]));
    expect(shared.length).toBeGreaterThan(0);

    const union = new Set([...keys(i), ...keys(vi)]);
    expect(union.size).toBe(keys(i).size + keys(vi).size - shared.length);
  });
});
