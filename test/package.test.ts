import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const root = new URL('../', import.meta.url);

/** Lê um arquivo relativo à raiz do plugin. */
function read(path: string): string {
  return readFileSync(new URL(path, root), 'utf8');
}

test('manifesto aponta patch, cliente compilado e recursos existentes', () => {
  const manifest = JSON.parse(read('package.json')) as {
    name: string;
    main: string;
    exports: Record<string, unknown>;
    files: string[];
    dsh: { bundle: { patch: string }; client: { platform: string } };
    scripts: Record<string, string>;
  };
  assert.equal(manifest.name, 'dsh-plan-execution-models');
  assert.equal(manifest.main, 'dist/index.js');
  assert.equal(manifest.dsh.bundle.patch, './cordis.patch.yml');
  assert.equal(manifest.dsh.client.platform, 'web');
  const exportsRecord = manifest.exports as { '.': { types: string; default: string }; './client': string };
  assert.equal(exportsRecord['.']?.default, './dist/index.js');
  assert.equal(exportsRecord['.']?.types, './dist/index.d.ts');
  assert.equal(exportsRecord['./client'], './dist/client.js');
  assert.ok(manifest.files.includes('dist'));
  assert.equal(manifest.files.includes('src'), false);
  assert.equal(manifest.files.includes('test'), false);
  for (const path of ['dist/index.js', 'dist/index.d.ts', 'dist/config.js', 'dist/client.js', 'cordis.patch.yml', 'icon.svg', 'README.md', 'scripts/build-client.mjs']) {
    assert.ok(existsSync(new URL(path, root)), path);
  }
  assert.equal(existsSync(new URL('client.js', root)), false);
  assert.equal(existsSync(new URL('index.js', root)), false);
  assert.match(read('cordis.patch.yml'), /id: plan-execution-models/);
  assert.match(manifest.scripts.build ?? '', /build-client/);
});

test('metadados existem nos quatro idiomas e o detalhe é um documento real', () => {
  for (const locale of ['en', 'pt', 'es', 'zh']) {
    const data = JSON.parse(read(`locale/${locale}.json`)) as { meta: { title: string; description: string; detail: string } };
    assert.equal(typeof data.meta.title, 'string', locale);
    assert.equal(typeof data.meta.description, 'string', locale);
    assert.equal(data.meta.detail, 'docs/DETAIL.md', locale);
  }
  assert.ok(existsSync(new URL('docs/DETAIL.md', root)));
  assert.match(read('docs/DETAIL.md'), /^# /);
  assert.match(read('icon.svg'), /^<svg[\s>]/);
});

test('esquema da configuração aceita o padrão vazio e expõe campos voláteis', async () => {
  const { Config } = await import('../src/config.ts');
  const parsed = Config({}) as unknown as {
    enabled: { get(): unknown };
    planner: { provider: { get(): unknown }; model: { get(): unknown }; reasoningEffort: { get(): unknown } };
    executor: { provider: { get(): unknown } };
  };
  assert.equal(parsed.enabled.get(), true);
  assert.equal(parsed.planner.provider.get(), '');
  assert.equal(parsed.planner.model.get(), '');
  assert.equal(parsed.planner.reasoningEffort.get(), '');
  assert.equal(parsed.executor.provider.get(), '');
});
