(function exposeMealJournalSync(root) {
  function timestamp(value, fallback) {
    const parsed = Date.parse(value || '');
    return Number.isFinite(parsed) ? parsed : fallback;
  }

  function mergeEntries(localEntries, cloudEntries, localDeletions = {}, now = new Date()) {
    const winners = new Map();
    const nowIso = now.toISOString();
    const candidates = [
      ...localEntries.map(entry => ({ ...entry, deleted: false, updatedAt: entry.updatedAt || entry.loggedAt, source: 'local' })),
      ...cloudEntries.map(entry => ({ ...entry, source: 'cloud' })),
      ...Object.entries(localDeletions).map(([id, updatedAt]) => ({ id, deleted: true, updatedAt, source: 'local' }))
    ];

    for (const candidate of candidates) {
      if (!candidate || typeof candidate.id !== 'string' || !candidate.id) continue;
      const current = winners.get(candidate.id);
      const candidateTime = timestamp(candidate.updatedAt, 0);
      const currentTime = timestamp(current?.updatedAt, -1);
      if (!current || candidateTime > currentTime || (candidateTime === currentTime && candidate.source === 'local')) {
        winners.set(candidate.id, { ...candidate, updatedAt: candidate.updatedAt || nowIso });
      }
    }

    const entries = [];
    const deletions = {};
    const writes = [];
    const cloudById = new Map(cloudEntries.map(entry => [entry.id, entry]));
    for (const [id, winner] of winners) {
      const { source, ...record } = winner;
      const remote = cloudById.get(id);
      if (record.deleted) deletions[id] = record.updatedAt;
      else entries.push(record);

      const fields = ['id', 'mealName', 'loggedAt', 'response', 'note', 'updatedAt', 'deleted'];
      const matchesRemote = remote && fields.every(field => (remote[field] ?? null) === (record[field] ?? null));
      if (!matchesRemote) writes.push(record);
    }

    entries.sort((a, b) => Date.parse(b.loggedAt) - Date.parse(a.loggedAt));
    return { entries, deletions, writes };
  }

  const api = { mergeEntries };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.BudgetBellyMealJournalSync = api;
})(typeof window === 'undefined' ? globalThis : window);
