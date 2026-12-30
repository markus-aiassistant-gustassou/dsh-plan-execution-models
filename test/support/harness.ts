/**
 * Agentes, sessões e ambiente falsos para os testes do roteador.
 *
 * Um único ambiente falso exercita eventos, modo Plano mutável, padrão
 * vivo mutável e configuração viva, como o host real os apresenta.
 */

import type { AgentLike, AgentModelLike, ModelSelection, RouterContext } from '../../src/lib/types.ts';

/** Papel mutável da configuração falsa. */
export interface FakeRole {
  provider: string;
  model: string;
  reasoningEffort?: string;
}

/** Configuração falsa mutável. */
export interface FakeConfig {
  enabled: boolean;
  planner: FakeRole;
  executor: FakeRole;
}

/** Modelo original falso, com a seleção corrente exposta. */
export interface FakeOriginal extends AgentModelLike {
  selection: ModelSelection | null;
  current(): ModelSelection | null;
  select(selection: ModelSelection): void;
}

/** Agente falso com sessão e modelo original. */
export interface FakeAgent extends AgentLike {
  session: { id: string; header: Record<string, unknown> };
  model: FakeOriginal;
  status: string;
  options: { provider: string; model: string } | null;
  onSelect?: (session: FakeAgent['session'], next: ModelSelection) => void;
}

/** Ambiente falso completo para um teste. */
export interface Harness {
  config: FakeConfig;
  ctx: RouterContext;
  defaultService: { currentSelection(): ModelSelection | undefined };
  wire(agent: FakeAgent): void;
  emit(event: string, ...args: unknown[]): void;
  setView(agent: FakeAgent, view: { active: boolean; pending?: boolean }): void;
  setStatus(agent: FakeAgent, status: string): void;
  exitPlanCall(agent: FakeAgent, callId: string): void;
  exitPlanResult(agent: FakeAgent, callId: string, options?: { isError?: boolean; text?: string }): void;
  approvePlan(agent: FakeAgent, callId?: string): void;
  warnings: unknown[][];
  logger: { warn(...args: unknown[]): number };
}

/** Opções de um agente falso. */
export interface MakeAgentOptions {
  header?: Record<string, unknown>;
  selection?: ModelSelection | null;
  status?: string;
  options?: { provider: string; model: string } | null;
}

/** Cria um agente falso com sessão, modelo original e descritor próprio. */
export function makeAgent({
  header = {},
  selection = { provider: 'p', model: 'default' },
  status = 'idle',
  options = { provider: 'p', model: 'default' },
}: MakeAgentOptions = {}): { agent: FakeAgent; session: FakeAgent['session']; original: FakeOriginal; calls: ModelSelection[] } {
  const session = { id: `s-${Math.random().toString(16).slice(2)}`, header };
  const calls: ModelSelection[] = [];
  const original: FakeOriginal = {
    selection,
    current: () => original.selection,
    select: (next) => {
      calls.push(next);
      original.selection = next;
      agent.onSelect?.(session, next);
    },
  };
  const agent: FakeAgent = { session, model: original, status, options };
  return { agent, session, original, calls };
}

/** Nome do modelo corrente de um agente falso. */
export function modelName(agent: FakeAgent): string {
  return (agent.model.current() as ModelSelection).model;
}

/** Opções do ambiente falso. */
export interface MakeHarnessOptions {
  agents?: FakeAgent[];
  planMode?: boolean;
  config?: Partial<FakeConfig>;
  defaultSelection?: ModelSelection | null;
}

/** Ambiente falso com evento, agentes, modo Plano e configuração mutável. */
export function makeHarness({
  agents = [],
  planMode = true,
  config = {},
  defaultSelection = { provider: 'p', model: 'default' },
}: MakeHarnessOptions = {}): Harness {
  const listeners = new Map<string, Array<(...args: never[]) => void>>();
  const views = new Map<FakeAgent, { active: boolean; pending?: boolean }>();
  const holder: { defaultSelection: ModelSelection | null } = { defaultSelection };
  const defaultService = {
    currentSelection: (): ModelSelection | undefined => (holder.defaultSelection ? { ...holder.defaultSelection } : undefined),
  };
  let harness!: Harness;
  const ctx: RouterContext = {
    on(event: string, handler: (...args: never[]) => void) {
      const list = listeners.get(event) ?? [];
      list.push(handler);
      listeners.set(event, list);
      return () => {
        const current = listeners.get(event) ?? [];
        listeners.set(event, current.filter((item) => item !== handler));
      };
    },
    agents: { list: () => agents as unknown[] },
    agentPresets: {
      serviceFor(agentArg: unknown, name: string) {
        if (name !== 'planMode' || planMode === false) return undefined;
        return { get: (target: unknown) => views.get(target as FakeAgent) ?? { active: false } };
      },
    },
    get: (name: string) => (name === 'agentDefaultModel' ? defaultService : undefined),
  };
  harness = {
    config: {
      enabled: true,
      planner: { provider: 'p', model: 'plan' },
      executor: { provider: 'p', model: 'exec' },
      ...config,
    },
    ctx,
    defaultService,
    wire(agent: FakeAgent) {
      agent.onSelect = (session, next) => {
        harness.emit('session/event', session, { type: 'model/selection', data: next });
      };
    },
    emit(event: string, ...args: unknown[]) {
      for (const handler of [...(listeners.get(event) ?? [])]) {
        (handler as (...a: unknown[]) => void)(...args);
      }
    },
    setView(agent: FakeAgent, view: { active: boolean; pending?: boolean }) {
      views.set(agent, view);
    },
    setStatus(agent: FakeAgent, status: string) {
      agent.status = status;
      harness.emit('agent/status', { agent, status });
    },
    exitPlanCall(agent: FakeAgent, callId: string) {
      harness.emit('session/event', agent.session, {
        type: 'tool/call',
        data: { turn: 1, step: 1, callId, name: 'exit_plan_mode', arguments: '{"plan":"# Plano"}' },
      });
    },
    exitPlanResult(agent: FakeAgent, callId: string, options: { isError?: boolean; text?: string } = {}) {
      const text = options.text ?? 'Plan approved — plan mode exited; carry out the plan starting with your next step.';
      harness.emit('session/event', agent.session, {
        type: 'tool/result',
        data: {
          turn: 1,
          step: 1,
          message: {
            role: 'tool',
            toolCallId: callId,
            source: { kind: 'tool', callId },
            content: [{ type: 'text', text }],
          },
          isError: options.isError ?? false,
        },
      });
    },
    approvePlan(agent: FakeAgent, callId?: string) {
      const id = callId ?? `call-plan-${Math.random().toString(16).slice(2)}`;
      harness.exitPlanCall(agent, id);
      harness.setView(agent, { active: true, pending: false });
      harness.exitPlanResult(agent, id);
    },
    warnings: [],
    logger: {
      warn: (...args: unknown[]) => harness.warnings.push(args),
    },
  };
  for (const agent of agents) harness.wire(agent);
  return harness;
}
