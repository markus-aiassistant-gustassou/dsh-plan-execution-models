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
import type { AgentLike, AgentModelState, ModelSelection, RouterConfig, RouterContext, WarnOnce } from './types.js';
/** Normaliza uma seleção completa de modelo, ou devolve null. */
export declare function normalizeSelection(selection: unknown): ModelSelection | null;
/** Lê a seleção de um papel da configuração viva. */
export declare function roleSelection(config: RouterConfig, role: 'planner' | 'executor'): ModelSelection | null;
/** Lê o modelo padrão vivo do DSH, ou das opções do agente, sem gravar nada. */
export declare function resolveLiveDefault(ctx: RouterContext, agent: AgentLike, warn: WarnOnce): ModelSelection | null;
/** Devolve o padrão conhecido, atualizando-o do serviço vivo salvo escolha manual. */
export declare function refreshDefault(ctx: RouterContext, state: AgentModelState, warn: WarnOnce): ModelSelection | null;
/** Grava a seleção automática do plugin e lembra qual papel foi aplicado. */
export declare function selectAuto(state: AgentModelState, selection: ModelSelection): void;
/** Registra uma escolha manual: ela vira o padrão conhecido do agente. */
export declare function captureManual(state: AgentModelState, selection: unknown, target: boolean | null): void;
/** Volta a seleção gravada ao padrão quando ela é automática do plugin. */
export declare function restoreToDefault(ctx: RouterContext, config: RouterConfig, state: AgentModelState, warn: WarnOnce, { stuckClean }?: {
    stuckClean?: boolean;
}): boolean;
/** Limpa, ao acompanhar um agente ocioso, o executor preso pela versão anterior. */
export declare function cleanStuckExecutor(ctx: RouterContext, config: RouterConfig, state: AgentModelState, warn: WarnOnce): void;
