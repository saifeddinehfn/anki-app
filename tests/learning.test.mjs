import test from "node:test";
import assert from "node:assert/strict";
import {
  STORAGE_KEY, LEGACY_KEY, DAY_MS, MAX_CARDS, PILLARS,
  createInitialState, createCard, dayKey, isDateKey, addDays,
  migrateLegacyCards, deduplicateCards, computeDue, scheduleReview, reviewPreview,
  validateImport, parseState, mergeImportedCards, addActivity, planDay, summarizeProgress,
} from "../lib/learning.mjs";

const NOW = Date.parse("2026-12-04T12:00:00Z");
const DATE = "2026-12-04";
const baseCard = fields => createCard({ id: "card-1", front: "Je voudrais un café, s'il vous plaît.", back: "أود قهوة، من فضلك.", ...fields }, NOW);

test("new state starts with no invented activity or cards and retains independent legacy key", () => {
  const state = createInitialState(DATE);
  assert.notEqual(STORAGE_KEY, LEGACY_KEY);
  assert.equal(state.version, 2);
  assert.equal(state.profile.startDate, DATE);
  assert.equal(state.profile.goalDays, 400);
  assert.equal(state.profile.level, "A2");
  assert.equal(state.profile.startLevel, "A2");
  assert.equal(state.profile.dailyMinutes, 60);
  assert.equal(state.profile.weekendMinutes, 180);
  assert.deepEqual(state.profile.weekendDays, [0, 6]);
  assert.equal(state.profile.foundationDays, 40);
  assert.equal(state.profile.onboarded, false);
  assert.deepEqual(state.cards, []);
  assert.deepEqual(state.events, []);
  assert.equal(summarizeProgress(state, DATE, NOW).streak, 0);
});

test("dates use the requested IANA time zone rather than the host's time zone", () => {
  const time = Date.parse("2026-07-01T23:30:00Z");
  assert.equal(dayKey(time, "Europe/Paris"), "2026-07-02");
  assert.equal(dayKey(time, "America/New_York"), "2026-07-01");
  assert.equal(dayKey(time), dayKey(time, "Africa/Casablanca"));
  assert.throws(() => dayKey("not-a-date"), /Date invalide/);
  assert.throws(() => dayKey(time, "Not/AZone"), RangeError);
});

test("calendar arithmetic handles leap days and year boundaries without DST-length assumptions", () => {
  assert.equal(isDateKey("2024-02-29"), true);
  assert.equal(isDateKey("2026-02-29"), false);
  assert.equal(isDateKey("2026-13-01"), false);
  assert.equal(addDays("2024-02-28", 1), "2024-02-29");
  assert.equal(addDays("2024-02-29", 1), "2024-03-01");
  assert.equal(addDays("2026-12-31", 1), "2027-01-01");
  assert.throws(() => createInitialState("2026-02-30"), /invalide/);
});

test("legacy migration preserves meanings, notes, schedule, and review counts without mutation", () => {
  const legacy = [{ id: "old", front: "  Bonjour !  ", back: "مرحبًا", notes: "greeting", dueAt: NOW + DAY_MS, interval: 21, reviews: 7, lastLevel: "Easy" }];
  const original = structuredClone(legacy);
  const migrated = migrateLegacyCards(legacy, NOW);
  assert.deepEqual(legacy, original);
  assert.equal(migrated[0].id, "old");
  assert.equal(migrated[0].front, "Bonjour !");
  assert.equal(migrated[0].back, "مرحبًا");
  assert.equal(migrated[0].notes, "greeting");
  assert.equal(migrated[0].dueAt, NOW + DAY_MS);
  assert.equal(migrated[0].interval, 21);
  assert.equal(migrated[0].reviews, 7);
  assert.equal(migrated[0].lastLevel, "Easy");
  assert.equal(migrated[0].ease, 2.5);
});

test("legacy migration is repeatable without IDs and repairs duplicate IDs without losing cards", () => {
  const cards = [
    { front: "Bonjour.", back: "مرحبًا" },
    { id: "same", front: "Bonsoir.", back: "مساء الخير" },
    { id: "same", front: "Merci.", back: "شكرًا" },
  ];
  const a = migrateLegacyCards(cards, NOW);
  const b = migrateLegacyCards(cards, NOW);
  assert.deepEqual(a, b);
  assert.equal(new Set(a.map(card => card.id)).size, 3);
});

