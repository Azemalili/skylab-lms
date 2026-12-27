import { describe, expect, it } from 'vitest';
import { fullness } from './groupCharts.js';

const group = (name, taken, total) => ({ id: name, name, places_taken: taken, places_total: total });

describe('fullness', () => {
  it('puts the fullest groups first and counts the ones that are left out', () => {
    const result = fullness([group('A', 1, 10), group('B', 10, 10), group('C', 5, 10), group('D', 0, 0)], 2);
    expect(result.shown.map((item) => [item.name, item.share, item.free])).toEqual([['B', 1, 0], ['C', 0.5, 5]]);
    expect(result.more).toBe(1);
    expect(result.withoutGeneration).toBe(1);
  });

  it('never draws more than a full ring when a group is overfilled', () => {
    expect(fullness([group('A', 12, 10)]).shown[0]).toMatchObject({ share: 1, free: 0, taken: 12 });
  });
});
