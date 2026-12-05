/**
 * Browser-independent learning data and scheduling.
 * The schedule is SM-2 inspired; it is not Anki's FSRS algorithm.
 * CEFR stages describe a study plan, never a proficiency certification.
 */

export const STORAGE_KEY = "learn-french-v2";
export const LEGACY_KEY = "saif-flash-cards-v1";
export const SCHEMA_VERSION = 2;
export const LEVELS = Object.freeze(["A1", "A2", "B1", "B2", "C1"]);
export const PILLARS = Object.freeze(["input", "shadowing", "recall", "retelling"]);
export const DAY_MS = 86_400_000;
export const MAX_BACKUP_BYTES = 8 * 1024 * 1024;
export const MAX_CARDS = 20_000;
const MAX_EVENTS = 50_000;
const MAX_JOURNAL = 5_000;
const MAX_SESSIONS = 5_000;
const MAX_TIMESTAMP = 8_640_000_000_000_000;
const RATINGS = ["again", "hard", "good", "easy"];
const PLAN_WEIGHTS = [55, 75, 120, 95, 70];
const PLAN_TITLES = {
  A1: ["Les bases du quotidien", "أساسيات الحياة اليومية"],
  A2: ["Se débrouiller en français", "التواصل في المواقف المألوفة"],
  B1: ["Raconter et échanger", "السرد وتبادل الأفكار"],
  B2: ["Expliquer et argumenter", "الشرح وبناء الحجج"],
  C1: ["Nuancer et approfondir", "الدقة والتعمق في التعبير"],
};

const ownObject = value => !!value && typeof value === "object" && !Array.isArray(value);
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const finite = (value, fallback = 0) => typeof value === "number" && Number.isFinite(value) ? value : fallback;
const count = (value, max = 1_000_000) => Math.floor(clamp(finite(value), 0, max));
const cleanText = (value, max = 8_000) => typeof value === "string" ? value.trim().slice(0, max) : "";
const validLevel = (value, fallback = "A1") => LEVELS.includes(value) ? value : fallback;

function safeSourceUrl(value) {
  const text = cleanText(value, 1_000);
  if (!text) return "";
  try {
    const url = new URL(text);
    return ["https:", "http:"].includes(url.protocol) ? url.href : "";
  } catch { return ""; }
}

export function isDateKey(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  if (year < 1000 || year > 9999) return false;
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

/** A calendar day in the learner's time zone, including Morocco's clock changes. */
export function dayKey(now = Date.now(), timezone = "Africa/Casablanca") {
  const date = now instanceof Date ? now : new Date(now);
  if (!Number.isFinite(date.getTime())) throw new Error("Date invalide.");
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: timezone, year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(date);
  const value = type => parts.find(part => part.type === type)?.value;
  return `${value("year")}-${value("month")}-${value("day")}`;
}

function dayOrdinal(date) {
  if (!isDateKey(date)) throw new Error("La date doit avoir le format AAAA-MM-JJ.");
  return Math.floor(Date.parse(`${date}T00:00:00Z`) / DAY_MS);
}

export function addDays(date, days) {
  return new Date((dayOrdinal(date) + Math.trunc(finite(days))) * DAY_MS).toISOString().slice(0, 10);
}

export function createInitialState(nowDate = dayKey()) {
  if (!isDateKey(nowDate)) throw new Error("Date de début invalide.");
  return {
    version: SCHEMA_VERSION,
    profile: {
      level: "A2", startLevel: "A2", dailyMinutes: 60, weekendMinutes: 180, planRevision: 3,
      weekendDays: [0, 6], foundationDays: 40, startDate: nowDate,
      goalDays: 400, arabicHelp: true, onboarded: false, newCardsPerDay: 10,
      speechRate: 0.85, voiceURI: "",
    },
    cards: [], events: [], journal: [], sessions: [], savedSentenceIds: [],
  };
}

function stableHash(value) {
  let hash = 2_166_136_261;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16_777_619);
  }
  return (hash >>> 0).toString(36);
}

