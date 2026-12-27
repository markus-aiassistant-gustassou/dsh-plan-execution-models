import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ModelRouter } from '../dist/lib/router.js';
import { makeAgent, makeHarness, modelName } from './support/harness.ts';

test('rota um agente existente para o modelo de executar e grava a seleção uma vez', () => {
  const { agent, original, calls } = makeAgent();
  const harness = makeHarness({ agents: [agent] });
  const router = new ModelRouter({ ctx: harness.ctx, config: harness.config, logger: harness.logger });
  router.start();
  assert.equal(modelName(agent), 'exec');
  assert.deepEqual(calls, [{ provider: 'p', model: 'exec' }]);
  agent.model.current();
  assert.equal(calls.length, 1);
  router.dispose();
  assert.equal(agent.model, original);
});

test('segue o modo Plano, incluindo seleção pendente de saída', () => {
  const { agent, calls } = makeAgent();
  const harness = makeHarness({ agents: [agent] });
  const router = new ModelRouter({ ctx: harness.ctx, config: harness.config, logger: harness.logger });
  router.start();
  assert.equal(modelName(agent), 'exec');
  harness.setView(agent, { active: true });
  assert.equal(modelName(agent), 'plan');
  harness.setView(agent, { active: true, pending: false });
  assert.equal(modelName(agent), 'exec');
  harness.setView(agent, { active: false, pending: true });
  assert.equal(modelName(agent), 'plan');
  assert.deepEqual(calls.map((item) => item.model), ['exec', 'plan', 'exec', 'plan']);
  router.dispose();
});

test('respeita escolha manual até a próxima mudança de modo', () => {
  const { agent } = makeAgent();
  const harness = makeHarness({ agents: [agent] });
  const router = new ModelRouter({ ctx: harness.ctx, config: harness.config, logger: harness.logger });
  router.start();
  harness.setStatus(agent, 'running');
  agent.model.select({ provider: 'p', model: 'manual' });
  assert.equal(modelName(agent), 'manual');
  assert.equal(modelName(agent), 'manual');
  harness.setView(agent, { active: true });
  assert.equal(modelName(agent), 'plan');
  router.dispose();
});

test('escrita automática não vira escolha manual e configuração viva vale no passo seguinte', () => {
  const { agent } = makeAgent();
  const harness = makeHarness({ agents: [agent] });
  harness.setView(agent, { active: true });
  const router = new ModelRouter({ ctx: harness.ctx, config: harness.config, logger: harness.logger });
  router.start();
  assert.equal(modelName(agent), 'plan');
  harness.config.planner.model = 'plan-2';
  assert.equal(modelName(agent), 'plan-2');
  harness.config.enabled = false;
  assert.equal(modelName(agent), 'plan-2');
  router.dispose();
});

test('não altera nada com plugin desligado, papel incompleto ou sem o serviço de modo Plano', () => {
  const incomplete = makeAgent();
  const h1 = makeHarness({
    agents: [incomplete.agent],
    config: {
      planner: { provider: 'p', model: '' },
      executor: { provider: 'p', model: '' },
    },
  });
  const r1 = new ModelRouter({ ctx: h1.ctx, config: h1.config, logger: h1.logger });
  r1.start();
  h1.setView(incomplete.agent, { active: true });
  assert.equal(modelName(incomplete.agent), 'default');
  assert.equal(incomplete.calls.length, 0);
  r1.dispose();

  const off = makeAgent();
  const h2 = makeHarness({ agents: [off.agent], config: { enabled: false } });
  const r2 = new ModelRouter({ ctx: h2.ctx, config: h2.config, logger: h2.logger });
  r2.start();
  assert.equal(modelName(off.agent), 'default');
  r2.dispose();

  const noPlan = makeAgent();
  const h3 = makeHarness({ agents: [noPlan.agent], planMode: false });
  const r3 = new ModelRouter({ ctx: h3.ctx, config: h3.config, logger: h3.logger });
  r3.start();
  assert.equal(modelName(noPlan.agent), 'default');
  r3.dispose();
});

test('ignora subagentes e continua atendendo agentes criados depois', () => {
  const sub = makeAgent({ header: { origin: 'subagent' } });
  const later = makeAgent();
  const harness = makeHarness({ agents: [sub.agent] });
  const router = new ModelRouter({ ctx: harness.ctx, config: harness.config, logger: harness.logger });
  router.start();
  assert.notEqual(sub.agent.model.current, undefined);
  assert.equal(modelName(sub.agent), 'default');
  harness.wire(later.agent);
  harness.emit('agent/created', { agent: later.agent });
  assert.equal(modelName(later.agent), 'exec');
  router.dispose();
});

test('não sobrescreve um envolvimento mais novo ao descarregar', () => {
  const { agent } = makeAgent();
  const harness = makeHarness({ agents: [agent] });
  const router = new ModelRouter({ ctx: harness.ctx, config: harness.config, logger: harness.logger });
  router.start();
  const newer = { current: () => ({ provider: 'p', model: 'newer' }), select: () => undefined };
  Object.defineProperty(agent, 'model', {
    value: newer,
    configurable: true,
    writable: true,
    enumerable: true,
  });
  router.dispose();
  assert.equal(agent.model, newer);
});

test('contém erro da gravação e inclui esforço na seleção', () => {
  const { agent } = makeAgent();
  const harness = makeHarness({
    agents: [agent],
    config: { executor: { provider: 'p', model: 'exec', reasoningEffort: 'high' } },
  });
  agent.model.select = () => {
    throw new Error('append falhou');
  };
  const router = new ModelRouter({ ctx: harness.ctx, config: harness.config, logger: harness.logger });
  router.start();
  assert.doesNotThrow(() => agent.model.current());
  assert.equal(modelName(agent), 'default');
  assert.ok(harness.warnings.length >= 1);
  router.dispose();
});
