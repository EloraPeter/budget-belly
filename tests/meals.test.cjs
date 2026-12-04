const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const meals = JSON.parse(fs.readFileSync(path.join(__dirname, '../public/data/meals.json'), 'utf8'));
const { matchesCuisine, matchesFoodPreference } = require('../src/scripts/meal-preferences.js');
const { mergeProfiles } = require('../src/scripts/profile-sync.js');
const journal = require('../src/scripts/meal-journal.js');
const { mergeEntries: mergeJournalEntries } = require('../src/scripts/meal-journal-sync.js');
const { switchScope } = require('../src/scripts/account-data-scope.js');
require('../src/scripts/food-blog-guides.js');
const foodBlogGuides = global.BudgetBellyFoodBlogGuides;
const app = fs.readFileSync(path.join(__dirname, '../src/scripts/app.js'), 'utf8');
const addMealStart = app.indexOf("'/add-meal':");
const addMealEnd = app.indexOf("'/my-log':", addMealStart);
const addMealPage = app.slice(addMealStart, addMealEnd);
const recipeSubmitStart = app.indexOf('async function handleRecipeSubmit');
const recipeSubmitEnd = app.indexOf('async function toggleLike', recipeSubmitStart);
const recipeSubmit = app.slice(recipeSubmitStart, recipeSubmitEnd);
const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
const firestoreRules = fs.readFileSync(path.join(__dirname, '../firestore.rules'), 'utf8');
const firebaseConfig = fs.readFileSync(path.join(__dirname, '../src/scripts/firebase-config.js'), 'utf8');

test('bundled meals have usable budget, time, ingredient, and tag data', () => {
  assert.ok(meals.length >= 10);
  for (const meal of meals) {
    assert.equal(typeof meal.name, 'string');
    assert.ok(Number.isFinite(meal.budget) && meal.budget > 0);
    assert.ok(Number.isFinite(meal.timeToCook) && meal.timeToCook > 0);
    assert.ok(Array.isArray(meal.ingredients) && meal.ingredients.length > 0);
    assert.ok(Array.isArray(meal.tags));
  }
});

test('bundled menu covers several cuisines without medical safety claims', () => {
  const cuisines = new Set(meals.map(meal => meal.cuisine).filter(Boolean));
  assert.ok(cuisines.size >= 4);
  assert.ok(meals.every(meal => !meal.tags.some(tag => /pain-safe|ulcer-safe/i.test(tag))));
});

test('profile sync combines favorites and keeps the newest preferences', () => {
  const local = {
    userState: { healthFocus: 'lower-sodium' },
    favorites: ['Jollof rice', 'Beans'],
    blacklisted: [{ name: 'Beans', expires: Date.now() + 60000 }],
    updatedAt: '2026-12-01T10:00:00.000Z'
  };
  const cloud = {
    userState: { healthFocus: 'lower-sugar' },
    favorites: ['Beans', 'Oatmeal'],
    blacklisted: [{ name: 'Beans', expires: Date.now() + 120000 }],
    updatedAt: '2026-12-01T11:00:00.000Z'
  };

  const merged = mergeProfiles(local, cloud, '2026-12-01T12:00:00.000Z');
  assert.equal(merged.userState.healthFocus, 'lower-sugar');
  assert.deepEqual(merged.favorites, ['Beans', 'Oatmeal', 'Jollof rice']);
  assert.equal(merged.blacklisted.length, 1);
  assert.equal(merged.blacklisted[0].expires, cloud.blacklisted[0].expires);
});

test('profile sync uses local preferences when they are newer and drops expired skips', () => {
  const merged = mergeProfiles({
    userState: { cuisine: 'West African' },
    favorites: ['Beans'],
    blacklisted: [{ name: 'Old meal', expires: Date.now() - 1000 }],
    updatedAt: '2026-12-01T12:00:00.000Z'
  }, {
    userState: { cuisine: 'all' },
    favorites: [],
    blacklisted: [],
    updatedAt: '2026-12-01T11:00:00.000Z'
  }, '2026-12-01T12:30:00.000Z');

  assert.equal(merged.userState.cuisine, 'West African');
  assert.deepEqual(merged.blacklisted, []);
});

