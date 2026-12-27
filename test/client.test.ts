import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import vm from 'node:vm';

/** Forma mínima do plugin carregado do bundle do cliente. */
interface LoadedPlugin {
  inject: string[];
  apply(ctx: unknown): void;
  helpers: Record<string, unknown> & {
    configOps(saved: unknown, draft: unknown): unknown;
    configFromValue(value: unknown): { enabled: boolean; planner: Record<string, string>; executor: Record<string, string> };
    modelOptions(groups: unknown): Array<{ value: string; label: string }>;
    parseModelValue(value: string): { provider: string; model: string } | null;
    findModel(groups: unknown, provider: string, model: string): { name?: string } | undefined;
    effortOptions(model: unknown, autoLabel: string): Array<{ value: string; label: string }>;
    FIELDS: Array<{ key: string; path: string[]; kind: string; unit: unknown; labelKey?: string; defaultValue?: unknown }>;
    TABS: Array<{ value: string; labelKey: string }>;
    SECTIONS: Array<{ key: string; labelKey: string }>;
    dictionaries: Record<string, Record<string, string>>;
  };
}

/** Traz um valor do contexto VM para o contexto do teste antes de comparar. */
function local(value: unknown): unknown {
  return JSON.parse(JSON.stringify(value)) as unknown;
}

/** Carrega o cliente no mesmo contrato do __ModuleLoader__ do DSH. */
function loadClient(): { handoff: { id: string }; plugin: LoadedPlugin } {
  const code = readFileSync(new URL('../dist/client.js', import.meta.url), 'utf8');
  let handoff: { id: string; factory: (req: (id: string) => unknown) => unknown } | undefined;
  vm.runInNewContext(code, {
    window: { __ModuleLoader__: { load: (value: typeof handoff) => { handoff = value; } } },
  });
  if (handoff === undefined) throw new Error('cliente não registrou pelo __ModuleLoader__');
  const React = {
    createElement: (): null => null,
    useState: (initial: unknown) => [typeof initial === 'function' ? (initial as () => unknown)() : initial, () => undefined],
    useEffect: (): undefined => undefined,
  };
  const primitives = { Button: (): null => null, Menu: (): null => null, Switch: (): null => null, SegmentedTabs: (): null => null };
  const plugin = (handoff as { factory: (req: (id: string) => unknown) => unknown }).factory((id) => {
    if (id === 'react') return React;
    if (id === '@deepseek-ai/dsh-client-ui-primitives/client') return primitives;
    throw new Error(`módulo inesperado: ${id}`);
  }) as LoadedPlugin;
  return { handoff: handoff as { id: string }, plugin };
}

/** Aplica o plugin num contexto falso que captura dicionários e registro de slot. */
function applyFake(plugin: LoadedPlugin): { dictionaries: { ns: string; dictionaries: Record<string, Record<string, string>> } | null; slot: { options: { name: string; key: string }; component: unknown } | null } {
  const captured: { dictionaries: { ns: string; dictionaries: Record<string, Record<string, string>> } | null; slot: { options: { name: string; key: string }; component: unknown } | null } = { dictionaries: null, slot: null };
  const ctx = {
    locale: {
      register: (ns: string, dictionaries: Record<string, Record<string, string>>) => { captured.dictionaries = { ns, dictionaries }; },
      bind: () => (key: string) => key,
    },
    slots: {
      inject: (name: string, callback: () => void) => {
        assert.equal(name, 'plugins.bundle.config');
        callback();
      },
      register: (options: { name: string; key: string }, component: unknown) => { captured.slot = { options, component }; },
    },
    effect: (callback: () => unknown) => { callback(); },
    remote: { models: { catalog: async () => ({ ok: true, value: { groups: [] } }) } },
    get: () => undefined,
  };
  plugin.apply(ctx);
  return captured;
}

test('cliente carrega pelo __ModuleLoader__ e registra o slot do bundle', () => {
  const { handoff, plugin } = loadClient();
  assert.equal(handoff.id, 'dsh-plan-execution-models');
  assert.deepEqual(local(plugin.inject), ['slots', 'locale', 'remote', 'remote.models']);
  const captured = applyFake(plugin);
  assert.ok(captured.slot);
  assert.equal(captured.slot.options.name, 'plugins.bundle.config');
  assert.equal(captured.slot.options.key, 'dsh-plan-execution-models');
  assert.equal(typeof captured.slot.component, 'function');
});

