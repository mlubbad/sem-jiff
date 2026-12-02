// 0.2.3 is back to 0.2.0's labels: Swift, Ruby and Kotlin hold back movedWithEdit only, and the other languages
// hold back nothing. (0.2.1 held back more in those three, and 0.2.2 held back movedWithEdit everywhere; both saved
// less reading than 0.2.0, so 0.2.3 puts 0.2.0's labels back.) With the HOLD_BACK rule off (tests,
// SEMANTIC_NO_HOLD_BACK=1 in the harness) nothing is held back.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { semanticDiffFile } from '../src/index.ts';
import { LANGUAGES, type LanguageId } from '../src/parse.ts';
import { switchRulesOff } from '../src/runtime.ts';

const HELD: Record<string, string[]> = {
  swift: ['movedWithEdit'],
  ruby: ['movedWithEdit'],
  kotlin: ['movedWithEdit'],
};
type Case = { id: string; language: LanguageId; old: string; new: string };
const cases = (lang: string): Case[] => JSON.parse(fs.readFileSync(path.join(import.meta.dirname, 'fixtures', 'traps', `${lang}.json`), 'utf8'));
const types = async (c: Case, lifted: boolean) => {
  if (lifted) switchRulesOff(['HOLD_BACK']);
  try {
    return (await semanticDiffFile(c.language, c.old, c.new, c.id)).semanticOperations.map((o) => o.type as string);
  } finally {
    switchRulesOff([]);
  }
};

test('the held-back classes per language, as in 0.2.0: movedWithEdit in Swift, Ruby and Kotlin, nothing elsewhere', () => {
  for (const [id, cfg] of Object.entries(LANGUAGES)) assert.deepEqual([...(cfg.holdBack ?? [])], HELD[id] ?? [], id);
});

for (const lang of Object.keys(HELD)) {
  test(`${lang} as shipped claims no movedWithEdit on its trap cases, and makes the classes 0.2.1 held back again`, async () => {
    const seen = new Set<string>();
    for (const c of cases(lang)) {
      const shipped = await types(c, false);
      assert.deepEqual(shipped.filter((t) => t === 'movedWithEdit'), [], c.id);
      for (const t of shipped) seen.add(t);
    }
    const back = lang === 'kotlin' ? ['renamed', 'extractedFunction'] : ['moved', 'renamed', 'extractedFunction'];
    for (const t of back) assert.ok(seen.has(t), `${lang}: no trap case makes ${t} as shipped`);
  });
}

test('reformatted stays claimed in Swift, Ruby and Kotlin', async () => {
  for (const [lang, a, b] of [
    ['swift', 'struct S {\n    func f() -> Int {\n        1\n    }\n}\n', 'struct S {\n    func f() -> Int {\n            1\n    }\n}\n'],
    ['ruby', 'class P\n  def clean(path)\n    x = 1\n    y = 2\n  end\nend\n', 'class P\n  def clean(path)\n      x = 1\n      y = 2\n  end\nend\n'],
    ['kotlin', 'class S {\n    fun f(): Int {\n        return 1\n    }\n}\n', 'class S {\n    fun f(): Int {\n            return 1\n    }\n}\n'],
  ] as const) assert.deepEqual((await semanticDiffFile(lang, a, b, 'x')).semanticOperations.map((o) => o.type), ['reformatted'], lang);
});