test('account UI offers verified Firebase accounts and returning-user sign-in', () => {
  assert.match(html, /id="create-account-form"/);
  assert.match(html, /id="signin-account-form"/);
  assert.match(html, /firebase-auth-compat\.js/);
  assert.match(app, /createUserWithEmailAndPassword/);
  assert.match(app, /signInWithEmailAndPassword/);
  assert.match(app, /sendPasswordResetEmail/);
  assert.match(app, /syncMealJournalFromCloud/);
  assert.match(html, /src="\.\/src\/scripts\/profile-sync\.js"/);
  assert.match(app, /syncProfileFromCloud/);
  assert.match(firebaseConfig, /projectId: 'budget-belly'/);
});

test('meal submission reads the Add a Meal fields and stores fields used by the feed', () => {
  for (const id of ['meal-name', 'meal-ingredients', 'meal-steps', 'meal-pain-level', 'meal-budget', 'meal-time', 'meal-image', 'meal-video', 'meal-username']) {
    assert.match(addMealPage, new RegExp(`id="${id}"`), `Add a Meal page should render ${id}`);
    assert.ok(recipeSubmit.includes(`getElementById('${id}')`), `submission should read ${id}`);
  }
  assert.match(recipeSubmit, /time_to_cook:\s*time/);
  assert.match(recipeSubmit, /image_url:\s*imageUrl/);
  assert.match(recipeSubmit, /video_url:\s*videoUrl/);
});

test('Firebase rules restrict profile and journal access to verified owners', () => {
  assert.match(firestoreRules, /request\.auth\.uid == userId/);
  assert.match(firestoreRules, /request\.auth\.token\.email_verified == true/);
  assert.match(firestoreRules, /match \/users\/\{userId\}\/private\/\{documentId\}/);
  assert.match(firestoreRules, /match \/users\/\{userId\}\/mealJournal\/\{entryId\}/);
  assert.match(firestoreRules, /allow delete: if false/);
  assert.match(firestoreRules, /allow read, write: if false/);
});

test('the menu includes a wider range of global cuisines and preference-tagged recipes', () => {
  const cuisines = new Set(meals.map(meal => meal.cuisine).filter(Boolean));
  assert.ok(meals.length >= 40);
  assert.ok(cuisines.size >= 10);
  assert.ok(meals.some(meal => matchesFoodPreference(meal, 'lower-sodium')));
  assert.ok(meals.some(meal => matchesFoodPreference(meal, 'lower-sugar')));
  assert.ok(meals.some(meal => matchesFoodPreference(meal, 'gentle')));
  assert.ok(meals.some(meal => matchesCuisine(meal, 'Caribbean')));
  assert.ok(meals.every(meal => matchesCuisine(meal, 'all')));
  assert.ok(meals.every(meal => !meal.tags.some(tag => /pain-safe|ulcer-safe/i.test(tag))));
});

test('food preferences only prioritize explicitly annotated preparation ideas', () => {
  const meal = { preferenceTags: ['lower-sodium-prep'] };
  assert.equal(matchesFoodPreference(meal, 'lower-sodium'), true);
  assert.equal(matchesFoodPreference(meal, 'lower-sugar'), false);
  assert.equal(matchesFoodPreference({ tags: ['low-sodium'] }, 'lower-sodium'), false);
});

test('the private meal journal validates, sorts, and deletes local entries', () => {
  const first = journal.createEntry({ mealName: 'Rice and beans', loggedAt: '2026-12-02T12:00', response: 'Felt comfortable', note: 'A note' }, { id: 'first', now: new Date('2026-12-02T12:00:00Z') });
  const second = journal.createEntry({ mealName: 'Lentil soup', loggedAt: '2026-12-02T13:00' }, { id: 'second' });
  assert.equal(first.id, 'first');
  assert.equal(journal.createEntry({ ...first, note: 'x'.repeat(600) }, { id: 'capped' }).note.length, journal.MAX_NOTE_LENGTH);
  assert.throws(() => journal.createEntry({ mealName: '  ' }), /meal name/i);
  const saved = journal.addEntry([first], second);
  assert.deepEqual(saved.map(entry => entry.id), ['second', 'first']);
  assert.deepEqual(journal.removeEntry(saved, 'second').map(entry => entry.id), ['first']);
});

