const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const meals = JSON.parse(fs.readFileSync(path.join(__dirname, '../public/data/meals.json'), 'utf8'));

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
