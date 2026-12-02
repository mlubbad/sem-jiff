// Found in a viewer's QA, 2026-12-02 (made-up files): a line claimed by two operations, through spans and line pairs as well
// as `lines`, crashed the viewer's connector drawing and drew moves broken. Rules EDIT_WHOLE, PAIRS_OWNED and
// ANCHOR_KEPT (src/index.ts). Every result keeps brokenRules, which now also checks that no line pair reaches a line
// another operation owns.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { semanticDiffFile, type LanguageId } from '../src/index.ts';
import { switchRulesOff } from '../src/runtime.ts';
import { brokenRules } from './validate.ts';

const dir = path.join(import.meta.dirname, 'fixtures', 'overlap');
const read = (f: string) => fs.readFileSync(path.join(dir, f), 'utf8');
async function run(language: LanguageId, stem: string, ext: string, off: string[] = []) {
  switchRulesOff(off);
  try {
    const oldText = read(`${stem}.old.${ext}`);
    const newText = read(`${stem}.new.${ext}`);
    const r = await semanticDiffFile(language, oldText, newText, `${stem}.${ext}`);
    return { r, broken: brokenRules(oldText, newText, r), ops: r.semanticOperations.map((o) => `${o.type} ${o.symbol?.name ?? '-'} ${o.lines.old.map((l) => `${l.start}-${l.end}`).join(',')} -> ${o.lines.new.map((l) => `${l.start}-${l.end}`).join(',')}`) };
  } finally {
    switchRulesOff([]);
  }
}

test('Harbor.kt: the edit pairing old `heaviest` with new `lightest` is gone; lightest is added', async () => {
  const { broken, ops } = await run('kotlin', 'Harbor', 'kt');
  assert.deepEqual(broken, []);
  assert.ok(ops.includes('moved heaviest 22-28 -> 5-11'), ops.join('\n'));
  assert.ok(!ops.some((o) => o.startsWith('edited lightest')), ops.join('\n'));
  assert.ok(ops.some((o) => o.startsWith('added') && o.endsWith('-> 30-30')), ops.join('\n'));
});

test('Harbor.kt without the rules is the crash input: old line 22 is paired by two operations', async () => {
  const { broken } = await run('kotlin', 'Harbor', 'kt', ['EDIT_WHOLE', 'PAIRS_OWNED', 'ANCHOR_KEPT']);
  assert.ok(broken.some((b) => b.includes('pairs old line 22')), broken.join('\n'));
});

test('dock.ts: the line diff keeps in place what the moves kept, so the unchanged scheduleCheck is unchanged', async () => {
  const { broken, ops, r } = await run('typescript', 'dock', 'ts');
  assert.deepEqual(broken, []);
  assert.ok(!r.patch.includes('-export function scheduleCheck'), r.patch);
  assert.ok(!r.patch.includes('+export function scheduleCheck'), r.patch);
  assert.ok(ops.includes('moved tideWindow 24-30 -> 50-56'), ops.join('\n'));
  assert.ok(ops.some((o) => o.startsWith('added quietHours')), ops.join('\n'));
  // computeDraft -> draftFor: only the header line changes.
  assert.ok(ops.includes('edited - 32-32 -> 31-31'), ops.join('\n'));
});

test('api.py: the new `shortest` is added, not an edit of `tallest`', async () => {
  const { broken, ops } = await run('python', 'api', 'py');
  assert.deepEqual(broken, []);
  assert.ok(ops.includes('added shortest  -> 37-38'), ops.join('\n'));
  assert.ok(!ops.some((o) => o.startsWith('edited shortest')), ops.join('\n'));
});

test('docs.rb: the new `reading_minutes` is added, named in its container like its neighbours', async () => {
  const { broken, r } = await run('ruby', 'docs', 'rb');
  assert.deepEqual(broken, []);
  const added = r.semanticOperations.find((o) => o.symbol?.name === 'reading_minutes');
  assert.equal(added?.type, 'added');
  assert.equal(added?.symbol?.container, 'Quill.Page');
});
