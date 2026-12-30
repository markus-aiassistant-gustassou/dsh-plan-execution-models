import assert from 'node:assert/strict';
import { test } from 'node:test';
import { captureManual, normalizeSelection, resolveLiveDefault } from '../dist/lib/default-selection.js';
import { ModelRouter } from '../dist/lib/router.js';
import type { AgentModelState } from '../src/lib/types.ts';
import { makeAgent, makeHarness, modelName } from './support/harness.ts';
import type { FakeAgent } from './support/harness.ts';

/** Monta um estado mínimo para testar o módulo do padrão isoladamente. */
function makeState(agent: FakeAgent): AgentModelState {
  return {
    agent,
    original: agent.model,
    descriptor: undefined,
    wrapper: agent.model,
    target: false,
    manual: false,
    writingAuto: false,
    defaultSelection: null,
    defaultFromManual: false,
    autoSelection: null,
    executionApproved: false,
    approvedPlanPending: false,
    exitPlanCalls: new Set<string>(),
  };
}

test('resolveLiveDefault lê o serviço e cai para as opções do agente', () => {
  const { agent } = makeAgent();
  const harness = makeHarness({ agents: [agent] });
  /** Aviso falso que não registra nada. */
  const warn = (): void => undefined;
  assert.deepEqual(resolveLiveDefault(harness.ctx, agent, warn), { provider: 'p', model: 'default' });
  const bareCtx = { get: () => undefined };
  assert.deepEqual(resolveLiveDefault(bareCtx, agent, warn), { provider: 'p', model: 'default' });
  const noOptions = makeAgent({ options: null, selection: null });
  assert.equal(resolveLiveDefault(bareCtx, noOptions.agent, warn), null);
});

test('captureManual parado só vira padrão; em execução bloqueia o turno', () => {
  const idle = makeAgent();
  const idleState = makeState(idle.agent);
  captureManual(idleState, { provider: 'p', model: 'manual' }, false);
  assert.equal(idleState.manual, false);
  assert.equal(idleState.defaultFromManual, true);
  assert.equal(idleState.defaultSelection?.model, 'manual');

  const running = makeAgent({ status: 'running' });
  const runningState = makeState(running.agent);
  captureManual(runningState, { provider: 'p', model: 'manual' }, false);
  assert.equal(runningState.manual, true);

  const planState = makeState(makeAgent({ status: 'idle' }).agent);
  captureManual(planState, { provider: 'p', model: 'manual' }, true);
  assert.equal(planState.manual, true);
  assert.equal(normalizeSelection({ provider: ' p ', model: ' m ' })?.provider, 'p');
  assert.equal(normalizeSelection(null), null);
});

test('turno normal não usa o executor; execução aprovada volta ao padrão ao terminar e o turno seguinte volta ao normal', () => {
  const { agent, original, calls } = makeAgent();
  const harness = makeHarness({ agents: [agent] });
  const router = new ModelRouter({ ctx: harness.ctx, config: harness.config, logger: harness.logger });
  router.start();
  harness.setStatus(agent, 'running');
  assert.equal(modelName(agent), 'default');
  assert.equal(calls.length, 0);
  harness.setStatus(agent, 'idle');
  assert.equal(original.selection?.model, 'default');
  assert.equal(calls.length, 0);
  harness.setStatus(agent, 'running');
  harness.approvePlan(agent);
  assert.equal(modelName(agent), 'exec');
  harness.setStatus(agent, 'idle');
  assert.equal(original.selection?.model, 'default');
  assert.deepEqual(calls.map((item) => item.model), ['exec', 'default']);
  harness.setStatus(agent, 'running');
  assert.equal(modelName(agent), 'default');
  assert.deepEqual(calls.map((item) => item.model), ['exec', 'default']);
  router.dispose();
});

test('mantém o planejador ao terminar o turno com o modo Plano ativo', () => {
  const { agent, original, calls } = makeAgent();
  const harness = makeHarness({ agents: [agent] });
  harness.setView(agent, { active: true });
  const router = new ModelRouter({ ctx: harness.ctx, config: harness.config, logger: harness.logger });
  router.start();
  harness.setStatus(agent, 'running');
  assert.equal(modelName(agent), 'plan');
  harness.setStatus(agent, 'idle');
  assert.equal(original.selection?.model, 'plan');
  assert.deepEqual(calls.map((item) => item.model), ['plan']);
  harness.setView(agent, { active: true, pending: false });
  harness.setStatus(agent, 'running');
  assert.equal(modelName(agent), 'plan');
  harness.setStatus(agent, 'idle');
  assert.equal(original.selection?.model, 'default');
  assert.deepEqual(calls.map((item) => item.model), ['plan', 'default']);
  router.dispose();
});

test('restaura o padrão quando o modo Plano é desligado entre turnos', async () => {
  const { agent, original, calls } = makeAgent();
  const harness = makeHarness({ agents: [agent] });
  harness.setView(agent, { active: true });
  const router = new ModelRouter({ ctx: harness.ctx, config: harness.config, logger: harness.logger });
  router.start();
  harness.setStatus(agent, 'running');
  assert.equal(modelName(agent), 'plan');
  harness.setStatus(agent, 'idle');
  assert.equal(original.selection?.model, 'plan');
  harness.setView(agent, { active: false });
  harness.emit('session/event', agent.session, { type: 'plan/mode', data: { active: false } });
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.equal(original.selection?.model, 'default');
  assert.deepEqual(calls.map((item) => item.model), ['plan', 'default']);
  router.dispose();
});

