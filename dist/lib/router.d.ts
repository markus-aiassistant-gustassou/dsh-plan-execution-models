/**
 * Envolve o modelo de cada agente principal para alternar entre planejar e
 * executar conforme o modo Plano, sem alterar o pacote instalado do DSH.
 *
 * O laço do agente lê `agent.model.current()` no começo da preparação de cada
 * passo. Envolver esse objeto é o único ponto que vê a seleção efetiva antes de
 * o passo capturá-la, inclusive quando o modo Plano muda durante um turno ou
 * quando o plano é aprovado no meio de um lote de ferramentas.
 *
 * Fora do modo Plano, o modelo de executar vale somente para executar um
 * plano aprovado, enquanto o agente trabalha: ao voltar ao estado ocioso, a
 * autorização é limpa e a seleção gravada volta ao modelo padrão conhecido do
 * agente, sem alterar o padrão global do DSH. Mensagens normais fora do modo
 * Plano não recebem o executor.
 *
 * @module dsh-plan-execution-models/lib/router
 */
import { roleSelection } from './default-selection.js';
import type { AgentLike, AgentModelState, ModelSelection, RouterConfig, RouterContext, RouterLogger, SessionLike } from './types.js';
/** Opções de construção do roteador. */
export interface ModelRouterOptions {
    ctx: RouterContext;
    config: RouterConfig;
    logger?: RouterLogger;
}
/** Roteador de modelo por agente. */
export declare class ModelRouter {
    private readonly ctx;
    private readonly config;
    private readonly logger;
    private readonly states;
    private bySession;
    private readonly disposers;
    private readonly warned;
    /** Cria o roteador vazio, sem ouvir eventos nem envolver agentes ainda. */
    constructor({ ctx, config, logger }: ModelRouterOptions);
    /** Registra os ouvintes e envolve os agentes que já existem. */
    start(): void;
    /** Remove os ouvintes e devolve cada agente ao objeto de modelo original. */
    dispose(): void;
    /** Registra um ouvinte e guarda o descarte, sem deixar o erro escapar do evento. */
    private listen;
    /** Envolve o modelo de um agente principal, uma única vez. */
    attach(agent: AgentLike): void;
    /** Solta o estado de um agente descartado pelo DSH. */
    detach(agent: AgentLike): void;
    /** Devolve a propriedade original somente se ainda formos o envolvimento ativo. */
    private restore;
    /** Lê o alvo efetivo do modo Plano; sem o serviço, não decide nada. */
    effectiveTarget(agent: AgentLike): boolean | null;
    /** Lê a configuração viva e escolhe o modelo do papel ativo. */
    private routeSelection;
    /** Volta a seleção automática ao padrão conhecido. */
    private restoreToDefaultNow;
    /** Leitura do modelo que aplica o par configurado antes do passo capturá-lo. */
    current(state: AgentModelState): unknown;
    /** Escolha feita por fora do plugin, como o seletor de modelo do DSH. */
    select(state: AgentModelState, selection: ModelSelection): unknown;
    /** Ao ficar ocioso fora do modo Plano, devolve a conversa ao modelo padrão. */
    onAgentStatus(agent: AgentLike, status: string): void;
    /** Desligar o modo Plano entre turnos também devolve a conversa ao padrão. */
    restoreAfterPlanOff(state: AgentModelState): void;
    /** Marca escolhas manuais, a aprovação do plano e o desligamento entre turnos. */
    onSessionEvent(session: SessionLike, event: {
        type?: string;
        data?: unknown;
    }): void;
    /** Registra um aviso uma vez por tipo para não poluir o log a cada passo. */
    private warnOnce;
}
export { roleSelection };
