/**
 * Regras puras do roteamento de modelo entre planejar e executar.
 *
 * O host lê os campos voláteis da configuração como referências com `.get()`;
 * as funções daqui aceitam tanto a referência quanto o valor já resolvido.
 *
 * @module dsh-plan-execution-models/lib/policy
 */

/**
 * Resolve um campo volátil ou devolve o valor simples.
 * @param {unknown} value valor cru ou referência com `.get()`
 * @returns {unknown} valor resolvido
 */
export function readValue(value) {
  if (value !== null && typeof value === 'object' && typeof value.get === 'function') {
    return readValue(value.get());
  }
  return value;
}

/**
 * Converte o estado devolvido por `ctx.planMode.get()` no alvo efetivo.
 * Uma seleção pendente vale mais que o estado já registrado, porque é ela que
 * vai valer no próximo passo aceito.
 * @param {unknown} view retorno de `ctx.planMode.get()`
 * @returns {boolean | null} true para planejar, false para executar, null sem serviço
 */
export function effectivePlanTarget(view) {
  if (view === null || typeof view !== 'object') return null;
  if (typeof view.pending === 'boolean') return view.pending;
  if (typeof view.active === 'boolean') return view.active;
  return null;
}

/** Normaliza um texto opcional, aparando espaços. @param {unknown} value */
function text(value) {
  return typeof value === 'string' ? value.trim() : '';
}

/**
 * Monta a seleção de modelo de um papel da configuração.
 * @param {unknown} role objeto `planner` ou `executor`
 * @returns {{provider: string, model: string, reasoningEffort?: string} | null}
 */
export function selectionForRole(role) {
  if (role === null || typeof role !== 'object') return null;
  const provider = text(readValue(role.provider));
  const model = text(readValue(role.model));
  const reasoningEffort = text(readValue(role.reasoningEffort));
  if (provider === '' || model === '') return null;
  return {
    provider,
    model,
    ...(reasoningEffort === '' ? {} : { reasoningEffort }),
  };
}

/**
 * Compara duas seleções completas, incluindo a ausência de esforço.
 * @param {unknown} left
 * @param {unknown} right
 * @returns {boolean}
 */
export function sameSelection(left, right) {
  if (left === right) return true;
  if (left === null || right === null || left === undefined || right === undefined) return false;
  if (typeof left !== 'object' || typeof right !== 'object') return false;
  return left.provider === right.provider
    && left.model === right.model
    && (left.reasoningEffort ?? undefined) === (right.reasoningEffort ?? undefined);
}

/**
 * Decide a seleção que deve valer agora.
 * @param {object} input
 * @param {boolean} input.enabled
 * @param {boolean | null} input.target
 * @param {boolean} input.manual
 * @param {unknown} input.planner
 * @param {unknown} input.executor
 * @returns {{provider: string, model: string, reasoningEffort?: string} | null}
 */
export function decideRoute({ enabled, target, manual, planner, executor }) {
  if (enabled === false || manual === true || target === null) return null;
  return selectionForRole(target ? planner : executor);
}

/**
 * Sessões de subagente não entram no par de modelos escolhido pelo usuário.
 * @param {unknown} session
 * @returns {boolean}
 */
export function isSubagentSession(session) {
  const header = typeof session?.header === 'object' ? session.header : undefined;
  if (header === undefined) return false;
  if (header.origin === 'subagent') return true;
  return typeof header.delegationDepth === 'number' && header.delegationDepth > 0;
}
