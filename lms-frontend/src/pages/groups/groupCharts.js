/** The fullest groups first. Groups without places are in no active generation, so they are only counted. */
export const fullness = (groups, limit = 6) => {
  const placed = groups.filter((group) => Number(group.places_total) > 0).map((group) => {
    const taken = Number(group.places_taken);
    const total = Number(group.places_total);
    return { id: group.id, name: group.name, taken, total, share: Math.min(1, taken / total), free: Math.max(0, total - taken) };
  }).sort((a, b) => b.share - a.share || a.name.localeCompare(b.name, 'sq', { numeric: true }));
  return { shown: placed.slice(0, limit), more: Math.max(0, placed.length - limit), withoutGeneration: groups.length - placed.length };
};