test('escolha manual durante a execução aprovada vale até o fim e vira o padrão restaurado', () => {
  const { agent, original, calls } = makeAgent();
  const harness = makeHarness({ agents: [agent] });
  const router = new ModelRouter({ ctx: harness.ctx, config: harness.config, logger: harness.logger });
  router.start();
  harness.setStatus(agent, 'running');
  harness.approvePlan(agent);
  assert.equal(modelName(agent), 'exec');
  agent.model.select({ provider: 'p', model: 'manual' });
  assert.equal(modelName(agent), 'manual');
  harness.setStatus(agent, 'idle');
  assert.equal(original.selection?.model, 'manual');
  harness.setStatus(agent, 'running');
  assert.equal(modelName(agent), 'manual');
  harness.approvePlan(agent, 'call-plan-2');
  assert.equal(modelName(agent), 'exec');
  harness.setStatus(agent, 'idle');
  assert.equal(original.selection?.model, 'manual');
  assert.deepEqual(calls.map((item) => item.model), ['exec', 'manual', 'exec', 'manual']);
  router.dispose();
});

test('escolha manual com a conversa parada vira padrão e não desliga o executor de um plano aprovado', () => {
  const { agent, original, calls } = makeAgent();
  const harness = makeHarness({ agents: [agent] });
  const router = new ModelRouter({ ctx: harness.ctx, config: harness.config, logger: harness.logger });
  router.start();
  agent.model.select({ provider: 'p', model: 'manual2' });
  assert.equal(original.selection?.model, 'manual2');
  harness.setStatus(agent, 'running');
  assert.equal(modelName(agent), 'manual2');
  harness.approvePlan(agent);
  assert.equal(modelName(agent), 'exec');
  harness.setStatus(agent, 'idle');
  assert.equal(original.selection?.model, 'manual2');
  assert.deepEqual(calls.map((item) => item.model), ['manual2', 'exec', 'manual2']);
  router.dispose();
});

test('escolha manual no modo Plano vale até a saída e volta como padrão', () => {
  const { agent, original, calls } = makeAgent();
  const harness = makeHarness({ agents: [agent] });
  harness.setView(agent, { active: true });
  const router = new ModelRouter({ ctx: harness.ctx, config: harness.config, logger: harness.logger });
  router.start();
  harness.setStatus(agent, 'running');
  assert.equal(modelName(agent), 'plan');
  agent.model.select({ provider: 'p', model: 'manual' });
  assert.equal(modelName(agent), 'manual');
  harness.setStatus(agent, 'idle');
  assert.equal(original.selection?.model, 'manual');
  harness.approvePlan(agent);
  harness.setStatus(agent, 'running');
  assert.equal(modelName(agent), 'exec');
  harness.setStatus(agent, 'idle');
  assert.equal(original.selection?.model, 'manual');
  assert.deepEqual(calls.map((item) => item.model), ['plan', 'manual', 'exec', 'manual']);
  router.dispose();
});

test('descarregar o plugin restaura o padrão de quem estava com seleção automática', () => {
  const { agent, original, calls } = makeAgent();
  const harness = makeHarness({ agents: [agent] });
  const router = new ModelRouter({ ctx: harness.ctx, config: harness.config, logger: harness.logger });
  router.start();
  harness.setStatus(agent, 'running');
  harness.approvePlan(agent);
  assert.equal(modelName(agent), 'exec');
  router.dispose();
  assert.equal(agent.model, original);
  assert.equal(original.selection?.model, 'default');
  assert.deepEqual(calls.map((item) => item.model), ['exec', 'default']);
});

test('limpa o executor preso de sessão ociosa ao acompanhar o agente', () => {
  const stuck = makeAgent({ selection: { provider: 'p', model: 'exec' } });
  const other = makeAgent({ selection: { provider: 'p', model: 'other' } });
  const harness = makeHarness({ agents: [stuck.agent, other.agent] });
  const router = new ModelRouter({ ctx: harness.ctx, config: harness.config, logger: harness.logger });
  router.start();
  assert.equal(stuck.original.selection?.model, 'default');
  assert.deepEqual(stuck.calls.map((item) => item.model), ['default']);
  assert.equal(other.original.selection?.model, 'other');
  assert.equal(other.calls.length, 0);
  router.dispose();
});

test('sem seleção padrão conhecida mantém a seleção automática ao terminar', () => {
  const { agent, original, calls } = makeAgent({ selection: null, options: null });
  const harness = makeHarness({ agents: [agent], defaultSelection: null });
  const router = new ModelRouter({ ctx: harness.ctx, config: harness.config, logger: harness.logger });
  router.start();
  harness.setStatus(agent, 'running');
  harness.approvePlan(agent);
  assert.equal(modelName(agent), 'exec');
  harness.setStatus(agent, 'idle');
  assert.equal(original.selection?.model, 'exec');
  assert.deepEqual(calls.map((item) => item.model), ['exec']);
  router.dispose();
  assert.equal(agent.model, original);
});

test('evento de agente em execução não restaura o padrão', () => {
  const { agent, original, calls } = makeAgent();
  const harness = makeHarness({ agents: [agent] });
  const router = new ModelRouter({ ctx: harness.ctx, config: harness.config, logger: harness.logger });
  router.start();
  harness.setStatus(agent, 'running');
  harness.approvePlan(agent);
  assert.equal(modelName(agent), 'exec');
  harness.emit('agent/status', { agent, status: 'running' });
  assert.equal(original.selection?.model, 'exec');
  assert.deepEqual(calls.map((item) => item.model), ['exec']);
  router.dispose();
});
