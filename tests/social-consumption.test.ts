import { describe, expect, it } from 'vitest';
import { batteryLevel } from '../src/battery';
import { scenarios, simulate } from './social-scenarios';

const changes: Record<string, [number[], number[]]> = {
  individual: [[12, 15, 12, 6], [12, 15, 12, 6]],
  mixed: [[-4, 12, -1, 15], [-6, 12, -1, 15]],
  social: [[-4, -3, -2, -2], [-6, -4, -3, -3]],
  intense: [[-9, -4, -8, -5], [-13, -6, -12, -7]],
  light: [[-1, -1, 0, -1], [-1, -1, 0, -1]],
  alternating: [[-4, 15, -4, 12], [-6, 15, -6, 12]],
};

describe('social energy across four actions', () => {
  for (const [name, steps] of Object.entries(scenarios)) {
    for (const initial of [20, 50, 80, 100]) {
      for (const baseline of [true, false]) {
        it(`${name}, ${initial}, ${baseline ? 'v0.9.0' : 'v0.9.1'}`, () => {
          const expected = [initial];
          for (const delta of changes[name]![baseline ? 0 : 1]) {
            expected.push(Math.min(100, Math.max(0, expected[expected.length - 1]! + delta)));
          }
          expect(simulate(initial, steps, baseline)).toEqual({ values: expected, segments: expected.map(batteryLevel) });
        });
      }
    }
  }
});
