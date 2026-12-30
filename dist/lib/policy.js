/**
 * Regras puras do roteamento de modelo entre planejar e executar.
 *
 * O host lê os campos voláteis da configuração como referências com `.get()`;
 * as funções daqui aceitam tanto a referência quanto o valor já resolvido.
 *
 * @module dsh-plan-execution-models/lib/policy
 */
/** Resolve um campo volátil ou devolve o valor simples. */
export function readValue(value) {
    if (value !== null && typeof value === 'object' && 'get' in value) {
        const getter = value.get;
        if (typeof getter === 'function') {
            return readValue(getter.call(value));
        }
    }
    return value;
}
/**
 * Converte o estado devolvido por `planMode.get()` no alvo efetivo.
 * Uma seleção pendente vale mais que o estado já registrado, porque é ela que
 * vai valer no próximo passo aceito.
 */
export function effectivePlanTarget(view) {
    if (view === null || typeof view !== 'object')
        return null;
    const record = view;
    if (typeof record.pending === 'boolean')
        return record.pending;
    if (typeof record.active === 'boolean')
        return record.active;
    return null;
}
/** Normaliza um texto opcional, aparando espaços. */
function text(value) {
    return typeof value === 'string' ? value.trim() : '';
}
/** Monta a seleção de modelo de um papel da configuração. */
export function selectionForRole(role) {
    if (role === null || typeof role !== 'object')
        return null;
    const record = role;
    const provider = text(readValue(record.provider));
    const model = text(readValue(record.model));
    const reasoningEffort = text(readValue(record.reasoningEffort));
    if (provider === '' || model === '')
        return null;
    return {
        provider,
        model,
        ...(reasoningEffort === '' ? {} : { reasoningEffort }),
    };
}
/** Compara duas seleções completas, incluindo a ausência de esforço. */
export function sameSelection(left, right) {
    if (left === right)
        return true;
    if (left === null || right === null || left === undefined || right === undefined)
        return false;
    if (typeof left !== 'object' || typeof right !== 'object')
        return false;
    const a = left;
    const b = right;
    return a.provider === b.provider
        && a.model === b.model
        && (a.reasoningEffort ?? undefined) === (b.reasoningEffort ?? undefined);
}
/** Decide a seleção que deve valer agora. */
export function decideRoute({ enabled, target, manual, executionApproved, planner, executor }) {
    if (enabled === false || manual === true || target === null)
        return null;
    if (target === true)
        return selectionForRole(planner);
    return executionApproved === true ? selectionForRole(executor) : null;
}
/** Sessões de subagente não entram no par de modelos escolhido pelo usuário. */
export function isSubagentSession(session) {
    const header = session?.header;
    if (header === undefined || header === null || typeof header !== 'object')
        return false;
    if (header.origin === 'subagent')
        return true;
    return typeof header.delegationDepth === 'number' && header.delegationDepth > 0;
}
