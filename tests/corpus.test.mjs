import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';

const root = new URL('../', import.meta.url);
const catalog = JSON.parse(await readFile(new URL('public/data/catalog.json', root), 'utf8'));
const shards = await Promise.all(catalog.levels.map(async level => {
  const buffer = await readFile(new URL(`public${level.path}`, root));
  return { level, buffer, rows: JSON.parse(buffer.toString('utf8')) };
}));
const all = shards.flatMap(shard => shard.rows);
const normal = text => text.toLocaleLowerCase('fr').replaceAll('’', "'").match(/[a-zàâçéèêëîïôöùûüÿœæ]+/gu)?.join(' ');

test('ships exactly 10,000 distinct source sentences in five indexed shards', () => {
  assert.equal(catalog.total, 10_000);
  assert.equal(all.length, 10_000);
  assert.equal(new Set(all.map(row => row.id)).size, 10_000);
  assert.equal(new Set(all.map(row => normal(row.fr))).size, 10_000);
  assert.deepEqual(catalog.levels.map(level => level.id), ['A1', 'A2', 'B1', 'B2', 'C1']);
});

test('indexed file counts, hashes, byte lengths and coverage match the published data', () => {
  for (const {level,buffer,rows} of shards) {
    assert.equal(rows.length, level.count);
    assert.equal(buffer.length, level.bytes);
    assert.equal(createHash('sha256').update(buffer).digest('hex'), level.sha256);
    assert.ok(rows.every(row => row.level === level.id));
    assert.equal(rows.filter(row => row.ar).length, level.arabicCount);
    assert.equal(rows.filter(row => row.audio).length, level.audioCount);
  }
  assert.equal(all.filter(row => row.ar).length, catalog.arabicCount);
  assert.equal(all.filter(row => row.audio).length, catalog.audioCount);
  assert.ok(catalog.arabicCount > 0 && catalog.arabicCount < 10_000);
});

test('every sentence preserves author, license and an identity-matched source URL', () => {
  const topics = new Set(catalog.topics.map(topic => topic.id));
  for (const row of all) {
    assert.match(row.id, /^tatoeba-\d+$/);
    assert.equal(row.source.url, `https://tatoeba.org/en/sentences/show/${row.id.slice(8)}`);
    assert.equal(row.source.license, 'CC BY 2.0 FR');
    assert.ok(row.source.author && row.source.author !== '\\N');
    assert.ok(topics.has(row.topic));
    assert.ok(typeof row.fr === 'string' && row.fr.length > 1 && row.fr.length <= 310);
    assert.ok(!/<script|https?:|[\u0600-\u06ff\u0400-\u04ff]/i.test(row.fr));
  }
});

test('Arabic explanations are existing directly linked translations with separate attribution', () => {
  for (const row of all) {
    if (row.ar === null) {
      assert.equal(row.arabicSource, undefined);
      continue;
    }
    assert.match(row.ar, /[\u0600-\u06ff]/u);
    assert.match(row.arabicSource.url, /^https:\/\/tatoeba\.org\/en\/sentences\/show\/\d+$/);
    assert.ok(row.arabicSource.author && row.arabicSource.author !== '\\N');
    assert.equal(row.arabicSource.license, 'CC BY 2.0 FR');
  }
});

test('optional original recordings have explicit reusable licenses and credits', () => {
  const licenses = new Set(['CC0 1.0', 'CC BY 2.0 FR', 'CC BY 3.0', 'CC BY 4.0', 'CC BY-SA 3.0', 'CC BY-SA 4.0']);
  for (const {audio} of all.filter(row => row.audio)) {
    assert.ok(licenses.has(audio.license));
    assert.match(audio.url, /^https:\/\/tatoeba\.org\/audio\/download\/\d+$/);
    assert.ok(audio.author);
    assert.match(audio.attributionUrl, /^https?:\/\//);
  }
});

test('catalog explicitly distinguishes estimated levels and vocabulary preference from certification or sentence frequency rankings', () => {
  assert.match(catalog.levelMethod, /estimés/i);
  assert.match(catalog.levelMethod, /non évaluations/i);
  assert.match(catalog.selectionNote, /ne classe pas/i);
  assert.match(catalog.arabicNote, /uniquement/i);
  assert.equal(catalog.metadataLicense, 'CC BY-SA 4.0');
  assert.equal(catalog.selectionSource.url, 'https://www.lexique.org/');
});

test('advanced practice contains exactly the reviewed source wording and excludes rejected examples', async () => {
  const review = JSON.parse(await readFile(new URL('docs/advanced-selection.json', root), 'utf8'));
  const exclusions = JSON.parse(await readFile(new URL('docs/corpus-editorial-exclusions.json', root), 'utf8'));
  const advanced = all.filter(row => row.level === 'C1');
  const expected = new Map(review.sentences.map(row => [row.id,row.fr]));
  assert.equal(advanced.length, 80);
  assert.equal(expected.size, advanced.length);
  for (const row of advanced) assert.equal(row.fr, expected.get(row.id));
  const rejected = new Set(exclusions.ids);
  assert.ok(all.every(row => !rejected.has(row.id)));
});
