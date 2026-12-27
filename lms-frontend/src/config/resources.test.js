import { describe, expect, it } from 'vitest';
import { resourceConfigs } from './resources.js';

describe('groups table', () => {
  it('leaves the active period and subjects to the details page', () => {
    expect(resourceConfigs.groups.columns.map((column) => column.label)).toEqual(['Grupi', 'Orari', 'Kapaciteti', 'Statusi', 'Programi']);
  });
});
