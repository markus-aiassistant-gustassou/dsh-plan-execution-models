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
export declare function readValue(value: unknown): unknown;
/**
 * Converte o estado devolvido por `planMode.get()` no alvo efetivo.
 * Uma seleção pendente vale mais que o estado já registrado, porque é ela que
 * vai valer no próximo passo aceito.
 */
export declare function effectivePlanTarget(view: unknown): boolean | null;
/** Monta a seleção de modelo de um papel da configuração. */
export declare function selectionForRole(role: unknown): ModelSelection | null;
/** Compara duas seleções completas, incluindo a ausência de esforço. */
export declare function sameSelection(left: unknown, right: unknown): boolean;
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
export declare function decideRoute({ enabled, target, manual, executionApproved, planner, executor }: DecideRouteInput): ModelSelection | null;
/** Sessões de subagente não entram no par de modelos escolhido pelo usuário. */
export declare function isSubagentSession(session: SessionLike | undefined): boolean;
