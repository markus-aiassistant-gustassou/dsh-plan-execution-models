/**
 * Modelo padrão conhecido de cada agente e as restaurações ligadas a ele.
 *
 * Fora do modo Plano, o modelo de executar vale somente na execução de um
 * plano aprovado, enquanto o agente trabalha. Ao ficar ocioso, a seleção
 * gravada volta para este padrão. O
 * padrão global do DSH é apenas lido; ele nunca é gravado por este módulo.
 *
 * @module dsh-plan-execution-models/lib/default-selection
 */

import { readValue, sameSelection, selectionForRole } from './policy.js';
import type {
  AgentLike,
  AgentModelState,
  ModelSelection,
  RouterConfig,
  RouterContext,
  WarnOnce,
} from './types.js';

/** Normaliza uma seleção completa de modelo, ou devolve null. */
export function normalizeSelection(selection: unknown): ModelSelection | null {
  return selectionForRole(selection);
}

/** Lê a seleção de um papel da configuração viva. */
export function roleSelection(config: RouterConfig, role: 'planner' | 'executor'): ModelSelection | null {
  return selectionForRole(config[role]);
}

/** Lê o modelo padrão vivo do DSH, ou das opções do agente, sem gravar nada. */
export function resolveLiveDefault(ctx: RouterContext, agent: AgentLike, warn: WarnOnce): ModelSelection | null {
  let service: unknown;
  try {
    if (typeof ctx.get === 'function') service = ctx.get('agentDefaultModel');
  } catch (error) {
    warn('default-service', 'serviço do modelo padrão indisponível', error);
  }
  if ((service === undefined || service === null) && ctx && typeof ctx === 'object') {
    try {
      if ('agentDefaultModel' in ctx) service = ctx.agentDefaultModel;
    } catch {
      service = undefined;
    }
  }
  if (service && typeof service === 'object') {
    const currentSelection = (service as { currentSelection?: unknown }).currentSelection;
    if (typeof currentSelection === 'function') {
      try {
        const selected = normalizeSelection((currentSelection as () => unknown).call(service));
        if (selected) return selected;
      } catch (error) {
        warn('default-selection', 'falha ao ler o modelo padrão', error);
      }
    }
  }
  try {
    const options = agent.options;
    if (options && typeof options === 'object') {
      const selected = normalizeSelection({
        provider: options.provider,
        model: options.model,
        reasoningEffort: options.reasoningEffort,
      });
      if (selected) return selected;
    }
  } catch (error) {
    warn('default-options', 'falha ao ler as opções de modelo do agente', error);
  }
  return null;
}

/** Devolve o padrão conhecido, atualizando-o do serviço vivo salvo escolha manual. */
export function refreshDefault(ctx: RouterContext, state: AgentModelState, warn: WarnOnce): ModelSelection | null {
  if (state.defaultFromManual && state.defaultSelection) return state.defaultSelection;
  const live = resolveLiveDefault(ctx, state.agent, warn);
  if (live) {
    state.defaultSelection = { ...live };
    state.defaultFromManual = false;
  }
  return state.defaultSelection;
}

/** Grava a seleção automática do plugin e lembra qual papel foi aplicado. */
export function selectAuto(state: AgentModelState, selection: ModelSelection): void {
  state.writingAuto = true;
  try {
    state.original.select(selection);
  } finally {
    state.writingAuto = false;
  }
  state.autoSelection = { ...selection };
}

/** Registra uma escolha manual: ela vira o padrão conhecido do agente. */
export function captureManual(state: AgentModelState, selection: unknown, target: boolean | null): void {
  const normalized = normalizeSelection(selection);
  if (normalized) {
    state.defaultSelection = { ...normalized };
    state.defaultFromManual = true;
  }
  state.autoSelection = null;
  if (target === true) {
    state.manual = true;
    return;
  }
  if (target === false && state.agent.status === 'idle') {
    state.manual = false;
    return;
  }
  if (target === false && state.agent.status === 'running') {
    state.manual = true;
    return;
  }
  state.manual = true;
}

/** Volta a seleção gravada ao padrão quando ela é automática do plugin. */
export function restoreToDefault(
  ctx: RouterContext,
  config: RouterConfig,
  state: AgentModelState,
  warn: WarnOnce,
  { stuckClean = false }: { stuckClean?: boolean } = {},
): boolean {
  if (state.agent.model !== state.wrapper) return false;
  const desired = refreshDefault(ctx, state, warn);
  if (!desired) return false;
  let existing: ModelSelection | null = null;
  try {
    existing = normalizeSelection(state.original.current());
  } catch {
    return false;
  }
  if (!existing || sameSelection(existing, desired)) return false;
  let shouldRestore = state.autoSelection !== null && sameSelection(existing, state.autoSelection);
  if (!shouldRestore && stuckClean) {
    const executor = roleSelection(config, 'executor');
    const planner = roleSelection(config, 'planner');
    shouldRestore = (executor !== null && sameSelection(existing, executor))
      || (planner !== null && sameSelection(existing, planner));
  }
  if (!shouldRestore) return false;
  selectAuto(state, desired);
  return true;
}

/** Limpa, ao acompanhar um agente ocioso, o executor preso pela versão anterior. */
export function cleanStuckExecutor(
  ctx: RouterContext,
  config: RouterConfig,
  state: AgentModelState,
  warn: WarnOnce,
): void {
  try {
    if (state.agent.status === 'running') return;
    if (readValue(config.enabled) === false) return;
    if (state.target !== false) return;
    if (state.agent.model !== state.wrapper) return;
    const planner = roleSelection(config, 'planner');
    const executor = roleSelection(config, 'executor');
    if (planner === null || executor === null) return;
    const existing = normalizeSelection(state.original.current());
    if (!existing || !sameSelection(existing, executor)) return;
    const live = resolveLiveDefault(ctx, state.agent, warn);
    const desired = live && !sameSelection(existing, live) ? live : state.defaultSelection;
    if (!desired || sameSelection(existing, desired)) return;
    state.writingAuto = true;
    try {
      state.original.select(desired);
    } finally {
      state.writingAuto = false;
    }
    state.defaultSelection = { ...desired };
    state.defaultFromManual = false;
  } catch (error) {
    warn('clean-stuck-executor', 'falha ao limpar o modelo de executar preso', error);
  }
}
