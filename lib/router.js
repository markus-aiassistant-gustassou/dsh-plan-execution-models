/**
 * Envolve o modelo de cada agente principal para alternar entre planejar e
 * executar conforme o modo Plano, sem alterar o pacote instalado do DSH.
 *
 * O laço do agente lê `agent.model.current()` no começo da preparação de cada
 * passo. Envolver esse objeto é o único ponto que vê a seleção efetiva antes de
 * o passo capturá-la, inclusive quando o modo Plano muda durante um turno ou
 * quando o plano é aprovado no meio de um lote de ferramentas.
 *
 * @module dsh-plan-execution-models/lib/router
 */

import {
  decideRoute,
  effectivePlanTarget,
  isSubagentSession,
  readValue,
  sameSelection,
} from './policy.js';

/**
 * Roteador de modelo por agente.
 */
export class ModelRouter {
  /**
   * Cria o roteador vazio, sem ouvir eventos nem envolver agentes ainda.
   * @param {object} options
   * @param {object} options.ctx contexto Cordis do plugin
   * @param {object} options.config configuração da linha, com campos voláteis
   * @param {{warn?: Function}} [options.logger] logger opcional
   */
  constructor({ ctx, config, logger }) {
    this.ctx = ctx;
    this.config = config ?? {};
    this.logger = logger ?? console;
    this.states = new Map();
    this.bySession = new WeakMap();
    this.disposers = [];
    this.warned = new Set();
  }

  /** Registra os ouvintes e envolve os agentes que já existem. */
  start() {
    this.listen('agent/created', ({ agent }) => this.attach(agent));
    this.listen('agent/disposed', ({ agent }) => this.detach(agent));
    this.listen('session/event', (session, event) => this.onSessionEvent(session, event));
    const agents = typeof this.ctx.agents?.list === 'function' ? this.ctx.agents.list() : [];
    for (const agent of agents) this.attach(agent);
  }

  /** Remove os ouvintes e devolve cada agente ao objeto de modelo original. */
  dispose() {
    for (const dispose of this.disposers.splice(0)) {
      try {
        dispose();
      } catch (error) {
        this.warnOnce('dispose-listener', 'falha ao remover ouvinte', error);
      }
    }
    for (const state of this.states.values()) this.restore(state);
    this.states.clear();
    this.bySession = new WeakMap();
  }

  /** Registra um ouvinte e guarda o descarte, sem deixar o erro escapar do evento. */
  listen(event, handler) {
    if (typeof this.ctx.on !== 'function') return;
    try {
      const dispose = this.ctx.on(event, (...args) => {
        try {
          handler(...args);
        } catch (error) {
          this.warnOnce(`listener:${event}`, `falha no ouvinte de ${event}`, error);
        }
      });
      if (typeof dispose === 'function') this.disposers.push(dispose);
    } catch (error) {
      this.warnOnce(`listen:${event}`, `falha ao registrar ouvinte de ${event}`, error);
    }
  }

  /**
   * Envolve o modelo de um agente principal, uma única vez.
   * @param {object} agent
   */
  attach(agent) {
    if (agent === null || typeof agent !== 'object' || this.states.has(agent)) return;
    if (isSubagentSession(agent.session)) return;
    const original = agent.model;
    if (original === null || typeof original !== 'object'
      || typeof original.current !== 'function' || typeof original.select !== 'function') {
      this.warnOnce('no-model', 'agente sem objeto de modelo compatível; o plugin não vai alterá-lo');
      return;
    }
    let descriptor;
    try {
      descriptor = Object.getOwnPropertyDescriptor(agent, 'model');
    } catch (error) {
      this.warnOnce('descriptor', 'não foi possível ler a propriedade model do agente', error);
      return;
    }
    const state = {
      agent,
      original,
      descriptor,
      wrapper: null,
      target: this.effectiveTarget(agent),
      manual: false,
      writingAuto: false,
    };
    state.wrapper = {
      current: () => this.current(state),
      select: (selection) => this.select(state, selection),
    };
    try {
      Object.defineProperty(agent, 'model', {
        value: state.wrapper,
        configurable: true,
        writable: true,
        enumerable: descriptor?.enumerable ?? true,
      });
      if (agent.model !== state.wrapper) {
        this.warnOnce('replace-pin', 'a propriedade model do agente não aceitou o envolvimento');
        return;
      }
    } catch (error) {
      this.warnOnce('replace', 'não foi possível envolver o modelo do agente', error);
      return;
    }
    this.states.set(agent, state);
    this.bySession.set(agent.session, state);
  }