test("an imported ID cannot collide with a generated duplicate-ID repair", () => {
  const one = baseCard({ id: "same" });
  const two = baseCard({ id: "unrelated", front: "Bonjour.", back: "مرحبًا" });
  const three = baseCard({ id: "same", front: "Merci.", back: "شكرًا" });
  const repairedId = deduplicateCards([one, two, three], NOW)[2].id;
  const result = deduplicateCards([{ ...two, id: repairedId }, one, three], NOW);
  assert.equal(result.length, 3);
  assert.equal(new Set(result.map(card => card.id)).size, 3);
});

test("duplicates retain the newer learning record, while distinct meanings stay separate", () => {
  const first = baseCard({ reviews: 3, dueAt: NOW + DAY_MS, lastReviewedAt: NOW - DAY_MS });
  const second = baseCard({ id: "other", front: "JE VOUDRAIS UN CAFÉ, S'IL VOUS PLAÎT.", reviews: 5, dueAt: NOW + 7 * DAY_MS, lastReviewedAt: NOW });
  const third = baseCard({ id: "meaning-2", back: "A polite request at a café." });
  const cards = deduplicateCards([first, second, third], NOW);
  assert.equal(cards.length, 2);
  assert.equal(cards[0].id, first.id);
  assert.equal(cards[0].reviews, 5);
  assert.equal(cards[0].dueAt, NOW + 7 * DAY_MS);
});

test("card sanitization repairs invalid numbers and rejects oversized text without silent data loss", () => {
  const card = baseCard({ dueAt: Infinity, interval: -3, ease: 9, reviews: -5, lapses: 3.9 });
  assert.equal(card.dueAt, NOW);
  assert.equal(card.interval, 0);
  assert.equal(card.ease, 3.5);
  assert.equal(card.reviews, 0);
  assert.equal(card.lapses, 3);
  assert.throws(() => baseCard({ front: "x".repeat(3001) }), /3000 caractères/);
  assert.throws(() => baseCard({ back: "x".repeat(5001) }), /5000 caractères/);
  assert.throws(() => baseCard({ notes: "x".repeat(8001) }), /8000 caractères/);
  assert.throws(() => createCard({ front: "   ", back: "ok" }, NOW), /phrase/);
  assert.equal(baseCard({ sourceUrl: "javascript:alert(1)" }).sourceUrl, "");
  assert.equal(baseCard({ sourceUrl: "https://tatoeba.org/en/sentences/show/1" }).sourceUrl, "https://tatoeba.org/en/sentences/show/1");
});

test("due queue excludes suspended and future cards, is stable, and does not mutate input", () => {
  const cards = [
    baseCard({ id: "future", dueAt: NOW + 1 }),
    baseCard({ id: "second", dueAt: NOW - 100 }),
    baseCard({ id: "suspended", dueAt: 0, suspended: true }),
    baseCard({ id: "first", dueAt: NOW - 200 }),
  ];
  const original = structuredClone(cards);
  assert.deepEqual(computeDue(cards, NOW).map(card => card.id), ["first", "second"]);
  assert.deepEqual(cards, original);
});

test("Again schedules a 10 minute retry instead of an immediate repeat loop", () => {
  const original = baseCard({ interval: 30, reviews: 8, lapses: 1 });
  const next = scheduleReview(original, "again", NOW);
  assert.equal(next.dueAt, NOW + 10 * 60_000);
  assert.equal(next.reviews, 9);
  assert.equal(next.lapses, 2);
  assert.equal(next.lastReviewedAt, NOW);
  assert.equal(original.interval, 30);
  assert.deepEqual(computeDue([next], NOW), []);
  assert.equal(computeDue([next], NOW + 10 * 60_000).length, 1);
});

test("successive Good ratings expand retention intervals and Easy offers a longer interval", () => {
  const first = scheduleReview(baseCard(), "good", NOW);
  const second = scheduleReview(first, "good", first.dueAt);
  const third = scheduleReview(second, "good", second.dueAt);
  assert.equal(first.interval, 1);
  assert.equal(second.interval, 3);
  assert.ok(third.interval > second.interval);
  const hard = scheduleReview(third, "hard", third.dueAt);
  const good = scheduleReview(third, "good", third.dueAt);
  const easy = scheduleReview(third, "easy", third.dueAt);
  assert.ok(hard.interval < good.interval);
  assert.ok(good.interval < easy.interval);
  assert.throws(() => scheduleReview(first, "perfect", NOW), /inconnue/);
});

