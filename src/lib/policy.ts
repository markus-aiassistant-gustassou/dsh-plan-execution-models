/**
 * Regras puras do roteamento de modelo entre planejar e executar.
 *
 * O host lê os campos voláteis da configuração como referências com `.get()`;
 * as funções daqui aceitam tanto a referência quanto o valor já resolvido.
 *
 * @module dsh-plan-execution-models/lib/policy
 */

import type { ModelSelection, SessionLike } from './types.js';

/** Resolve um campo volátil ou devolve o valor simples. */
export function readValue(value: unknown): unknown {
  if (value !== null && typeof value === 'object' && 'get' in value) {
    const getter = (value as { get?: unknown }).get;
    if (typeof getter === 'function') {
      return readValue((getter as () => unknown).call(value));
    }
  }
  return value;
}

/**
 * Converte o estado devolvido por `planMode.get()` no alvo efetivo.
 * Uma seleção pendente vale mais que o estado já registrado, porque é ela que
 * vai valer no próximo passo aceito.
 */
export function effectivePlanTarget(view: unknown): boolean | null {
  if (view === null || typeof view !== 'object') return null;
  const record = view as { pending?: unknown; active?: unknown };
  if (typeof record.pending === 'boolean') return record.pending;
  if (typeof record.active === 'boolean') return record.active;
  return null;
}

/** Normaliza um texto opcional, aparando espaços. */
function text(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

/** Monta a seleção de modelo de um papel da configuração. */
export function selectionForRole(role: unknown): ModelSelection | null {
  if (role === null || typeof role !== 'object') return null;
  const record = role as { provider?: unknown; model?: unknown; reasoningEffort?: unknown };
  const provider = text(readValue(record.provider));
  const model = text(readValue(record.model));
  const reasoningEffort = text(readValue(record.reasoningEffort));
  if (provider === '' || model === '') return null;
  return {
    provider,
    model,
    ...(reasoningEffort === '' ? {} : { reasoningEffort }),
  };
}

/** Compara duas seleções completas, incluindo a ausência de esforço. */
export function sameSelection(left: unknown, right: unknown): boolean {
  if (left === right) return true;
  if (left === null || right === null || left === undefined || right === undefined) return false;
  if (typeof left !== 'object' || typeof right !== 'object') return false;
  const a = left as { provider?: unknown; model?: unknown; reasoningEffort?: unknown };
  const b = right as { provider?: unknown; model?: unknown; reasoningEffort?: unknown };
  return a.provider === b.provider
    && a.model === b.model
    && (a.reasoningEffort ?? undefined) === (b.reasoningEffort ?? undefined);
}

/** Entrada da decisão de rota. */
export interface DecideRouteInput {
  enabled: boolean;
  target: boolean | null;
  manual: boolean;
  /** Só vale fora do modo Plano quando um plano foi aprovado para esta resposta. */
  executionApproved?: boolean;
  planner: unknown;
  executor: unknown;
}

/** Decide a seleção que deve valer agora. */
export function decideRoute({ enabled, target, manual, executionApproved, planner, executor }: DecideRouteInput): ModelSelection | null {
  if (enabled === false || manual === true || target === null) return null;
  if (target === true) return selectionForRole(planner);
  return executionApproved === true ? selectionForRole(executor) : null;
}

/** Sessões de subagente não entram no par de modelos escolhido pelo usuário. */
export function isSubagentSession(session: SessionLike | undefined): boolean {
  const header = session?.header;
  if (header === undefined || header === null || typeof header !== 'object') return false;
  if (header.origin === 'subagent') return true;
  return typeof header.delegationDepth === 'number' && header.delegationDepth > 0;
}
