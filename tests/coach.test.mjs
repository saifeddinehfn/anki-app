import test from "node:test";
import assert from "node:assert/strict";
import {
  buildChatGPTPrompt, validateLesson, parseLessonImport, validateCoachRequest,
  validateCoachResponse, consumeCoachQuota, coachDayKey, COACH_BODY_LIMIT,
  COACH_RESPONSE_SCHEMA, DEFAULT_COACH_MODEL,
} from "../lib/coach.mjs";
import worker, { handleCoach, coachAvailable, tokenMatches, CoachLimits } from "../worker/index.mjs";
import { LESSONS } from "../lib/lessons.mjs";

const NOW = Date.parse("2026-12-04T12:00:00Z");
const ORIGIN = "https://learn-french.example";
const TOKEN = "test-owner-token-for-unit-tests-only";
const KEY = "sk-not-a-real-openai-key";
const lesson = LESSONS.find(item => item.level === "A2");
const lessonResult = { type: "lesson", lesson, feedback: null, explanation: null };
const requestData = { mode: "lesson", level: "A2", topic: "Au café", arabicHelp: true };

function request(data = requestData, extra = {}) {
  return new Request(`${ORIGIN}/api/coach`, {
    method: "POST", headers: { "content-type": "application/json", origin: ORIGIN, authorization: `Bearer ${TOKEN}`, ...extra.headers },
    body: typeof data === "string" ? data : JSON.stringify(data),
  });
}

function environment(quotaFetch) {
  const calls = { quota: 0 };
  return {
    env: {
      OPENAI_API_KEY: KEY, COACH_ACCESS_TOKEN: TOKEN,
      COACH_LIMITS: {
        idFromName(name) { assert.equal(name, "owner"); return "owner-id"; },
        get(id) {
          assert.equal(id, "owner-id");
          return { async fetch(req) { calls.quota += 1; return quotaFetch ? quotaFetch(req) : Response.json({ allowed: true, remainingToday: 19 }); } };
        },
      },
    }, calls,
  };
}

const openaiResult = (value = lessonResult, extra = {}) => Response.json({
  status: "completed", output: [{ type: "message", content: [{ type: "output_text", text: JSON.stringify(value) }] }], ...extra,
});

test("all authored lessons satisfy the import contract used by the coach", () => {
  assert.equal(LESSONS.length, 25);
  for (const item of LESSONS) assert.equal(validateLesson(item).id, item.id);
});

test("lesson import accepts direct, wrapped, and fenced JSON without executing content", () => {
  assert.deepEqual(parseLessonImport(JSON.stringify(lesson)), validateLesson(lesson));
  assert.deepEqual(parseLessonImport(`\`\`\`json\n${JSON.stringify({ lesson })}\n\`\`\``), validateLesson(lesson));
  assert.throws(() => parseLessonImport("Here is your lesson: {}"), /uniquement/);
  assert.throws(() => parseLessonImport("x".repeat(65 * 1024)), /64 Ko/);
  assert.throws(() => validateLesson({ ...lesson, passage: [] }), /Passage/);
  assert.throws(() => validateLesson({ ...lesson, questions: [{ ...lesson.questions[0], answerIndex: 9 }] }), /indice/);
});

test("coach requests constrain modes, levels, text sizes, and optional lesson context", () => {
  assert.equal(validateCoachRequest(requestData).topic, "Au café");
  assert.equal(validateCoachRequest({ ...requestData, lesson }).lesson.id, lesson.id);
  assert.throws(() => validateCoachRequest({ ...requestData, level: "C2" }), /Niveau/);
  assert.throws(() => validateCoachRequest({ ...requestData, mode: "tools" }), /Choisissez/);
  assert.throws(() => validateCoachRequest({ ...requestData, topic: "x".repeat(301) }), /Thème/);
  assert.throws(() => validateCoachRequest({ ...requestData, text: "x".repeat(4001) }), /texte/);
  assert.throws(() => validateCoachRequest({ ...requestData, mode: "feedback", text: " " }), /texte/);
  assert.throws(() => validateCoachRequest({ ...requestData, arabicHelp: "yes" }), /langue/);
});

