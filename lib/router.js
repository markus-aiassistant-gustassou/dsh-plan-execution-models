/**
 * Envolve o modelo de cada agente principal para alternar entre planejar e
 * executar conforme o modo Plano, sem alterar o pacote instalado do DSH.
 *
 * O laço do agente lê `agent.model.current()` no começo da preparação de cada
 * passo. Envolver esse objeto é o único ponto que vê a seleção efetiva antes de
 * o passo capturá-la, inclusive quando o modo Plano muda durante um turno ou
 * quando o plano é aprovado no meio de um lote de ferramentas.
 *
 * Fora do modo Plano, o modelo de executar vale somente enquanto o agente
 * trabalha: ao voltar ao estado ocioso, a seleção gravada volta ao modelo
 * padrão conhecido do agente, sem alterar o padrão global do DSH.
 *
 * @module dsh-plan-execution-models/lib/router
 */

import {
  decideRoute,
  effectivePlanTarget,
  isSubagentSession,
  readValue,
  sameSelection,
  selectionForRole,
} from './policy.js';

/**
 * Normaliza uma seleção completa de modelo, ou devolve null.
 * @param {unknown} selection seleção crua
 * @returns {{provider: string, model: string, reasoningEffort?: string} | null}
 */
function normalizeSelection(selection) {
  return selectionForRole(selection);
}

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
    this.listen('agent/status', ({ agent, status }) => this.onAgentStatus(agent, status));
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
    for (const state of this.states.values()) {
      try {
        if (state.autoSelection !== null) this.restoreToDefault(state);
      } catch (error) {
        this.warnOnce('dispose-restore', 'falha ao restaurar o modelo padrão ao descarregar', error);
      }
      this.restore(state);
    }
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
    let recorded = null;
    try {
      recorded = normalizeSelection(original.current());
    } catch {
      recorded = null;
    }
    const liveDefault = this.resolveLiveDefault(agent);
    const executorAtAttach = selectionForRole(this.config.executor);
    let initialDefault = recorded ?? liveDefault;
    if (recorded && executorAtAttach && liveDefault
      && sameSelection(recorded, executorAtAttach) && !sameSelection(recorded, liveDefault)) {
      initialDefault = liveDefault;
    }
    const state = {
      agent,
      original,
      descriptor,
      wrapper: null,
      target: this.effectiveTarget(agent),
      manual: false,
      writingAuto: false,
      defaultSelection: initialDefault ? { ...initialDefault } : null,
      defaultFromManual: false,
      autoSelection: null,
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
    this.cleanStuckExecutor(state);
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

  /** Lê a seleção de um papel da configuração viva. */
  roleSelection(role) {
    return selectionForRole(this.config?.[role]);
  }

  /** Lê o modelo padrão vivo do DSH, ou das opções do agente, sem gravar nada. */
  resolveLiveDefault(agent) {
    let service;
    try {
      if (typeof this.ctx.get === 'function') service = this.ctx.get('agentDefaultModel');
    } catch (error) {
      this.warnOnce('default-service', 'serviço do modelo padrão indisponível', error);
    }
    if ((service === undefined || service === null) && this.ctx && typeof this.ctx === 'object') {
      try {
        if ('agentDefaultModel' in this.ctx) service = this.ctx.agentDefaultModel;
      } catch {
        service = undefined;
      }
    }
    if (service && typeof service.currentSelection === 'function') {
      try {
        const selected = normalizeSelection(service.currentSelection());
        if (selected) return selected;
      } catch (error) {
        this.warnOnce('default-selection', 'falha ao ler o modelo padrão', error);
      }
    }
    try {
      const options = agent?.options;
      if (options && typeof options === 'object') {
        const selected = normalizeSelection({
          provider: options.provider,
          model: options.model,
          reasoningEffort: options.reasoningEffort,
        });
        if (selected) return selected;
      }
    } catch (error) {
      this.warnOnce('default-options', 'falha ao ler as opções de modelo do agente', error);
    }
    return null;
  }

  /** Devolve o padrão conhecido, atualizando-o do serviço vivo salvo escolha manual. */
  refreshDefault(state) {
    if (state.defaultFromManual && state.defaultSelection) return state.defaultSelection;
    const live = this.resolveLiveDefault(state.agent);
    if (live) {
      state.defaultSelection = { ...live };
      state.defaultFromManual = false;
    }
    return state.defaultSelection;
  }

  /** Grava a seleção automática do plugin e lembra qual papel foi aplicado. */
  selectAuto(state, selection) {
    state.writingAuto = true;
    try {
      state.original.select(selection);
    } finally {
      state.writingAuto = false;
    }
    state.autoSelection = { ...selection };
  }

  /** Registra uma escolha manual: ela vira o padrão conhecido do agente. */
  captureManual(state, selection) {
    const normalized = normalizeSelection(selection);
    if (normalized) {
      state.defaultSelection = { ...normalized };
      state.defaultFromManual = true;
    }
    state.autoSelection = null;
    const target = this.effectiveTarget(state.agent);
    if (target === true) {
      state.manual = true;
      return;
    }
    if (target === false && state.agent?.status === 'idle') {
      state.manual = false;
      return;
    }
    if (target === false && state.agent?.status === 'running') {
      state.manual = true;
      return;
    }
    state.manual = true;
  }

  /** Volta a seleção gravada ao padrão quando ela é automática do plugin. */
  restoreToDefault(state, { stuckClean = false } = {}) {
    if (state.agent.model !== state.wrapper) return false;
    const desired = this.refreshDefault(state);
    if (!desired) return false;
    let existing = null;
    try {
      existing = normalizeSelection(state.original.current());
    } catch {
      return false;
    }
    if (!existing || sameSelection(existing, desired)) return false;
    let shouldRestore = state.autoSelection !== null && sameSelection(existing, state.autoSelection);
    if (!shouldRestore && stuckClean) {
      const executor = this.roleSelection('executor');
      const planner = this.roleSelection('planner');
      shouldRestore = (executor !== null && sameSelection(existing, executor))
        || (planner !== null && sameSelection(existing, planner));
    }
    if (!shouldRestore) return false;
    this.selectAuto(state, desired);
    return true;
  }

  /** Limpa, ao acompanhar um agente ocioso, o executor preso pela versão anterior. */
  cleanStuckExecutor(state) {
    try {
      if (state.agent.status === 'running') return;
      if (readValue(this.config.enabled) === false) return;
      if (state.target !== false) return;
      if (state.agent.model !== state.wrapper) return;
      const planner = this.roleSelection('planner');
      const executor = this.roleSelection('executor');
      if (planner === null || executor === null) return;
      const existing = normalizeSelection(state.original.current());
      if (!existing || !sameSelection(existing, executor)) return;
      const live = this.resolveLiveDefault(state.agent);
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
      this.warnOnce('clean-stuck-executor', 'falha ao limpar o modelo de executar preso', error);
    }
  }

  /** Ao ficar ocioso fora do modo Plano, devolve a conversa ao modelo padrão. */
  onAgentStatus(agent, status) {
    if (status !== 'idle') return;
    const state = this.states.get(agent);
    if (state === undefined) return;
    try {
      if (readValue(this.config.enabled) === false) return;
      const target = this.effectiveTarget(agent);
      if (target === null) return;
      state.target = target;
      if (target === true) return;
      this.restoreToDefault(state, { stuckClean: true });
      state.autoSelection = null;
      state.manual = false;
    } catch (error) {
      this.warnOnce('idle-restore', 'falha ao restaurar o modelo padrão ao terminar', error);
    }
  }

  /** Desligar o modo Plano entre turnos também devolve a conversa ao padrão. */
  restoreAfterPlanOff(state) {
    try {
      if (!this.states.has(state.agent)) return;
      if (state.agent.status !== undefined && state.agent.status !== 'idle') return;
      if (readValue(this.config.enabled) === false) return;
      const target = this.effectiveTarget(state.agent);
      if (target !== false) return;
      state.target = false;
      state.manual = false;
      this.restoreToDefault(state, { stuckClean: true });
      state.autoSelection = null;
    } catch (error) {
      this.warnOnce('plan-off-restore', 'falha ao restaurar o modelo padrão ao desligar o modo Plano', error);
    }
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
        this.selectAuto(state, selection);
      } else if (state.autoSelection === null || !sameSelection(state.autoSelection, selection)) {
        state.autoSelection = { ...selection };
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
    this.captureManual(state, selection);
    return result;
  }

  /** Marca escolhas manuais e o desligamento do modo Plano entre turnos. */
  onSessionEvent(session, event) {
    const state = this.bySession.get(session);
    if (state === undefined) return;
    if (event?.type === 'model/selection') {
      if (state.writingAuto) return;
      this.captureManual(state, event.data);
      return;
    }
    if (event?.type === 'plan/mode' && event.data?.active === false) {
      queueMicrotask(() => this.restoreAfterPlanOff(state));
    }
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