function makeId() {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  return `card-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
}

function timestamp(value, fallback) {
  const number = typeof value === "number" ? value : NaN;
  return Number.isFinite(number) && number >= 0 && number <= MAX_TIMESTAMP ? number : fallback;
}

/** Create a card from French front + meaning/back, optionally carrying source provenance. */
export function createCard(fields, now = Date.now()) {
  if (!ownObject(fields)) throw new Error("Carte invalide.");
  for (const [key, limit, label] of [["front", 3_000, "La phrase"], ["back", 5_000, "Le sens"], ["notes", 8_000, "La remarque"]]) {
    if (typeof fields[key] === "string" && fields[key].trim().length > limit) {
      throw new Error(`${label} dépasse ${limit} caractères. Choisissez un extrait plus court pour votre carte.`);
    }
  }
  const front = cleanText(fields.front, 3_000);
  const back = cleanText(fields.back, 5_000);
  if (!front || !back) throw new Error("Chaque carte doit contenir une phrase et son sens.");
  const safeNow = timestamp(now, Date.now());
  return {
    id: cleanText(fields.id, 160) || makeId(),
    front, back, notes: cleanText(fields.notes),
    level: validLevel(fields.level),
    sourceId: fields.sourceId == null ? null : cleanText(String(fields.sourceId), 160),
    sourceUrl: safeSourceUrl(fields.sourceUrl),
    sourceAuthor: cleanText(fields.sourceAuthor, 200),
    deck: cleanText(fields.deck, 100),
    dueAt: timestamp(fields.dueAt, safeNow),
    createdAt: timestamp(fields.createdAt, safeNow),
    lastReviewedAt: timestamp(fields.lastReviewedAt, null),
    interval: clamp(finite(fields.interval), 0, 3_650),
    ease: clamp(finite(fields.ease, 2.5), 1.3, 3.5),
    reviews: count(fields.reviews), lapses: count(fields.lapses),
    lastLevel: cleanText(fields.lastLevel, 40) || null,
    lastRating: RATINGS.includes(fields.lastRating) ? fields.lastRating : null,
    suspended: fields.suspended === true,
  };
}

export function cardFingerprint(card) {
  const normalize = text => text.normalize("NFKC").replace(/\s+/g, " ").trim().toLocaleLowerCase("fr");
  return `${normalize(card.front)}\u0000${normalize(card.back)}`;
}

/** Exact French/meaning duplicates are merged; distinct meanings remain distinct cards. */
export function deduplicateCards(cards, now = Date.now()) {
  if (!Array.isArray(cards)) throw new Error("Liste de cartes invalide.");
  if (cards.length > MAX_CARDS) throw new Error(`Un fichier peut contenir au maximum ${MAX_CARDS} cartes.`);
  const byContent = new Map();
  const usedIds = new Set();
  cards.forEach((item, index) => {
    if (!ownObject(item)) throw new Error(`La carte ${index + 1} est invalide.`);
    const initialId = cleanText(item.id, 160) || `import-${stableHash(`${item.front}\u0000${item.back}`)}`;
    let card = createCard({ ...item, id: initialId }, now);
    const fingerprint = cardFingerprint(card);
    const previous = byContent.get(fingerprint);
    if (previous) {
      // Retain the more recently reviewed version instead of resetting its learning history.
      const score = value => [value.lastReviewedAt ?? 0, value.reviews];
      const a = score(previous), b = score(card);
      if (b[0] > a[0] || (b[0] === a[0] && b[1] > a[1])) {
        byContent.set(fingerprint, { ...card, id: previous.id });
      }
      return;
    }
    if (usedIds.has(card.id)) {
      const prefix = `${card.id.slice(0, 130)}-${stableHash(fingerprint)}`;
      let suffix = index;
      let repaired = `${prefix}-${suffix}`;
      while (usedIds.has(repaired)) { suffix += 1; repaired = `${prefix}-${suffix}`; }
      card = { ...card, id: repaired };
    }
    usedIds.add(card.id);
    byContent.set(fingerprint, card);
  });
  return [...byContent.values()];
}

/** Legacy migration is deterministic and never writes to or deletes the legacy key. */
export function migrateLegacyCards(array, now = Date.now()) {
  if (!Array.isArray(array)) throw new Error("L'ancienne sauvegarde doit contenir une liste de cartes.");
  return deduplicateCards(array, now);
}

export function computeDue(cards, now = Date.now()) {
  const time = timestamp(now, Date.now());
  return (Array.isArray(cards) ? cards : [])
    .filter(card => ownObject(card) && !card.suspended && timestamp(card.dueAt, 0) <= time)
    .slice()
    .sort((a, b) => timestamp(a.dueAt, 0) - timestamp(b.dueAt, 0) || timestamp(a.createdAt, 0) - timestamp(b.createdAt, 0));
}

/**
 * Again: retry after 10 minutes. Hard: slower growth. Good/Easy: expanding intervals.
 * Interval is in days and may be fractional for a learning step. No mutation occurs.
 */
export function scheduleReview(card, rating, now = Date.now()) {
  if (!RATINGS.includes(rating)) throw new Error("Évaluation de révision inconnue.");
  const current = createCard(card, now);
  const time = timestamp(now, Date.now());
  const previous = current.interval;
  let ease = current.ease;
  let interval;
  let lapses = current.lapses;
  if (rating === "again") {
    interval = 10 / (24 * 60);
    ease = Math.max(1.3, ease - 0.2);
    lapses += 1;
  } else if (rating === "hard") {
    interval = previous < 1 ? 1 : Math.max(previous + 1, Math.round(previous * 1.2));
    ease = Math.max(1.3, ease - 0.15);
  } else if (rating === "good") {
    interval = previous < 1 ? 1 : previous < 3 ? 3 : Math.max(previous + 1, Math.round(previous * ease));
  } else {
    ease = Math.min(3.5, ease + 0.15);
    interval = previous < 1 ? 4 : Math.max(4, previous + 2, Math.round(previous * ease * 1.3));
  }
  interval = Math.min(3_650, interval);
  return {
    ...current, interval, ease, lapses,
    reviews: current.reviews + 1,
    lastReviewedAt: time,
    dueAt: Math.min(MAX_TIMESTAMP, time + Math.round(interval * DAY_MS)),
    lastRating: rating,
    lastLevel: { again: "À revoir", hard: "Difficile", good: "Bien", easy: "Facile" }[rating],
  };
}

export function reviewPreview(card, now = Date.now()) {
  return Object.fromEntries(RATINGS.map(rating => {
    const next = scheduleReview(card, rating, now);
    return [rating, { dueAt: next.dueAt, interval: next.interval, label: rating === "again" ? "10 min" : `${Math.round(next.interval)} j` }];
  }));
}

function sanitizeProfile(value, today) {
  const base = createInitialState(today).profile;
  const profile = ownObject(value) ? value : {};
  const level = validLevel(profile.level, base.level);
  const startLevel = validLevel(profile.startLevel, level);
  const goalDays = Math.round(clamp(finite(profile.goalDays, 400), 30, 1_460));
  const followingStages = LEVELS.length - LEVELS.indexOf(startLevel);
  const weekendDays = Array.isArray(profile.weekendDays)
    ? [...new Set(profile.weekendDays.filter(day => Number.isInteger(day) && day >= 0 && day <= 6))].sort()
    : base.weekendDays;
  return {
    ...base,
    level,
    startLevel,
    startDate: isDateKey(profile.startDate) ? profile.startDate : today,
    goalDays,
    dailyMinutes: Math.round(clamp(finite(profile.dailyMinutes, 60), 10, 480)),
    // One-time migration of the old 4 h weekend default to the learner's requested 3 h.
    // An explicit planRevision=3 preserves later manual choices, including 4 h.
    weekendMinutes: Math.round(clamp(
      Number(profile.planRevision) === 3 ? finite(profile.weekendMinutes, 180)
        : profile.weekendMinutes === 240 ? 180 : finite(profile.weekendMinutes, 180),
      10, 480,
    )),
    planRevision: 3,
    weekendDays,
    foundationDays: Math.round(clamp(finite(profile.foundationDays, 40), 0, Math.min(120, goalDays - followingStages))),
    newCardsPerDay: Math.round(clamp(finite(profile.newCardsPerDay, 10), 0, 50)),
    arabicHelp: profile.arabicHelp !== false,
    onboarded: profile.onboarded === true,
    speechRate: Math.round(clamp(finite(profile.speechRate, 0.85), 0.5, 1.2) * 100) / 100,
    voiceURI: cleanText(profile.voiceURI, 300),
  };
}

function cloneBounded(value, depth = 0) {
  if (depth > 5) return null;
  if (value === null || typeof value === "boolean") return value;
  if (typeof value === "string") return value.slice(0, 20_000);
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  if (Array.isArray(value)) return value.slice(0, 200).map(item => cloneBounded(item, depth + 1));
  if (ownObject(value)) {
    const result = {};
    for (const [key, item] of Object.entries(value).slice(0, 80)) {
      if (["__proto__", "constructor", "prototype"].includes(key)) continue;
      result[key] = cloneBounded(item, depth + 1);
    }
    return result;
  }
  return null;
}

function normalizePillar(value) {
  return value === "review" ? "recall" : PILLARS.includes(value) ? value : null;
}

function sanitizeEvents(events, today) {
  if (events == null) return [];
  if (!Array.isArray(events) || events.length > MAX_EVENTS) throw new Error("Historique d'activités invalide ou trop volumineux.");
  const seen = new Set();
  return events.flatMap((event, index) => {
    if (!ownObject(event)) return [];
    const type = normalizePillar(event.type ?? event.kind);
    if (!type) return [];
    const date = isDateKey(event.date) ? event.date : event.at != null ? dayKey(timestamp(event.at, Date.now())) : today;
    const id = cleanText(event.id, 160) || `event-${date}-${type}-${index}`;
    if (seen.has(id)) return [];
    seen.add(id);
    return [{
      ...cloneBounded(event), id, type, date,
      minutes: Math.round(clamp(finite(event.minutes), 0, 360) * 100) / 100,
      reviews: count(event.reviews ?? event.reviewCount, 5_000),
      completed: event.completed !== false,
      at: timestamp(event.at, Date.parse(`${date}T12:00:00Z`)),
    }];
  });
}

function sanitizeRecords(value, name, max) {
  if (value == null) return [];
  if (!Array.isArray(value) || value.length > max) throw new Error(`${name} invalide ou trop volumineux.`);
  const seen = new Set();
  return value.flatMap((item, index) => {
    if (!ownObject(item)) return [];
    const record = cloneBounded(item);
    const id = cleanText(record.id, 160) || `record-${index}-${stableHash(JSON.stringify(record))}`;
    if (seen.has(id)) return [];
    seen.add(id);
    return [{ ...record, id }];
  });
}

/** Import validation is all-or-nothing for cards; malformed records cannot erase existing data. */
export function validateImport(parsed, now = Date.now()) {
  const today = dayKey(now);
  let encoded;
  try { encoded = JSON.stringify(parsed); } catch { throw new Error("Le fichier de sauvegarde est illisible."); }
  if (!encoded || new TextEncoder().encode(encoded).byteLength > MAX_BACKUP_BYTES) throw new Error("La sauvegarde dépasse la limite de 8 Mo.");
  if (Array.isArray(parsed)) {
    const state = createInitialState(today);
    state.cards = migrateLegacyCards(parsed, now);
    return { state, kind: "legacy", warnings: state.cards.length < parsed.length ? ["Les cartes identiques ont été regroupées."] : [] };
  }
  if (!ownObject(parsed)) throw new Error("Format de sauvegarde invalide.");
  const data = ownObject(parsed.state) ? parsed.state : parsed;
  if (data.version !== SCHEMA_VERSION) throw new Error("Cette version de sauvegarde n'est pas prise en charge.");
  if (!Array.isArray(data.cards)) throw new Error("La sauvegarde ne contient pas de liste de cartes valide.");
  const cards = deduplicateCards(data.cards, now);
  const ids = data.savedSentenceIds ?? [];
  if (!Array.isArray(ids) || ids.length > MAX_CARDS) throw new Error("Liste de phrases enregistrées invalide.");
  const state = {
    version: SCHEMA_VERSION,
    profile: sanitizeProfile(data.profile, today),
    cards,
    events: sanitizeEvents(data.events, today),
    journal: sanitizeRecords(data.journal, "Journal", MAX_JOURNAL),
    sessions: sanitizeRecords(data.sessions, "Séances", MAX_SESSIONS),
    savedSentenceIds: [...new Set(ids.filter(id => typeof id === "string" || typeof id === "number").map(id => String(id).slice(0, 160)))],
  };
  return { state, kind: "backup", warnings: cards.length < data.cards.length ? ["Les cartes identiques ont été regroupées."] : [] };
}

/**
 * Read-only parse helper. The caller decides when to write and should keep a copy of invalid raw data.
 * An invalid current save falls back to the legacy save, without modifying either input.
 */
export function parseState(raw, legacyRaw = null, now = Date.now()) {
  const warnings = [];
  if (raw != null && raw !== "") {
    try {
      if (typeof raw === "string" && raw.length > MAX_BACKUP_BYTES) throw new Error("Sauvegarde trop volumineuse.");
      const parsed = typeof raw === "string" ? JSON.parse(raw) : raw;
      const imported = validateImport(parsed, now);
      return { state: imported.state, recovered: imported.kind === "legacy", warnings: imported.warnings };
    } catch (error) {
      warnings.push(`La sauvegarde actuelle n'a pas pu être chargée : ${error.message}`);
    }
  }
  if (legacyRaw != null && legacyRaw !== "") {
    try {
      if (typeof legacyRaw === "string" && legacyRaw.length > MAX_BACKUP_BYTES) throw new Error("Ancienne sauvegarde trop volumineuse.");
      const parsed = typeof legacyRaw === "string" ? JSON.parse(legacyRaw) : legacyRaw;
      if (!Array.isArray(parsed)) throw new Error("Format de l'ancienne sauvegarde invalide.");
      const imported = validateImport(parsed, now);
      return {
        state: imported.state, recovered: true,
        warnings: [...warnings, ...imported.warnings, "Vos anciennes cartes ont été récupérées. La sauvegarde d'origine est conservée."],
      };
    } catch (error) {
      warnings.push(`L'ancienne sauvegarde n'a pas pu être chargée : ${error.message}`);
    }
  }
  return { state: createInitialState(dayKey(now)), recovered: warnings.length > 0, warnings };
}

