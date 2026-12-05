import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialState, validateImport, scheduleReview, dayKey } from '../lib/learning.mjs';
import { MAX_PERSONAL_MISTAKES, createMistake, isMistake, listMistakes, makeCorrectionCard } from '../lib/mistakes.mjs';

const NOW = Date.parse('2026-12-05T12:00:00Z');
const fields = { incorrect: 'Je suis 25 ans.', corrected: "J'ai 25 ans.", explanation: 'Utiliser avoir pour indiquer son âge.' };

test('an error can be recorded with the correct Moroccan date and safe lengths', () => {
  const m = createMistake(fields, NOW, 'mistake-example');
  assert.equal(m.kind, 'personal-mistake');
  assert.equal(m.date, dayKey(NOW));
  assert.equal(m.id, 'mistake-example');
  assert.equal(m.corrected, "J'ai 25 ans.");
  assert.ok(isMistake(m));
  assert.throws(() => createMistake({ incorrect: '', corrected: 'Bonjour' }, NOW), /phrase/);
  assert.throws(() => createMistake({ incorrect: 'Bonjour', corrected: 'bonjour' }, NOW), /différente/);
  assert.throws(() => createMistake({ ...fields, incorrect: 'a'.repeat(601) }, NOW), /long/);
  assert.throws(() => createMistake(null, NOW), /invalide/);
});

test('corrections make an effective recall card, not an audio prompt that repeats the error', () => {
  const mistake = createMistake(fields, NOW, 'mistake-example');
  const card = makeCorrectionCard(mistake, 'A2', NOW);
  assert.equal(card.deck, 'Mes corrections');
  assert.equal(card.front, 'Corrige : « Je suis 25 ans. »');
  assert.equal(card.back, "J'ai 25 ans.");
  assert.equal(card.sourceId, 'correction:mistake-example');
  assert.equal(card.level, 'A2');
  assert.match(card.notes, /avoir/);
  assert.equal(scheduleReview(card, 'good', NOW).reviews, 1);
});

test('mistake sessions survive validated backup and keep unrelated cards intact', () => {
  const state = createInitialState('2026-12-05');
  const m = createMistake(fields, NOW, 'mistake-save');
  state.sessions.push(m);
  const c = makeCorrectionCard(m, state.profile.level, NOW);
  state.cards.push(c);
  const restored = validateImport({ version: 2, state }, NOW).state;
  assert.deepEqual(listMistakes(restored.sessions), [m]);
  assert.equal(restored.cards[0].sourceId, c.sourceId);
  assert.equal(restored.cards[0].back, c.back);
});

test('only personal mistake records are listed, newest first', () => {
  const first = createMistake(fields, NOW, 'mistake-one');
  const second = createMistake({ incorrect: 'Je vais au école.', corrected: "Je vais à l'école." }, NOW + 1000, 'mistake-two');
  const sessions = [first, { id: 'lesson-1', kind: 'custom-lesson' }, second, { id: 'mistake-bad', kind: 'personal-mistake' }];
  assert.deepEqual(listMistakes(sessions).map(m => m.id), ['mistake-two', 'mistake-one']);
  assert.equal(MAX_PERSONAL_MISTAKES, 500);
});
