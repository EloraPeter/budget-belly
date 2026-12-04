(function exposeMealJournal(root) {
  const MAX_NOTE_LENGTH = 500;

  function createEntry(input, { id = globalThis.crypto?.randomUUID?.(), now = new Date() } = {}) {
    const mealName = String(input?.mealName || '').trim();
    if (!mealName) throw new Error('Add the meal name first.');
    const loggedAt = new Date(input.loggedAt || now).toISOString();
    return {
      id: id || `meal-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,
      mealName: mealName.slice(0, 100),
      loggedAt,
      response: String(input.response || 'not-noted').slice(0, 32),
      note: String(input.note || '').trim().slice(0, MAX_NOTE_LENGTH),
      updatedAt: now.toISOString()
    };
  }

  function normalizeEntries(value) {
    if (!Array.isArray(value)) return [];
    return value.filter(entry => entry && typeof entry.id === 'string' && typeof entry.mealName === 'string' && Number.isFinite(Date.parse(entry.loggedAt)));
  }

  function addEntry(entries, entry) {
    return [entry, ...normalizeEntries(entries).filter(existing => existing.id !== entry.id)]
      .sort((a, b) => Date.parse(b.loggedAt) - Date.parse(a.loggedAt));
  }

  function removeEntry(entries, id) {
    return normalizeEntries(entries).filter(entry => entry.id !== id);
  }

  const api = { MAX_NOTE_LENGTH, createEntry, normalizeEntries, addEntry, removeEntry };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.BudgetBellyMealJournal = api;
})(typeof window === 'undefined' ? globalThis : window);