test("schedule values remain bounded through many failures or many successes", () => {
  let difficult = baseCard();
  let easy = baseCard();
  for (let i = 0; i < 100; i += 1) {
    difficult = scheduleReview(difficult, "again", NOW);
    easy = scheduleReview(easy, "easy", NOW);
  }
  assert.equal(difficult.ease, 1.3);
  assert.ok(easy.ease <= 3.5);
  assert.ok(easy.interval <= 3650);
  assert.ok(Number.isFinite(easy.dueAt));
  assert.equal(reviewPreview(baseCard(), NOW).again.label, "10 min");
  assert.equal(reviewPreview(baseCard(), NOW).easy.interval, 4);
});

test("legacy imports and v2 backup wrappers validate, preserve progress, and deduplicate", () => {
  const legacy = validateImport([baseCard(), baseCard({ id: "duplicate" })], NOW);
  assert.equal(legacy.kind, "legacy");
  assert.equal(legacy.state.cards.length, 1);
  assert.equal(legacy.warnings.length, 1);
  let state = createInitialState(DATE);
  state.profile.onboarded = true;
  state.cards = [baseCard({ reviews: 6 })];
  state = addActivity(state, "input", { id: "activity-1", date: DATE, minutes: 12, at: NOW });
  state.journal = [{ id: "journal-1", text: "Aujourd'hui, j'ai raconté ma journée.", date: DATE }];
  state.savedSentenceIds = [34, "34", "51"];
  const result = validateImport({ exportedAt: new Date(NOW).toISOString(), state }, NOW);
  assert.equal(result.kind, "backup");
  assert.equal(result.state.profile.onboarded, true);
  assert.equal(result.state.cards[0].reviews, 6);
  assert.equal(result.state.events[0].minutes, 12);
  assert.equal(result.state.journal[0].text, state.journal[0].text);
  assert.deepEqual(result.state.savedSentenceIds, ["34", "51"]);
});

test("malformed, unsupported, oversized, and incomplete backups are rejected without partial mutation", () => {
  const original = createInitialState(DATE);
  assert.throws(() => validateImport({ version: 3, cards: [] }, NOW), /version/);
  assert.throws(() => validateImport({ version: 2 }, NOW), /liste de cartes/);
  assert.throws(() => validateImport([baseCard(), { front: "missing meaning" }], NOW), /sens/);
  assert.throws(() => validateImport({ version: 2, cards: [], journal: {} }, NOW), /Journal/);
  assert.throws(() => validateImport({ version: 2, cards: [], extra: "x".repeat(8 * 1024 * 1024) }, NOW), /8 Mo/);
  assert.throws(() => deduplicateCards(Array(MAX_CARDS + 1).fill(baseCard()), NOW), /maximum/);
  assert.deepEqual(original.cards, []);
});

test("parsing a corrupt current save recovers legacy cards and reports the original error", () => {
  const legacy = JSON.stringify([baseCard({ id: "legacy-card" })]);
  const result = parseState("{broken", legacy, NOW);
  assert.equal(result.recovered, true);
  assert.equal(result.state.cards[0].id, "legacy-card");
  assert.ok(result.warnings.some(warning => warning.includes("actuelle")));
  assert.ok(result.warnings.some(warning => warning.includes("conservée")));
  assert.equal(legacy, JSON.stringify([baseCard({ id: "legacy-card" })]));
  const valid = parseState(JSON.stringify(createInitialState(DATE)), legacy, NOW);
  assert.equal(valid.recovered, false);
  assert.equal(valid.state.cards.length, 0);
  assert.equal(parseState(null, null, NOW).recovered, false);
});

test("import merges cards without resetting current profile or journal", () => {
  const state = createInitialState(DATE);
  state.profile.level = "B1";
  state.cards = [baseCard()];
  state.journal = [{ id: "note", text: "Keep me" }];
  const result = mergeImportedCards(state, [baseCard(), baseCard({ id: "two", front: "À demain !", back: "إلى الغد!" })], NOW);
  assert.equal(result.cards.length, 2);
  assert.equal(result.profile.level, "B1");
  assert.equal(result.journal[0].text, "Keep me");
  assert.equal(state.cards.length, 1);
});

