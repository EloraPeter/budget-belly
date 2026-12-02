(function (root) {
  function mergeProfiles(local, remote, now = new Date().toISOString()) {
    if (!remote) return { ...local, updatedAt: local?.updatedAt || now };
    if (!local) return { ...remote };

    const localTime = Date.parse(local.updatedAt || 0) || 0;
    const remoteTime = Date.parse(remote.updatedAt || 0) || 0;
    const preferred = localTime >= remoteTime ? local : remote;
    const favorites = [...new Set([...(remote.favorites || []), ...(local.favorites || [])])];
    const blacklistedByName = new Map();
    [...(remote.blacklisted || []), ...(local.blacklisted || [])].forEach(item => {
      const previous = blacklistedByName.get(item.name);
      if (!previous || Number(item.expires) > Number(previous.expires)) {
        blacklistedByName.set(item.name, item);
      }
    });

    return {
      userState: { ...(preferred.userState || {}) },
      favorites,
      blacklisted: [...blacklistedByName.values()].filter(item => Number(item.expires) > Date.now()),
      updatedAt: new Date(Math.max(localTime, remoteTime, Date.parse(now) || 0)).toISOString()
    };
  }

  const api = { mergeProfiles };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.BudgetBellyProfileSync = api;
})(typeof window !== 'undefined' ? window : null);