test('dicionários têm as mesmas chaves nos quatro idiomas', () => {
  const { plugin } = loadClient();
  const captured = applyFake(plugin);
  assert.ok(captured.dictionaries);
  const { dictionaries } = captured.dictionaries;
  const keys = Object.keys(dictionaries.en ?? {}).sort();
  for (const locale of ['pt', 'es', 'zh']) {
    assert.deepEqual(Object.keys(dictionaries[locale] ?? {}).sort(), keys, locale);
  }
  for (const key of keys) {
    for (const locale of ['en', 'pt', 'es', 'zh']) {
      assert.equal(typeof dictionaries[locale]?.[key], 'string', `${locale}:${key}`);
      assert.notEqual((dictionaries[locale]?.[key] ?? '').trim(), '', `${locale}:${key}`);
    }
  }
  for (const key of ['tabModels', 'tabOptions', 'tabsLabel', 'clearSearch']) {
    assert.ok(keys.includes(key), key);
  }
});

test('helpers do cliente normalizam configuração e geram operações de gravação', () => {
  const { plugin } = loadClient();
  const { helpers } = plugin;
  const empty = helpers.configFromValue(null);
  assert.equal(empty.enabled, true);
  assert.deepEqual(local(empty.planner), { provider: '', model: '', reasoningEffort: '' });
  const saved = {
    enabled: true,
    planner: { provider: 'p', model: 'a', reasoningEffort: '' },
    executor: { provider: 'p', model: 'b', reasoningEffort: '' },
  };
  assert.deepEqual(local(helpers.configOps(saved, helpers.configFromValue(saved))), []);
  const changed = helpers.configFromValue(saved);
  changed.executor.model = 'c';
  assert.deepEqual(local(helpers.configOps(saved, changed)), [
    { op: 'set', path: ['executor', 'model'], value: 'c' },
  ]);
});

test('helpers do cliente montam modelo e esforço a partir do catálogo', () => {
  const { plugin } = loadClient();
  const { helpers } = plugin;
  const groups = [{
    id: 'provedor-a',
    name: 'Provedor A',
    models: [{ id: 'modelo-1', name: 'Modelo 1', reasoning: { efforts: [{ id: 'high', name: 'Alto' }] } }],
  }];
  const options = helpers.modelOptions(groups);
  assert.equal(options.length, 1);
  assert.deepEqual(local(helpers.parseModelValue(options[0]?.value ?? '')), { provider: 'provedor-a', model: 'modelo-1' });
  assert.equal(helpers.parseModelValue('quebrado'), null);
  assert.equal(helpers.findModel(groups, 'provedor-a', 'modelo-1')?.name, 'Modelo 1');
  assert.equal(helpers.findModel(groups, 'outro', 'modelo-1'), undefined);
  assert.deepEqual(local(helpers.effortOptions(groups[0]?.models[0], 'Padrão')), [
    { value: '', label: 'Padrão' },
    { value: 'high', label: 'Alto' },
  ]);
});

test('metadados declaram as duas abas e todos os campos voláteis', () => {
  const { plugin } = loadClient();
  const { helpers } = plugin;
  assert.deepEqual(local(helpers.TABS.map((tab) => tab.value)), ['models', 'options']);
  for (const tab of helpers.TABS) {
    assert.equal(typeof helpers.dictionaries.en?.[tab.labelKey], 'string', tab.labelKey);
  }
  for (const section of helpers.SECTIONS) {
    assert.equal(typeof helpers.dictionaries.pt?.[section.labelKey], 'string', section.labelKey);
  }
  const paths = helpers.FIELDS.map((field) => field.path.join('.')).sort();
  assert.deepEqual(local(paths), [
    'enabled',
    'executor.model',
    'executor.provider',
    'executor.reasoningEffort',
    'planner.model',
    'planner.provider',
    'planner.reasoningEffort',
  ]);
  const enabled = helpers.FIELDS.find((field) => field.key === 'enabled');
  assert.equal(enabled?.kind, 'boolean');
  assert.equal(enabled?.defaultValue, true);
  for (const field of helpers.FIELDS) {
    const labelKey = field.labelKey ?? field.key;
    for (const locale of ['en', 'pt', 'es', 'zh']) {
      assert.equal(typeof helpers.dictionaries[locale]?.[labelKey], 'string', `${field.key}:${locale}`);
    }
  }
});