test("import removes prototype pollution keys from arbitrary journal and session records", () => {
  const parsed = JSON.parse('{"version":2,"cards":[],"journal":[{"id":"safe","text":"hello","__proto__":{"polluted":true},"constructor":{"prototype":{"polluted":true}}}]}');
  const result = validateImport(parsed, NOW).state;
  assert.equal(Object.prototype.polluted, undefined);
  assert.equal(Object.hasOwn(result.journal[0], "__proto__"), false);
  assert.equal(Object.hasOwn(result.journal[0], "constructor"), false);
  assert.equal(result.journal[0].text, "hello");
});

test("the 400 day plan covers each day exactly once and budgets the actual daily minutes", () => {
  const state = createInitialState(DATE);
  const plan = planDay(state, DATE);
  assert.equal(plan.day, 1);
  assert.equal(plan.totalDays, 400);
  assert.equal(plan.elapsedDays, 0);
  assert.equal(plan.progress, 0);
  assert.equal(plan.remainingDays, 400);
  assert.equal(plan.phase.level, "A2");
  assert.equal(plan.phase.titleFr, "Consolider A1–A2");
  assert.equal(plan.phase.isFoundation, true);
  assert.equal(plan.stages.at(-1).endDay, 400);
  assert.equal(plan.activities.reduce((sum, activity) => sum + activity.minutes, 0), 60);
  assert.equal(plan.cefrCertified, false);
  assert.deepEqual(plan.activities.map(activity => activity.id), [...PILLARS, 'grammar']);
  for (let day = 1; day <= 400; day += 1) {
    assert.equal(plan.stages.filter(stage => day >= stage.startDay && day <= stage.endDay).length, 1);
  }
  assert.equal(planDay(state, addDays(DATE, 399)).day, 400);
  assert.equal(planDay(state, addDays(DATE, 399)).remainingDays, 1);
  assert.equal(planDay(state, addDays(DATE, 400)).remainingDays, 0);
  assert.equal(planDay(state, addDays(DATE, 900)).progress, 1);
});

test("plan adapts to start level, goal length, and short sessions without claiming proficiency", () => {
  const state = createInitialState(DATE);
  Object.assign(state.profile, { level: "B1", startLevel: "B1", goalDays: 365, dailyMinutes: 10, foundationDays: 0 });
  const plan = planDay(state, DATE);
  assert.deepEqual(plan.stages.map(stage => stage.level), ["B1", "B2", "C1"]);
  assert.equal(plan.stages.at(-1).endDay, 365);
  assert.ok(plan.activities.every(activity => activity.minutes >= 1));
  assert.equal(plan.activities.reduce((sum, activity) => sum + activity.minutes, 0), 10);
  assert.equal(plan.estimated, true);
  assert.equal(plan.cefrCertified, false);
  assert.equal(planDay(state, addDays(DATE, -5)).day, 1);
});

test("weekday and weekend sessions use the learner's stated schedule and actual calendar hours", () => {
  const state = createInitialState(DATE); // Friday.
  const friday = planDay(state, DATE);
  const saturday = planDay(state, "2026-12-05");
  const sunday = planDay(state, "2026-12-06");
  const monday = planDay(state, "2026-12-07");
  assert.equal(friday.dailyMinutes, 60);
  assert.equal(friday.isWeekend, false);
  assert.equal(saturday.dailyMinutes, 180);
  assert.equal(sunday.dailyMinutes, 180);
  assert.equal(monday.dailyMinutes, 60);
  assert.equal(saturday.activities.reduce((sum, activity) => sum + activity.minutes, 0), 180);
  let manualMinutes = 0;
  for (let offset = 0; offset < 400; offset += 1) {
    const weekday = new Date((Date.parse(`${DATE}T00:00:00Z`) + offset * DAY_MS)).getUTCDay();
    manualMinutes += [0, 6].includes(weekday) ? 180 : 60;
  }
  assert.equal(friday.plannedMinutes, manualMinutes);
  assert.equal(friday.plannedHours, manualMinutes / 60);
  assert.equal(friday.plannedHours, 628);
  assert.equal(planDay(state, addDays(DATE, 39)).phase.isFoundation, true);
  assert.equal(planDay(state, addDays(DATE, 40)).phase.isFoundation, undefined);
  assert.equal(state.profile.level, "A2");
});