test('journal sync merges remote entries and keeps newer deletions as tombstones', () => {
  const now = new Date('2026-12-04T12:00:00.000Z');
  const local = journal.createEntry({ mealName: 'Rice', loggedAt: '2026-12-04T10:00:00.000Z' }, { id: 'local', now });
  const remote = { id: 'remote', mealName: 'Soup', loggedAt: '2026-12-04T11:00:00.000Z', response: 'not-noted', note: '', updatedAt: '2026-12-04T11:00:00.000Z', deleted: false };
  const merged = mergeJournalEntries([local], [remote], { stale: '2026-12-04T11:30:00.000Z' }, now);

  assert.deepEqual(merged.entries.map(entry => entry.id), ['remote', 'local']);
  assert.equal(merged.deletions.stale, '2026-12-04T11:30:00.000Z');
  assert.ok(merged.writes.some(entry => entry.id === 'stale' && entry.deleted));
});

test('newer journal tombstones remove older cloud copies without restoring them', () => {
  const cloud = { id: 'meal', mealName: 'Old', loggedAt: '2026-12-04T09:00:00.000Z', response: 'not-noted', note: '', updatedAt: '2026-12-04T09:00:00.000Z', deleted: false };
  const merged = mergeJournalEntries([], [cloud], { meal: '2026-12-04T10:00:00.000Z' });
  assert.deepEqual(merged.entries, []);
  assert.equal(merged.deletions.meal, '2026-12-04T10:00:00.000Z');
  assert.equal(merged.writes[0].deleted, true);
});

test('journal sync avoids rewriting unchanged cloud entries', () => {
  const entry = { id: 'same', mealName: 'Porridge', loggedAt: '2026-12-04T09:00:00.000Z', response: 'not-noted', note: '', updatedAt: '2026-12-04T10:00:00.000Z', deleted: false };
  const merged = mergeJournalEntries([entry], [entry]);
  assert.deepEqual(merged.writes, []);
});

test('local meal data is kept separate when users change accounts on one device', () => {
  const values = new Map();
  const storage = {
    getItem: key => values.has(key) ? values.get(key) : null,
    setItem: (key, value) => values.set(key, String(value))
  };
  const empty = { profile: { favorites: [] }, mealJournal: [], deletedJournalEntries: {} };
  const firstAccount = { profile: { favorites: ['Rice'] }, mealJournal: [{ id: 'meal-a' }], deletedJournalEntries: {} };
  assert.equal(switchScope(storage, 'user-a', firstAccount, empty), firstAccount);
  assert.deepEqual(switchScope(storage, 'user-b', firstAccount, empty), empty);
  assert.deepEqual(switchScope(storage, 'user-a', empty, empty), firstAccount);
});

test('food blog recommendations link to external publishers without copying full recipes', () => {
  assert.ok(foodBlogGuides.length >= 6);
  assert.ok(foodBlogGuides.every(guide => guide.title && guide.publisher && guide.region && guide.url.startsWith('https://')));
});

test('journal and wellbeing pages describe account sync without health claims', () => {
  assert.match(app, /syncs privately to that account/);
  assert.match(app, /cannot diagnose a condition/);
  assert.match(app, /NIDDK/);
  assert.match(app, /CDC/);
  assert.match(app, /NHLBI/);
});

test('the app exposes cuisine discovery and small-screen filter controls', () => {
  const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
  const css = fs.readFileSync(path.join(__dirname, '../src/styles/main.css'), 'utf8');
  assert.match(html, /<select[^>]+id="cuisine"/);
  assert.match(html, /value="Caribbean"/);
  assert.match(css, /@media\s*\(max-width:\s*640px\)/);
  assert.match(css, /max-height:\s*calc\(100dvh/);
});