/** Merge card imports explicitly, without replacing the learner's profile or learning log. */
export function mergeImportedCards(state, incomingCards, now = Date.now()) {
  return { ...state, cards: deduplicateCards([...(state.cards ?? []), ...incomingCards], now) };
}

export function addActivity(state, type, options = {}) {
  const pillar = normalizePillar(type);
  if (!pillar) throw new Error("Activité inconnue.");
  if ((state.events?.length ?? 0) >= MAX_EVENTS) throw new Error("Exportez votre historique avant d'ajouter de nouvelles activités.");
  const at = timestamp(options.at, Date.now());
  const date = isDateKey(options.date) ? options.date : dayKey(at);
  const activity = sanitizeEvents([{
    ...options, id: options.id || makeId(), type: pillar, date, at,
    minutes: options.minutes ?? 0, completed: options.completed !== false,
  }], date)[0];
  if ((state.events ?? []).some(event => event.id === activity.id)) return state;
  return { ...state, events: [...(state.events ?? []), activity] };
}

/** Calendar plan only. Completing days is not evidence of CEFR attainment. */
export function planDay(state, date = dayKey()) {
  if (!isDateKey(date)) throw new Error("Date de planification invalide.");
  const profile = sanitizeProfile(state?.profile, date);
  const totalDays = profile.goalDays;
  const elapsedDays = Math.max(0, dayOrdinal(date) - dayOrdinal(profile.startDate));
  const day = Math.min(totalDays, elapsedDays + 1);
  const startIndex = LEVELS.indexOf(profile.startLevel);
  const levels = LEVELS.slice(startIndex);
  const weights = PLAN_WEIGHTS.slice(startIndex);
  const sum = weights.reduce((a, b) => a + b, 0);
  const foundationDays = profile.foundationDays;
  const remainingPlanDays = totalDays - foundationDays;
  let cursor = foundationDays + 1;
  const stages = levels.map((level, index) => {
    const available = totalDays - cursor + 1;
    const laterStages = levels.length - index - 1;
    const length = index === levels.length - 1 ? available : clamp(Math.round(remainingPlanDays * weights[index] / sum), 1, available - laterStages);
    const [titleFr, titleAr] = PLAN_TITLES[level];
    const stage = { level, titleFr, titleAr, startDay: cursor, endDay: cursor + length - 1 };
    cursor += length;
    return stage;
  });
  if (foundationDays > 0) {
    stages.unshift({
      id: "foundation", level: "A2", titleFr: "Consolider A1–A2", titleAr: "تثبيت أساسيات A1 وA2",
      startDay: 1, endDay: foundationDays, isFoundation: true,
    });
  }
  const weekday = new Date(`${date}T12:00:00Z`).getUTCDay();
  const isWeekend = profile.weekendDays.includes(weekday);
  const minutes = isWeekend ? profile.weekendMinutes : profile.dailyMinutes;
  let plannedMinutes = 0;
  for (let offset = 0; offset < totalDays; offset += 1) {
    const planWeekday = new Date((dayOrdinal(profile.startDate) + offset) * DAY_MS).getUTCDay();
    plannedMinutes += profile.weekendDays.includes(planWeekday) ? profile.weekendMinutes : profile.dailyMinutes;
  }
  const ratios = minutes >= 120 ? [55, 30, 40, 40, 15] : [20, 10, 15, 10, 5];
  const ratioTotal = ratios.reduce((sum, n) => sum + n, 0);
  const allocated = ratios.map(n => Math.floor(n * minutes / ratioTotal));
  const leftovers = ratios.map((n, i) => ({ i, fraction: n * minutes / ratioTotal - allocated[i] }))
    .sort((a, b) => b.fraction - a.fraction || a.i - b.i);
  const remainder = minutes - allocated.reduce((sum, n) => sum + n, 0);
  for (let index = 0; index < remainder; index++) allocated[leftovers[index].i]++;
  const activities = [
    { id: "input", titleFr: "Comprendre", titleAr: "الاستماع والفهم", minutes: allocated[0] },
    { id: "shadowing", titleFr: "Imiter", titleAr: "محاكاة النطق والإيقاع", minutes: allocated[1] },
    { id: "recall", titleFr: "Retenir", titleAr: "التذكر والمراجعة", minutes: allocated[2] },
    { id: "retelling", titleFr: "S'exprimer", titleAr: "التحدث بأسلوبك", minutes: allocated[3] },
    { id: "grammar", titleFr: "Grammaire", titleAr: "القواعد", minutes: allocated[4] },
  ];
  return {
    day, totalDays, elapsedDays, remainingDays: Math.max(0, totalDays - elapsedDays),
    progress: clamp(elapsedDays / totalDays, 0, 1),
    dailyMinutes: minutes, weekdayMinutes: profile.dailyMinutes, weekendMinutes: profile.weekendMinutes,
    weekendDays: profile.weekendDays, isWeekend, foundationDays,
    plannedMinutes, plannedHours: Math.round(plannedMinutes / 60 * 10) / 10,
    targetDate: addDays(profile.startDate, totalDays - 1),
    phase: stages.find(stage => day >= stage.startDay && day <= stage.endDay) ?? stages.at(-1),
    stages, activities, estimated: true, cefrCertified: false,
  };
}

