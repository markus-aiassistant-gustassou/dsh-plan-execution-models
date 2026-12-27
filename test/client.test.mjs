import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import vm from 'node:vm';

/** Traz um valor do contexto VM para o contexto do teste antes de comparar. */
function local(value) {
  return JSON.parse(JSON.stringify(value));
}

/** Carrega o cliente no mesmo contrato do __ModuleLoader__ do DSH. */
function loadClient() {
  const code = readFileSync(new URL('../client.js', import.meta.url), 'utf8');
  let handoff;
  vm.runInNewContext(code, {
    window: { __ModuleLoader__: { load: (value) => { handoff = value; } } },
  });
  const React = {
    createElement: () => null,
    useState: (initial) => [typeof initial === 'function' ? initial() : initial, () => {}],
    useEffect: () => {},
  };
  const primitives = { Button: () => null, Menu: () => null, Switch: () => null };
  const plugin = handoff.factory((id) => {
    if (id === 'react') return React;
    if (id === '@deepseek-ai/dsh-client-ui-primitives/client') return primitives;
    throw new Error(`módulo inesperado: ${id}`);
  });
  return { handoff, plugin };
}

/** Aplica o plugin num contexto falso que captura dicionários e registro de slot. */
function applyFake(plugin) {
  const captured = { dictionaries: null, slot: null };
  const ctx = {
    locale: {
      register: (ns, dictionaries) => { captured.dictionaries = { ns, dictionaries }; },
      bind: () => (key) => key,
    },
    slots: {
      inject: (name, callback) => {
        assert.equal(name, 'plugins.bundle.config');
        callback();
      },
      register: (options, component) => { captured.slot = { options, component }; },
    },
    effect: (callback) => { callback(); },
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
  assert.equal(captured.slot.options.name, 'plugins.bundle.config');
  assert.equal(captured.slot.options.key, 'dsh-plan-execution-models');
  assert.equal(typeof captured.slot.component, 'function');
});

test('dicionários têm as mesmas chaves nos quatro idiomas', () => {
  const { plugin } = loadClient();
  const { dictionaries } = applyFake(plugin).dictionaries;
  const keys = Object.keys(dictionaries.en).sort();
  for (const locale of ['pt', 'es', 'zh']) {
    assert.deepEqual(Object.keys(dictionaries[locale]).sort(), keys, locale);
  }
  for (const key of keys) {
    for (const locale of ['en', 'pt', 'es', 'zh']) {
      assert.equal(typeof dictionaries[locale][key], 'string', `${locale}:${key}`);
      assert.notEqual(dictionaries[locale][key].trim(), '', `${locale}:${key}`);
    }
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
  assert.deepEqual(local(helpers.parseModelValue(options[0].value)), { provider: 'provedor-a', model: 'modelo-1' });
  assert.equal(helpers.parseModelValue('quebrado'), null);
  assert.equal(helpers.findModel(groups, 'provedor-a', 'modelo-1').name, 'Modelo 1');
  assert.equal(helpers.findModel(groups, 'outro', 'modelo-1'), undefined);
  assert.deepEqual(local(helpers.effortOptions(groups[0].models[0], 'Padrão')), [
    { value: '', label: 'Padrão' },
    { value: 'high', label: 'Alto' },
  ]);
});
