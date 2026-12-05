import { handleTrainingApi } from "./training-api.mjs";
import {
  COACH_BODY_LIMIT, DEFAULT_COACH_MODEL, COACH_RESPONSE_SCHEMA, COACH_SYSTEM_PROMPT,
  validateCoachRequest, validateCoachResponse, consumeCoachQuota,
} from "../lib/coach.mjs";

const JSON_HEADERS = { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" };
const encoder = new TextEncoder();
const json = (data, status = 200, headers = {}) => new Response(JSON.stringify(data), { status, headers: { ...JSON_HEADERS, ...headers } });
const error = (code, message, status, headers) => json({ error: { code, message } }, status, headers);

export function coachAvailable(env) {
  return typeof env?.OPENAI_API_KEY === "string" && env.OPENAI_API_KEY.trim().length > 0
    && typeof env?.COACH_ACCESS_TOKEN === "string" && env.COACH_ACCESS_TOKEN.length >= 24 && env.COACH_ACCESS_TOKEN.length <= 512
    && typeof env?.COACH_LIMITS?.idFromName === "function" && typeof env?.COACH_LIMITS?.get === "function";
}

/** Fixed-size digests avoid content-dependent comparison of the bearer token. */
export async function tokenMatches(actual, expected) {
  if (typeof actual !== "string" || actual.length > 512 || typeof expected !== "string" || expected.length > 512) return false;
  const [left, right] = await Promise.all([
    crypto.subtle.digest("SHA-256", encoder.encode(actual)),
    crypto.subtle.digest("SHA-256", encoder.encode(expected)),
  ]);
  const a = new Uint8Array(left), b = new Uint8Array(right);
  let difference = 0;
  for (let index = 0; index < a.length; index += 1) difference |= a[index] ^ b[index];
  return difference === 0;
}

async function boundedJson(request) {
  const length = Number(request.headers.get("content-length") ?? 0);
  if (Number.isFinite(length) && length > COACH_BODY_LIMIT) throw Object.assign(new Error("Votre demande est trop longue."), { status: 413 });
  if (!(request.headers.get("content-type") ?? "").toLowerCase().startsWith("application/json")) throw Object.assign(new Error("Envoyez une demande JSON."), { status: 415 });
  const reader = request.body?.getReader();
  if (!reader) throw Object.assign(new Error("La demande est vide."), { status: 400 });
  let bytes = 0;
  const chunks = [];
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > COACH_BODY_LIMIT) {
        await reader.cancel();
        throw Object.assign(new Error("Votre demande est trop longue."), { status: 413 });
      }
      chunks.push(value);
    }
  } finally { reader.releaseLock(); }
  const all = new Uint8Array(bytes);
  let offset = 0;
  for (const chunk of chunks) { all.set(chunk, offset); offset += chunk.byteLength; }
  try { return JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(all)); }
  catch { throw Object.assign(new Error("La demande JSON est invalide."), { status: 400 }); }
}