test("coach response validation rejects mismatched, ambiguous, and malformed responses", () => {
  assert.equal(validateCoachResponse(lessonResult, "lesson").lesson.level, "A2");
  assert.throws(() => validateCoachResponse(lessonResult, "feedback"), /autre type/);
  assert.throws(() => validateCoachResponse({ ...lessonResult, explanation: {} }, "lesson"), /incohérente/);
  assert.throws(() => validateCoachResponse({ type: "feedback", feedback: {} }, "feedback"), /corrigée/);
  const explained = validateCoachResponse({ type: "explanation", lesson: null, feedback: null, explanation: { meaningAr: "سعيد", simpleFrench: "Je suis content.", example: "Je suis content de te voir." } }, "explain");
  assert.equal(explained.type, "explanation");
});

test("all generated JSON-schema objects forbid undeclared fields and require each field", () => {
  function visit(schema) {
    if (schema.type === "object") {
      assert.equal(schema.additionalProperties, false);
      assert.deepEqual(schema.required, Object.keys(schema.properties));
      for (const child of Object.values(schema.properties)) visit(child);
    }
    if (schema.items) visit(schema.items);
    if (schema.anyOf) schema.anyOf.forEach(visit);
  }
  visit(COACH_RESPONSE_SCHEMA);
});

test("ChatGPT bridge includes the learner's level, four modes, Arabic assistance, and importable lesson contract", () => {
  const prompt = buildChatGPTPrompt({ level: "A2", topic: "Acheter un billet", arabicHelp: true });
  assert.match(prompt, /400 jours/);
  assert.match(prompt, /une heure en semaine/);
  assert.match(prompt, /quatre heures le week-end/);
  assert.match(prompt, /arabe standard/);
  assert.match(prompt, /Shadowing/);
  assert.match(prompt, /Sentence mining/);
  assert.match(prompt, /Reformulation/);
  assert.match(prompt, /thinkingPrompt/);
  assert.match(prompt, /EXACTEMENT 6/);
  assert.doesNotMatch(prompt, /sk-/);
  const feedback = buildChatGPTPrompt({ mode: "feedback", text: "Hier, je vais au marché.", lesson });
  assert.match(feedback, /Hier, je vais au marché/);
  assert.match(feedback, /au maximum trois erreurs/);
  assert.match(feedback, /Ne donne pas de score de prononciation/);
  assert.match(buildChatGPTPrompt({ mode: "explain", text: "Ça me va", arabicHelp: false }), /français simple/);
});

test("quota permits only three requests in a rolling minute", () => {
  let state;
  for (let i = 0; i < 3; i += 1) {
    const result = consumeCoachQuota(state, NOW + i * 1_000);
    assert.equal(result.allowed, true);
    state = result.state;
  }
  const blocked = consumeCoachQuota(state, NOW + 59_999);
  assert.equal(blocked.allowed, false);
  assert.equal(blocked.reason, "minute");
  assert.equal(blocked.retryAfter, 1);
  assert.equal(consumeCoachQuota(state, NOW + 60_000).allowed, true);
});

test("quota permits twenty requests per Casablanca day and resets after local midnight", () => {
  let state;
  for (let i = 0; i < 20; i += 1) {
    const result = consumeCoachQuota(state, NOW + i * 61_000);
    assert.equal(result.allowed, true);
    state = result.state;
  }
  const blocked = consumeCoachQuota(state, NOW + 21 * 61_000);
  assert.equal(blocked.allowed, false);
  assert.equal(blocked.reason, "day");
  assert.ok(blocked.retryAfter > 0 && blocked.retryAfter <= 27 * 3600);
  const tomorrow = NOW + 24 * 3600_000;
  assert.notEqual(coachDayKey(tomorrow), state.date);
  assert.equal(consumeCoachQuota(state, tomorrow).allowed, true);
  assert.equal(consumeCoachQuota(state, tomorrow).state.count, 1);
});

test("corrupt same-day quota state fails closed and rolling quota spans a date boundary", () => {
  assert.equal(consumeCoachQuota({ date: coachDayKey(NOW), count: "bad", recent: [] }, NOW).allowed, false);
  const now = Date.parse("2026-12-05T00:00:01Z");
  const previous = { date: "2026-12-04", count: 3, recent: [now - 5_000, now - 4_000, now - 3_000] };
  assert.equal(consumeCoachQuota(previous, now).allowed, false);
  assert.equal(consumeCoachQuota(previous, now).reason, "minute");
});

