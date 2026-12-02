const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const meals = JSON.parse(fs.readFileSync(path.join(__dirname, '../public/data/meals.json'), 'utf8'));
const { matchesCuisine, matchesFoodPreference } = require('../src/scripts/meal-preferences.js');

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

test('the app exposes cuisine discovery and small-screen filter controls', () => {
  const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
  const css = fs.readFileSync(path.join(__dirname, '../src/styles/main.css'), 'utf8');
  assert.match(html, /<select[^>]+id="cuisine"/);
  assert.match(html, /value="Caribbean"/);
  assert.match(css, /@media\s*\(max-width:\s*640px\)/);
  assert.match(css, /max-height:\s*calc\(100dvh/);
});