async function generate(input, env, fetcher = fetch) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 45_000);
  try {
    const response = await fetcher("https://api.openai.com/v1/responses", {
      method: "POST", signal: controller.signal,
      headers: { "Authorization": `Bearer ${env.OPENAI_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: typeof env.OPENAI_MODEL === "string" && /^[a-zA-Z0-9._-]{1,80}$/.test(env.OPENAI_MODEL) ? env.OPENAI_MODEL : DEFAULT_COACH_MODEL,
        store: false,
        reasoning: { effort: "low" },
        max_output_tokens: 5_000,
        input: [
          { role: "developer", content: COACH_SYSTEM_PROMPT },
          { role: "user", content: JSON.stringify(input) },
        ],
        text: { format: { type: "json_schema", name: "learn_french_coach", strict: true, schema: COACH_RESPONSE_SCHEMA } },
      }),
    });
    if (!response.ok) return error("upstream_unavailable", "Le professeur n'est pas disponible pour le moment. Vous pouvez poursuivre dans ChatGPT.", 502);
    let result;
    try { result = await response.json(); } catch { return error("invalid_response", "La réponse reçue est illisible. Réessayez plus tard.", 502); }
    const content = Array.isArray(result?.output) ? result.output.flatMap(item => Array.isArray(item?.content) ? item.content : []) : [];
    if (content.some(item => item?.type === "refusal")) return error("refused", "Cette demande ne peut pas être traitée. Essayez un autre texte d'apprentissage.", 422);
    if (result?.status !== "completed") return error("incomplete", "La réponse du professeur est incomplète. Essayez une demande plus courte.", 502);
    const output = content.filter(item => item?.type === "output_text" && typeof item.text === "string").map(item => item.text).join("");
    if (!output || output.length > 60_000) return error("invalid_response", "La réponse du professeur n'a pas le format attendu.", 502);
    let validated;
    try {
      validated = validateCoachResponse(JSON.parse(output), input.mode);
      if (validated.lesson && validated.lesson.level !== input.level) throw new Error("Unexpected level");
    } catch { return error("invalid_response", "La réponse du professeur n'a pas le format attendu. Aucun contenu n'a été enregistré.", 502); }
    return json(validated);
  } catch (cause) {
    return cause?.name === "AbortError"
      ? error("timeout", "La réponse a pris trop de temps. Vous pouvez poursuivre dans ChatGPT.", 504)
      : error("upstream_unavailable", "La connexion au professeur a échoué. Réessayez plus tard.", 502);
  } finally { clearTimeout(timeout); }
}

export async function handleCoach(request, env, fetcher = fetch) {
  const url = new URL(request.url);
  if (url.pathname === "/api/coach/status") {
    if (request.method !== "GET") return error("method_not_allowed", "Méthode non autorisée.", 405, { Allow: "GET" });
    return json({ available: coachAvailable(env) });
  }
  if (url.pathname !== "/api/coach") return error("not_found", "Ressource introuvable.", 404);
  if (request.method !== "POST") return error("method_not_allowed", "Méthode non autorisée.", 405, { Allow: "POST" });
  const origin = request.headers.get("origin");
  if (!origin || origin !== url.origin) return error("origin_denied", "Cette demande doit venir de l'application Learn French.", 403);
  if (!coachAvailable(env)) return error("not_configured", "Le professeur intégré n'est pas encore connecté. Le parcours et le pont vers ChatGPT restent disponibles.", 503);
  const bearer = request.headers.get("authorization")?.match(/^Bearer ([^\s]+)$/i)?.[1] ?? "";
  if (!(await tokenMatches(bearer, env.COACH_ACCESS_TOKEN))) return error("unauthorized", "Le code d'accès au professeur est absent ou incorrect.", 401);
  let input;
  try { input = validateCoachRequest(await boundedJson(request)); }
  catch (cause) { return error("invalid_request", cause?.message || "Demande invalide.", cause?.status || 400); }
  try {
    const limit = env.COACH_LIMITS.get(env.COACH_LIMITS.idFromName("owner"));
    const response = await limit.fetch(new Request("https://coach-limits.internal/consume", { method: "POST" }));
    if (response.status === 429) {
      const quota = await response.json();
      const retryAfter = Number.isFinite(quota.retryAfter) ? Math.max(1, Math.ceil(quota.retryAfter)) : 60;
      return error("rate_limited", quota.reason === "day" ? "Les 20 demandes du jour ont été utilisées. Continuez dans ChatGPT ou revenez demain." : "Attendez une minute avant de demander un nouvel exercice.", 429, { "Retry-After": String(retryAfter) });
    }
    if (!response.ok) return error("limits_unavailable", "Le professeur est temporairement indisponible.", 503);
    const quota = await response.json();
    if (quota.allowed !== true) return error("limits_unavailable", "Le professeur est temporairement indisponible.", 503);
  } catch { return error("limits_unavailable", "Le professeur est temporairement indisponible.", 503); }
  return generate(input, env, fetcher);
}

export class CoachLimits {
  constructor(state) { this.state = state; this.now = () => Date.now(); }
  async fetch(request) {
    if (request.method !== "POST" || new URL(request.url).pathname !== "/consume") return json({ error: "not_found" }, 404);
    try {
      const quota = await this.state.storage.transaction(async storage => {
        const previous = await storage.get("quota");
        const decision = consumeCoachQuota(previous, this.now());
        if (decision.allowed) await storage.put("quota", decision.state);
        return decision;
      });
      return quota.allowed
        ? json({ allowed: true, remainingToday: quota.remainingToday })
        : json({ allowed: false, reason: quota.reason, retryAfter: quota.retryAfter }, 429);
    } catch { return json({ allowed: false, error: "limits_unavailable" }, 503); }
  }
}

export default {
  async fetch(request, env) {
    if (new URL(request.url).pathname.startsWith("/api/coach")) return handleCoach(request, env);
    if (new URL(request.url).pathname.startsWith("/api/training/")) return handleTrainingApi(request, env);
    return env.ASSETS.fetch(request);
  },
};