export function summarizeProgress(state, date = dayKey(), now = Date.now()) {
  const todayOrdinal = dayOrdinal(date);
  const events = (Array.isArray(state?.events) ? state.events : []).filter(event =>
    ownObject(event) && normalizePillar(event.type ?? event.kind) && event.completed !== false && isDateKey(event.date) && dayOrdinal(event.date) <= todayOrdinal,
  );
  const dayMap = new Map();
  let totalMinutes = 0;
  let loggedReviews = 0;
  let reviewsToday = 0;
  let minutesToday = 0;
  for (const event of events) {
    const types = dayMap.get(event.date) ?? new Set();
    types.add(normalizePillar(event.type ?? event.kind));
    dayMap.set(event.date, types);
    const minutes = clamp(finite(event.minutes), 0, 360);
    const reviews = count(event.reviews ?? event.reviewCount ?? (event.cardId ? 1 : 0), 5_000);
    loggedReviews += reviews;
    totalMinutes += minutes;
    if (event.date === date) {
      minutesToday += minutes;
      reviewsToday += reviews;
    }
  }
  const days = [...dayMap.keys()].sort();
  const ordinalSet = new Set(days.map(dayOrdinal));
  let cursor = ordinalSet.has(todayOrdinal) ? todayOrdinal : todayOrdinal - 1;
  let streak = 0;
  while (ordinalSet.has(cursor)) { streak += 1; cursor -= 1; }
  let longestStreak = 0, running = 0, previous = null;
  for (const key of days) {
    const ordinal = dayOrdinal(key);
    running = previous !== null && ordinal === previous + 1 ? running + 1 : 1;
    longestStreak = Math.max(longestStreak, running);
    previous = ordinal;
  }
  const cards = Array.isArray(state?.cards) ? state.cards : [];
  const completedPillars = PILLARS.filter(type => dayMap.get(date)?.has(type));
  return {
    today: { completedPillars, minutes: Math.round(minutesToday * 100) / 100, reviews: reviewsToday, complete: completedPillars.length === PILLARS.length },
    streak, longestStreak, activeDays: days.length,
    completeDays: [...dayMap.values()].filter(types => types.size === PILLARS.length).length,
    totalMinutes: Math.round(totalMinutes * 100) / 100,
    // Legacy imports only had per-card counters. Logged reviews also retain work done on deleted cards.
    // Taking the larger total avoids counting the same legacy + logged review twice.
    totalReviews: Math.max(loggedReviews, cards.reduce((sum, card) => sum + count(card.reviews), 0)),
    cardCount: cards.length,
    dueCount: computeDue(cards, now).length,
    learningCount: cards.filter(card => !card.suspended && finite(card.interval) < 21).length,
    stableCount: cards.filter(card => !card.suspended && finite(card.interval) >= 21).length,
    activeDates: days,
  };
}