test("constant-sized token comparison accepts exact matches and rejects changed tokens", async () => {
  assert.equal(await tokenMatches(TOKEN, TOKEN), true);
  assert.equal(await tokenMatches(`${TOKEN}x`, TOKEN), false);
  assert.equal(await tokenMatches(TOKEN.replace("owner", "other"), TOKEN), false);
  assert.equal(await tokenMatches("x".repeat(513), TOKEN), false);
});

test("coach status requires API key, long owner token, and rate-limit binding without exposing secrets", async () => {
  const { env } = environment();
  assert.equal(coachAvailable(env), true);
  for (const field of ["OPENAI_API_KEY", "COACH_ACCESS_TOKEN", "COACH_LIMITS"]) assert.equal(coachAvailable({ ...env, [field]: undefined }), false);
  assert.equal(coachAvailable({ ...env, COACH_ACCESS_TOKEN: "short" }), false);
  assert.equal(coachAvailable({ ...env, COACH_ACCESS_TOKEN: "x".repeat(513) }), false);
  const response = await handleCoach(new Request(`${ORIGIN}/api/coach/status`), env);
  assert.deepEqual(await response.json(), { available: true });
  assert.equal(response.headers.get("cache-control"), "no-store");
});

test("same-origin and bearer checks reject requests before quota or OpenAI calls", async () => {
  const { env, calls } = environment();
  const noFetch = () => { assert.fail("OpenAI should not be called"); };
  assert.equal((await handleCoach(request(requestData, { headers: { origin: "https://learn-french.example.attacker.test" } }), env, noFetch)).status, 403);
  assert.equal((await handleCoach(request(requestData, { headers: { origin: "" } }), env, noFetch)).status, 403);
  assert.equal((await handleCoach(request(requestData, { headers: { authorization: "Bearer wrong" } }), env, noFetch)).status, 401);
  assert.equal(calls.quota, 0);
});

test("missing limits binding cannot leave an unmetered API endpoint available", async () => {
  const { env } = environment();
  delete env.COACH_LIMITS;
  const response = await handleCoach(request(), env, () => assert.fail("OpenAI should not be called"));
  assert.equal(response.status, 503);
  assert.equal((await response.json()).error.code, "not_configured");
});

test("invalid JSON, body type, and oversized streamed bodies never consume quota", async () => {
  const { env, calls } = environment();
  const noFetch = () => assert.fail("OpenAI should not be called");
  assert.equal((await handleCoach(request("{bad"), env, noFetch)).status, 400);
  assert.equal((await handleCoach(request(requestData, { headers: { "content-type": "text/plain" } }), env, noFetch)).status, 415);
  assert.equal((await handleCoach(request({ ...requestData, text: "x".repeat(4001) }), env, noFetch)).status, 400);
  assert.equal((await handleCoach(request("x".repeat(COACH_BODY_LIMIT + 1), { headers: { "content-length": "1" } }), env, noFetch)).status, 413);
  assert.equal((await handleCoach(request(requestData, { headers: { "content-length": String(COACH_BODY_LIMIT + 1) } }), env, noFetch)).status, 413);
  assert.equal(calls.quota, 0);
});

test("upstream request uses server-side key, strict schema, bounded output, no storage, and a timer signal", async () => {
  const { env, calls } = environment();
  let observed;
  const response = await handleCoach(request(), env, async (url, options) => {
    observed = { url, options, body: JSON.parse(options.body) };
    return openaiResult();
  });
  assert.equal(response.status, 200);
  assert.equal(calls.quota, 1);
  assert.equal(observed.url, "https://api.openai.com/v1/responses");
  assert.equal(observed.options.headers.Authorization, `Bearer ${KEY}`);
  assert.equal(observed.body.model, DEFAULT_COACH_MODEL);
  assert.equal(observed.body.store, false);
  assert.equal(observed.body.max_output_tokens, 5000);
  assert.equal(observed.body.reasoning.effort, "low");
  assert.equal(observed.body.text.format.strict, true);
  assert.ok(observed.options.signal instanceof AbortSignal);
  const text = await response.text();
  assert.doesNotMatch(text, new RegExp(KEY));
  assert.doesNotMatch(text, new RegExp(TOKEN));
  assert.equal(JSON.parse(text).lesson.id, lesson.id);
});