  /** Solta o estado de um agente descartado pelo DSH. */
  detach(agent) {
    const state = this.states.get(agent);
    if (state === undefined) return;
    this.states.delete(agent);
    this.bySession.delete(agent.session);
    this.restore(state);
  }

  /** Devolve a propriedade original somente se ainda formos o envolvimento ativo. */
  restore(state) {
    if (state.agent.model !== state.wrapper) return;
    try {
      if (state.descriptor === undefined) delete state.agent.model;
      else Object.defineProperty(state.agent, 'model', state.descriptor);
    } catch (error) {
      this.warnOnce('restore', 'não foi possível restaurar o modelo original do agente', error);
    }
  }

  /** Lê o alvo efetivo do modo Plano; sem o serviço, não decide nada. */
  effectiveTarget(agent) {
    let planMode;
    try {
      if (typeof this.ctx.agentPresets?.serviceFor === 'function') {
        planMode = this.ctx.agentPresets.serviceFor(agent, 'planMode');
      }
      if (planMode === undefined && typeof this.ctx.get === 'function') {
        planMode = this.ctx.get('planMode');
      }
    } catch (error) {
      this.warnOnce('plan-service', 'serviço do modo Plano indisponível', error);
      return null;
    }
    if (planMode === null || planMode === undefined || typeof planMode.get !== 'function') return null;
    try {
      return effectivePlanTarget(planMode.get(agent));
    } catch (error) {
      this.warnOnce('plan-state', 'falha ao ler o estado do modo Plano', error);
      return null;
    }
  }

  /** Lê a configuração viva e escolhe o modelo do papel ativo. */
  routeSelection(state, target) {
    const enabled = readValue(this.config.enabled) !== false;
    const selection = decideRoute({
      enabled,
      target,
      manual: state.manual,
      planner: this.config.planner,
      executor: this.config.executor,
    });
    return selection;
  }

  /** Leitura do modelo que aplica o par configurado antes do passo capturá-lo. */
  current(state) {
    try {
      /** Lê o modelo original sem aplicar o par configurado. */
      const base = () => state.original.current();
      if (readValue(this.config.enabled) === false) return base();
      const target = this.effectiveTarget(state.agent);
      if (target === null) return base();
      if (target !== state.target) {
        state.target = target;
        state.manual = false;
      }
      if (state.manual) return base();
      const selection = this.routeSelection(state, target);
      if (selection === null) return base();
      const existing = base();
      if (!sameSelection(existing, selection)) {
        state.writingAuto = true;
        try {
          state.original.select(selection);
        } finally {
          state.writingAuto = false;
        }
      }
      return base() ?? selection;
    } catch (error) {
      this.warnOnce('route', 'falha ao aplicar o modelo do modo Plano; mantendo o modelo atual', error);
      try {
        return state.original.current();
      } catch {
        return undefined;
      }
    }
  }

  /** Escolha feita por fora do plugin, como o seletor de modelo do DSH. */
  select(state, selection) {
    const result = state.original.select(selection);
    state.manual = true;
    return result;
  }

  /** Marca escolhas feitas diretamente no modelo original como manuais. */
  onSessionEvent(session, event) {
    if (event?.type !== 'model/selection') return;
    const state = this.bySession.get(session);
    if (state === undefined || state.writingAuto) return;
    state.manual = true;
  }

  /** Registra um aviso uma vez por tipo para não poluir o log a cada passo. */
  warnOnce(key, message, error) {
    if (this.warned.has(key)) return;
    this.warned.add(key);
    const warn = this.logger?.warn;
    if (typeof warn !== 'function') return;
    try {
      warn.call(this.logger, `plan-execution-models: ${message}`, error);
    } catch {
      /* o log não pode derrubar a conversa */
    }
  }
}