test("adjustable weekend days and short goals keep all plan stages positive and contiguous", () => {
  const state = createInitialState(DATE);
  Object.assign(state.profile, { startLevel: "A1", goalDays: 30, foundationDays: 40, weekendDays: [5], weekendMinutes: 120 });
  const plan = planDay(state, DATE);
  assert.equal(plan.dailyMinutes, 120);
  assert.ok(plan.stages.every(stage => stage.endDay >= stage.startDay));
  assert.equal(plan.stages[0].startDay, 1);
  assert.equal(plan.stages.at(-1).endDay, 30);
  for (let i = 1; i < plan.stages.length; i += 1) assert.equal(plan.stages[i].startDay, plan.stages[i - 1].endDay + 1);
});

test("activity logging is immutable and idempotent for repeated completion actions", () => {
  const state = createInitialState(DATE);
  const options = { id: "session-input", date: DATE, at: NOW, minutes: 12 };
  const first = addActivity(state, "input", options);
  const repeated = addActivity(first, "input", options);
  assert.equal(state.events.length, 0);
  assert.equal(first.events.length, 1);
  assert.equal(repeated, first);
  assert.throws(() => addActivity(state, "made-up", options), /inconnue/);
});

test("progress separates an active-day streak from completion of all four pillars", () => {
  let state = createInitialState(DATE);
  for (let offset = -2; offset <= 0; offset += 1) {
    state = addActivity(state, "input", { id: `input-${offset}`, date: addDays(DATE, offset), minutes: 10, at: NOW });
  }
  state = addActivity(state, "shadowing", { date: DATE, minutes: 5, at: NOW });
  state = addActivity(state, "recall", { date: DATE, minutes: 5, reviews: 6, at: NOW });
  state = addActivity(state, "retelling", { date: DATE, minutes: 4, at: NOW });
  state.cards = [baseCard({ reviews: 9, interval: 25 })];
  const progress = summarizeProgress(state, DATE, NOW);
  assert.equal(progress.streak, 3);
  assert.equal(progress.longestStreak, 3);
  assert.equal(progress.activeDays, 3);
  assert.equal(progress.completeDays, 1);
  assert.equal(progress.today.complete, true);
  assert.equal(progress.today.minutes, 24);
  assert.equal(progress.today.reviews, 6);
  assert.equal(progress.totalMinutes, 44);
  assert.equal(progress.totalReviews, 9);
  assert.equal(progress.stableCount, 1);
});

test("streak survives an unfinished current day but breaks after a missing full day", () => {
  let state = createInitialState(DATE);
  state = addActivity(state, "input", { date: addDays(DATE, -2), at: NOW, minutes: 5 });
  state = addActivity(state, "input", { date: addDays(DATE, -1), at: NOW, minutes: 5 });
  assert.equal(summarizeProgress(state, DATE, NOW).streak, 2);
  assert.equal(summarizeProgress(state, addDays(DATE, 1), NOW).streak, 0);
  assert.equal(summarizeProgress(state, addDays(DATE, 1), NOW).longestStreak, 2);
});

test("future, incomplete, and invalid activity records cannot inflate today's progress", () => {
  const state = createInitialState(DATE);
  state.events = [
    { id: "future", type: "input", date: addDays(DATE, 1), minutes: 20, completed: true },
    { id: "unfinished", type: "retelling", date: DATE, minutes: 5, completed: false },
    { id: "bad-date", type: "shadowing", date: "invalid", minutes: 5 },
    { id: "bad-kind", type: "unrelated", date: DATE, minutes: 5 },
  ];
  const progress = summarizeProgress(state, DATE, NOW);
  assert.equal(progress.totalMinutes, 0);
  assert.equal(progress.activeDays, 0);
  assert.deepEqual(progress.today.completedPillars, []);
});

test("removing a flashcard does not erase its logged recall work from progress", () => {
  let state = createInitialState(DATE);
  state.cards = [baseCard({ reviews: 2 })];
  state = addActivity(state, "recall", { id: "review-one", cardId: "card-1", reviews: 1, date: DATE, at: NOW });
  state = addActivity(state, "recall", { id: "review-two", cardId: "card-1", reviews: 1, date: DATE, at: NOW });
  assert.equal(summarizeProgress(state, DATE, NOW).totalReviews, 2);
  state = { ...state, cards: [] };
  assert.equal(summarizeProgress(state, DATE, NOW).totalReviews, 2);
});
