(function exposeAccountDataScope(root) {
  const ACTIVE_ACCOUNT_KEY = 'budgetBellyLocalAccountUid';
  const backupKey = uid => `budgetBellyOfflineAccount:${uid}`;

  function switchScope(storage, uid, currentData, emptyData) {
    const previousUid = storage.getItem(ACTIVE_ACCOUNT_KEY);
    if (!previousUid || previousUid === uid) {
      storage.setItem(ACTIVE_ACCOUNT_KEY, uid);
      return currentData;
    }

    storage.setItem(backupKey(previousUid), JSON.stringify(currentData));
    let nextData = emptyData;
    try {
      const backup = storage.getItem(backupKey(uid));
      if (backup) nextData = JSON.parse(backup);
    } catch {
      nextData = emptyData;
    }
    storage.setItem(ACTIVE_ACCOUNT_KEY, uid);
    return nextData;
  }

  const api = { switchScope };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.BudgetBellyAccountDataScope = api;
})(typeof window === 'undefined' ? globalThis : window);
