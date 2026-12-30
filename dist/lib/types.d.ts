/**
 * Tipos estruturais mínimos usados pelo roteador de modelo.
 *
 * O host lê agentes, sessões e serviços do DSH por forma observada, sem
 * depender de tipos internos que mudam entre versões.
 *
 * @module dsh-plan-execution-models/lib/types
 */
/** Seleção completa de modelo, com esforço opcional. */
export interface ModelSelection {
    provider: string;
    model: string;
    reasoningEffort?: string;
}
/** Objeto de modelo de um agente, como o DSH o expõe. */
export interface AgentModelLike {
    current(): unknown;
    select(selection: ModelSelection): unknown;
}
/** Cabeçalho de sessão usado para reconhecer subagentes. */
export interface SessionHeaderLike {
    origin?: unknown;
    delegationDepth?: unknown;
}
/** Sessão mínima observada pelo roteador. */
export interface SessionLike {
    header?: SessionHeaderLike;
    id?: unknown;
}
/** Opções iniciais de modelo de um agente, quando acessíveis. */
export interface AgentOptionsLike {
    provider?: unknown;
    model?: unknown;
    reasoningEffort?: unknown;
}
/** Agente mínimo observado pelo roteador. */
export interface AgentLike {
    session?: SessionLike;
    model?: AgentModelLike;
    status?: string;
    options?: AgentOptionsLike | null;
}
/** Contexto Cordis mínimo usado pelo roteador. */
export interface RouterContext {
    on?: (event: string, handler: (...args: never[]) => void) => unknown;
    agents?: {
        list?: () => unknown[];
    };
    agentPresets?: {
        serviceFor?: (agent: unknown, name: string) => unknown;
    };
    get?: (name: string) => unknown;
    [key: string]: unknown;
}
/** Logger mínimo: só o aviso é usado. */
export interface RouterLogger {
    warn?: (message: string, error?: unknown) => void;
}
/** Função de aviso único do roteador. */
export type WarnOnce = (key: string, message: string, error?: unknown) => void;
/** Configuração viva da linha, com campos voláteis ainda não resolvidos. */
export interface RouterConfig {
    enabled?: unknown;
    planner?: unknown;
    executor?: unknown;
}
/** Estado que o roteador guarda para cada agente acompanhado. */
export interface AgentModelState {
    agent: AgentLike;
    original: AgentModelLike;
    descriptor: PropertyDescriptor | undefined;
    wrapper: AgentModelLike | null;
    target: boolean | null;
    manual: boolean;
    writingAuto: boolean;
    defaultSelection: ModelSelection | null;
    defaultFromManual: boolean;
    autoSelection: ModelSelection | null;
    /** Execução de um plano aprovado autorizada para a resposta atual. */
    executionApproved: boolean;
    /** Aprovação vista antes de o modo Plano virar inativo; consumida no primeiro passo fora dele. */
    approvedPlanPending: boolean;
    /** Chamadas de `exit_plan_mode` em andamento, pelo callId. */
    exitPlanCalls: Set<string>;
}
