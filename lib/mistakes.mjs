import { createCard, dayKey } from './learning.mjs';

export const MAX_PERSONAL_MISTAKES = 500;
const text = (value, max) => typeof value === 'string' ? value.trim().slice(0, max) : '';

export function createMistake(fields, now = Date.now(), requestedId = null) {
  if (!fields || typeof fields !== 'object' || Array.isArray(fields)) throw new Error('Correction invalide.');
  for (const [key, max] of [['incorrect', 600], ['corrected', 600], ['explanation', 1200]]) {
    if (typeof fields[key] === 'string' && fields[key].trim().length > max) throw new Error('Ce champ est trop long.');
  }
  const incorrect = text(fields.incorrect, 600);
  const corrected = text(fields.corrected, 600);
  const explanation = text(fields.explanation, 1200);
  if (!incorrect || !corrected) throw new Error('Ajoutez votre phrase et sa correction.');
  if (incorrect.toLocaleLowerCase('fr') === corrected.toLocaleLowerCase('fr')) throw new Error('La correction doit être différente de votre première phrase.');
  const at = Number(now);
  if (!Number.isFinite(at) || at < 0) throw new Error('Date de correction invalide.');
  const id = typeof requestedId === 'string' && requestedId.startsWith('mistake-') && requestedId.length <= 160
    ? requestedId
    : 'mistake-' + (globalThis.crypto?.randomUUID?.() || at.toString(36) + '-' + Math.random().toString(36).slice(2));
  return { id, kind: 'personal-mistake', incorrect, corrected, explanation, date: dayKey(at), at };
}

export function isMistake(value) {
  return !!value && value.kind === 'personal-mistake' && typeof value.id === 'string' && value.id.startsWith('mistake-')
    && typeof value.incorrect === 'string' && !!value.incorrect.trim()
    && typeof value.corrected === 'string' && !!value.corrected.trim();
}

export function listMistakes(sessions) {
  return (Array.isArray(sessions) ? sessions : []).filter(isMistake)
    .slice().sort((a, b) => (Number(b.at) || 0) - (Number(a.at) || 0));
}

export function makeCorrectionCard(mistake, level = 'A2', now = Date.now()) {
  if (!isMistake(mistake)) throw new Error('Cette correction est invalide.');
  return createCard({
    deck: 'Mes corrections',
    front: 'Corrige : « ' + mistake.incorrect + ' »',
    back: mistake.corrected,
    notes: mistake.explanation ? 'À retenir : ' + mistake.explanation : 'Retrouver la forme correcte avant de révéler le verso.',
    level,
    sourceId: 'correction:' + mistake.id,
  }, now);
}
