import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const root = new URL('../', import.meta.url);

/** Lê um arquivo relativo à raiz do plugin. */
function read(path) {
  return readFileSync(new URL(path, root), 'utf8');
}

test('manifesto aponta patch, cliente e recursos existentes', () => {
  const manifest = JSON.parse(read('package.json'));
  assert.equal(manifest.name, 'dsh-plan-execution-models');
  assert.equal(manifest.dsh.bundle.patch, './cordis.patch.yml');
  assert.equal(manifest.dsh.client.platform, 'web');
  const exports = manifest.exports;
  assert.equal(exports['.'], './index.js');
  assert.equal(exports['./client'], './client.js');
  for (const path of ['index.js', 'client.js', 'config.js', 'cordis.patch.yml', 'icon.svg', 'README.md']) {
    assert.ok(existsSync(new URL(path, root)), path);
  }
  assert.match(read('cordis.patch.yml'), /id: plan-execution-models/);
});

test('metadados existem nos quatro idiomas e o detalhe é um documento real', () => {
  for (const locale of ['en', 'pt', 'es', 'zh']) {
    const data = JSON.parse(read(`locale/${locale}.json`));
    assert.equal(typeof data.meta.title, 'string', locale);
    assert.equal(typeof data.meta.description, 'string', locale);
    assert.equal(data.meta.detail, 'docs/DETAIL.md', locale);
  }
  assert.ok(existsSync(new URL('docs/DETAIL.md', root)));
  assert.match(read('docs/DETAIL.md'), /^# /);
  assert.match(read('icon.svg'), /^<svg[\s>]/);
});

test('esquema da configuração aceita o padrão vazio e expõe campos voláteis', async () => {
  const { Config } = await import('../config.js');
  const parsed = Config({});
  assert.equal(parsed.enabled.get(), true);
  assert.equal(parsed.planner.provider.get(), '');
  assert.equal(parsed.planner.model.get(), '');
  assert.equal(parsed.planner.reasoningEffort.get(), '');
  assert.equal(parsed.executor.provider.get(), '');
});
