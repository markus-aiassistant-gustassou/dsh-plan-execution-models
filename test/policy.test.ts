import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  decideRoute,
  effectivePlanTarget,
  isSubagentSession,
  readValue,
  sameSelection,
  selectionForRole,
} from '../dist/lib/policy.js';

test('readValue resolve referência volátil e mantém valor simples', () => {
  assert.equal(readValue({ get: () => 'x' }), 'x');
  assert.equal(readValue('y'), 'y');
  assert.equal(readValue(undefined), undefined);
});

test('effectivePlanTarget prefere a seleção pendente e aceita pendente falso', () => {
  assert.equal(effectivePlanTarget({ active: true }), true);
  assert.equal(effectivePlanTarget({ active: false }), false);
  assert.equal(effectivePlanTarget({ active: true, pending: false }), false);
  assert.equal(effectivePlanTarget({ active: false, pending: true }), true);
  assert.equal(effectivePlanTarget(undefined), null);
  assert.equal(effectivePlanTarget({}), null);
});

test('selectionForRole monta a seleção e ignora campos vazios ou esforço vazio', () => {
  const planner = {
    provider: { get: () => ' deepseek ' },
    model: { get: () => ' reasoner ' },
    reasoningEffort: { get: () => ' high ' },
  };
  assert.deepEqual(selectionForRole(planner), {
    provider: 'deepseek',
    model: 'reasoner',
    reasoningEffort: 'high',
  });
  assert.deepEqual(selectionForRole({ provider: 'p', model: 'm', reasoningEffort: '' }), {
    provider: 'p',
    model: 'm',
  });
  assert.equal(selectionForRole({ provider: '', model: 'm' }), null);
  assert.equal(selectionForRole(null), null);
});

test('sameSelection separa rotas e esforço ausente', () => {
  assert.equal(sameSelection({ provider: 'p', model: 'm' }, { provider: 'p', model: 'm' }), true);
  assert.equal(
    sameSelection({ provider: 'p', model: 'm', reasoningEffort: 'high' }, { provider: 'p', model: 'm' }),
    false,
  );
  assert.equal(sameSelection({ provider: 'p', model: 'm' }, { provider: 'p', model: 'n' }), false);
  assert.equal(sameSelection(null, null), true);
  assert.equal(sameSelection(null, { provider: 'p', model: 'm' }), false);
});

test('decideRoute usa o executor fora do Plano só com execução aprovada e não decide nos demais bloqueios', () => {
  const planner = { provider: 'p', model: 'plan' };
  const executor = { provider: 'p', model: 'exec' };
  const base = { enabled: true, manual: false, planner, executor };
  assert.equal(decideRoute({ ...base, target: true })?.model, 'plan');
  assert.equal(decideRoute({ ...base, target: true, executionApproved: true })?.model, 'plan');
  assert.equal(decideRoute({ ...base, target: false }), null);
  assert.equal(decideRoute({ ...base, target: false, executionApproved: false }), null);
  assert.equal(decideRoute({ ...base, target: false, executionApproved: true })?.model, 'exec');
  assert.equal(decideRoute({ ...base, target: null }), null);
  assert.equal(decideRoute({ ...base, target: true, manual: true }), null);
  assert.equal(decideRoute({ ...base, target: false, executionApproved: true, manual: true }), null);
  assert.equal(decideRoute({ ...base, target: true, enabled: false }), null);
  assert.equal(decideRoute({ ...base, target: true, planner: { provider: '', model: '' } }), null);
  assert.equal(decideRoute({ ...base, target: false, executionApproved: true, executor: { provider: '', model: '' } }), null);
});

test('isSubagentSession reconhece origem e profundidade', () => {
  assert.equal(isSubagentSession({ header: { origin: 'subagent' } }), true);
  assert.equal(isSubagentSession({ header: { delegationDepth: 1 } }), true);
  assert.equal(isSubagentSession({ header: { origin: 'side', delegationDepth: 0 } }), false);
  assert.equal(isSubagentSession({ header: {} }), false);
  assert.equal(isSubagentSession({}), false);
});