test("quota denials and storage failures fail closed before the paid upstream call", async () => {
  let env = environment(() => Response.json({ allowed: false, reason: "day", retryAfter: 400 }, { status: 429 })).env;
  let result = await handleCoach(request(), env, () => assert.fail("OpenAI should not be called"));
  assert.equal(result.status, 429);
  assert.equal(result.headers.get("retry-after"), "400");
  env = environment(() => { throw new Error("storage failure"); }).env;
  result = await handleCoach(request(), env, () => assert.fail("OpenAI should not be called"));
  assert.equal(result.status, 503);
  env = environment(() => Response.json({ unexpected: true })).env;
  result = await handleCoach(request(), env, () => assert.fail("OpenAI should not be called"));
  assert.equal(result.status, 503);
});

test("upstream refusals, incomplete output, malformed JSON, and wrong levels are handled without saving content", async () => {
  const { env } = environment();
  const refused = await handleCoach(request(), env, async () => Response.json({ status: "completed", output: [{ content: [{ type: "refusal", refusal: "not returned to user" }] }] }));
  assert.equal(refused.status, 422);
  assert.equal((await refused.json()).error.code, "refused");
  const incomplete = await handleCoach(request(), env, async () => openaiResult(lessonResult, { status: "incomplete" }));
  assert.equal((await incomplete.json()).error.code, "incomplete");
  const invalid = await handleCoach(request(), env, async () => Response.json({ status: "completed", output: [{ content: [{ type: "output_text", text: "{invalid" }] }] }));
  assert.equal((await invalid.json()).error.code, "invalid_response");
  const wrongLevel = await handleCoach(request(), env, async () => openaiResult({ ...lessonResult, lesson: { ...lesson, level: "C1" } }));
  assert.equal((await wrongLevel.json()).error.code, "invalid_response");
});

test("provider errors and timeouts never expose upstream diagnostics or credentials", async () => {
  const { env } = environment();
  const result = await handleCoach(request(), env, async () => Response.json({ error: { message: `bad key ${KEY} ${TOKEN}` } }, { status: 401 }));
  assert.equal(result.status, 502);
  const message = await result.text();
  assert.doesNotMatch(message, new RegExp(KEY));
  assert.doesNotMatch(message, new RegExp(TOKEN));
  const timeout = await handleCoach(request(), env, async () => { throw new DOMException("Aborted", "AbortError"); });
  assert.equal(timeout.status, 504);
});

test("Durable Object serializes quota writes so concurrent requests cannot bypass the cap", async () => {
  const data = new Map();
  let pending = Promise.resolve();
  const storage = {
    async get(key) { return structuredClone(data.get(key)); },
    async put(key, value) { data.set(key, structuredClone(value)); },
    transaction(callback) {
      const next = pending.then(() => callback(storage));
      pending = next.catch(() => {});
      return next;
    },
  };
  const instance = new CoachLimits({ storage });
  instance.now = () => NOW;
  const responses = await Promise.all(Array.from({ length: 8 }, () => instance.fetch(new Request("https://coach-limits.internal/consume", { method: "POST" }))));
  assert.equal(responses.filter(response => response.status === 200).length, 3);
  assert.equal(responses.filter(response => response.status === 429).length, 5);
  assert.equal(data.get("quota").count, 3);
});

test("Worker preserves the existing static asset handler outside its exact API routes", async () => {
  let assetRequests = 0;
  const env = { ASSETS: { fetch(req) { assetRequests += 1; return new Response(`Asset ${new URL(req.url).pathname}`); } } };
  assert.equal(await (await worker.fetch(new Request(`${ORIGIN}/`), env)).text(), "Asset /");
  assert.equal(assetRequests, 1);
  const status = await worker.fetch(new Request(`${ORIGIN}/api/coach/status`), env);
  assert.deepEqual(await status.json(), { available: false });
  assert.equal((await worker.fetch(new Request(`${ORIGIN}/api/coach/unknown`), env)).status, 404);
  assert.equal((await worker.fetch(new Request(`${ORIGIN}/api/coach`), env)).status, 405);
  assert.equal(assetRequests, 1);
});
