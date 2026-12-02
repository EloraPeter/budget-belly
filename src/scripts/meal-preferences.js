(function exposeMealPreferences(root) {
  const preferenceLabels = {
    'lower-sodium': 'lower-sodium-prep',
    'lower-sugar': 'lower-added-sugar-prep',
    gentle: 'milder-seasoning-option',
  };

  function matchesFoodPreference(meal, preference) {
    if (!preference || preference === 'general') return false;
    const target = preferenceLabels[preference];
    return Boolean(target && Array.isArray(meal.preferenceTags) && meal.preferenceTags.includes(target));
  }

  function matchesCuisine(meal, cuisine) {
    if (!cuisine || cuisine === 'all') return true;
    return String(meal.cuisine || '').toLowerCase().includes(cuisine.toLowerCase());
  }

  const api = { matchesFoodPreference, matchesCuisine, preferenceLabels };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.BudgetBellyPreferences = api;
})(typeof window === 'undefined' ? globalThis : window);
