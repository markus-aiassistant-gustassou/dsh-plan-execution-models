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
import { captureManual, cleanStuckExecutor, normalizeSelection, resolveLiveDefault, restoreToDefault, roleSelection, selectAuto, } from './default-selection.js';
import { decideRoute, effectivePlanTarget, isSubagentSession, readValue, sameSelection, selectionForRole } from './policy.js';
/** Roteador de modelo por agente. */
export class ModelRouter {
    ctx;
    config;
    logger;
    states = new Map();
    bySession = new WeakMap();
    disposers = [];
    warned = new Set();
    /** Cria o roteador vazio, sem ouvir eventos nem envolver agentes ainda. */
    constructor({ ctx, config, logger }) {
        this.ctx = ctx;
        this.config = config ?? {};
        this.logger = logger ?? console;
    }
    /** Registra os ouvintes e envolve os agentes que já existem. */
    start() {
        this.listen('agent/created', ({ agent }) => this.attach(agent));
        this.listen('agent/disposed', ({ agent }) => this.detach(agent));
        this.listen('agent/status', ({ agent, status }) => this.onAgentStatus(agent, status));
        this.listen('session/event', (session, event) => this.onSessionEvent(session, event));
        const agents = typeof this.ctx.agents?.list === 'function' ? this.ctx.agents.list() : [];
        for (const item of agents)
            this.attach(item);
    }
    /** Remove os ouvintes e devolve cada agente ao objeto de modelo original. */
    dispose() {
        for (const dispose of this.disposers.splice(0)) {
            try {
                dispose();
            }
            catch (error) {
                this.warnOnce('dispose-listener', 'falha ao remover ouvinte', error);
            }
        }
        for (const state of this.states.values()) {
            try {
                if (state.autoSelection !== null)
                    this.restoreToDefaultNow(state);
            }
            catch (error) {
                this.warnOnce('dispose-restore', 'falha ao restaurar o modelo padrão ao descarregar', error);
            }
            this.restore(state);
        }
        this.states.clear();
        this.bySession = new WeakMap();
    }
    /** Registra um ouvinte e guarda o descarte, sem deixar o erro escapar do evento. */
    listen(event, handler) {
        if (typeof this.ctx.on !== 'function')
            return;
        try {
            const dispose = this.ctx.on(event, ((...args) => {
                try {
                    handler(...args);
                }
                catch (error) {
                    this.warnOnce(`listener:${event}`, `falha no ouvinte de ${event}`, error);
                }
            }));
            if (typeof dispose === 'function')
                this.disposers.push(dispose);
        }
        catch (error) {
            this.warnOnce(`listen:${event}`, `falha ao registrar ouvinte de ${event}`, error);
        }
    }
    /** Envolve o modelo de um agente principal, uma única vez. */
    attach(agent) {
        if (agent === null || typeof agent !== 'object' || this.states.has(agent))
            return;
        if (isSubagentSession(agent.session))
            return;
        const original = agent.model;
        if (original === null || original === undefined || typeof original !== 'object'
            || typeof original.current !== 'function' || typeof original.select !== 'function') {
            this.warnOnce('no-model', 'agente sem objeto de modelo compatível; o plugin não vai alterá-lo');
            return;
        }
        let descriptor;
        try {
            descriptor = Object.getOwnPropertyDescriptor(agent, 'model');
        }
        catch (error) {
            this.warnOnce('descriptor', 'não foi possível ler a propriedade model do agente', error);
            return;
        }
        let recorded = null;
        try {
            recorded = normalizeSelection(original.current());
        }
        catch {
            recorded = null;
        }
        const liveDefault = resolveLiveDefault(this.ctx, agent, (k, m, e) => this.warnOnce(k, m, e));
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
            executionApproved: false,
            approvedPlanPending: false,
            exitPlanCalls: new Set(),
        };
        const wrapper = {
            current: () => this.current(state),
            select: (selection) => this.select(state, selection),
        };
        state.wrapper = wrapper;
        try {
            Object.defineProperty(agent, 'model', {
                value: wrapper,
                configurable: true,
                writable: true,
                enumerable: descriptor?.enumerable ?? true,
            });
            if (agent.model !== wrapper) {
                this.warnOnce('replace-pin', 'a propriedade model do agente não aceitou o envolvimento');
                return;
            }
        }
        catch (error) {
            this.warnOnce('replace', 'não foi possível envolver o modelo do agente', error);
            return;
        }
        this.states.set(agent, state);
        if (agent.session && typeof agent.session === 'object') {
            this.bySession.set(agent.session, state);
        }
        cleanStuckExecutor(this.ctx, this.config, state, (k, m, e) => this.warnOnce(k, m, e));
    }
    /** Solta o estado de um agente descartado pelo DSH. */
    detach(agent) {
        const state = this.states.get(agent);
        if (state === undefined)
            return;
        this.states.delete(agent);
        if (agent.session && typeof agent.session === 'object')
            this.bySession.delete(agent.session);
        this.restore(state);
    }
    /** Devolve a propriedade original somente se ainda formos o envolvimento ativo. */
    restore(state) {
        if (state.agent.model !== state.wrapper)
            return;
        try {
            if (state.descriptor === undefined)
                delete state.agent.model;
            else
                Object.defineProperty(state.agent, 'model', state.descriptor);
        }
        catch (error) {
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
        }
        catch (error) {
            this.warnOnce('plan-service', 'serviço do modo Plano indisponível', error);
            return null;
        }
        if (planMode === null || planMode === undefined || typeof planMode !== 'object')
            return null;
        const get = planMode.get;
        if (typeof get !== 'function')
            return null;
        try {
            return effectivePlanTarget(get.call(planMode, agent));
        }
        catch (error) {
            this.warnOnce('plan-state', 'falha ao ler o estado do modo Plano', error);
            return null;
        }
    }
    /** Lê a configuração viva e escolhe o modelo do papel ativo. */
    routeSelection(state, target) {
        const enabled = readValue(this.config.enabled) !== false;
        return decideRoute({
            enabled,
            target,
            manual: state.manual,
            executionApproved: state.executionApproved,
            planner: this.config.planner,
            executor: this.config.executor,
        });
    }
    /** Volta a seleção automática ao padrão conhecido. */
    restoreToDefaultNow(state, stuckClean = false) {
        return restoreToDefault(this.ctx, this.config, state, (k, m, e) => this.warnOnce(k, m, e), { stuckClean });
    }
    /** Leitura do modelo que aplica o par configurado antes do passo capturá-lo. */
    current(state) {
        try {
            /** Lê o modelo original sem aplicar o par configurado. */
            const base = () => state.original.current();
            if (readValue(this.config.enabled) === false)
                return base();
            const target = this.effectiveTarget(state.agent);
            if (target === null)
                return base();
            if (target !== state.target) {
                state.target = target;
                state.manual = false;
                if (target === true) {
                    state.executionApproved = false;
                    state.approvedPlanPending = false;
                }
            }
            if (target === true) {
                state.executionApproved = false;
            }
            else if (state.approvedPlanPending) {
                state.executionApproved = true;
                state.approvedPlanPending = false;
            }
            if (state.manual)
                return base();
            const selection = this.routeSelection(state, target);
            if (selection === null)
                return base();
            const existing = base();
            if (!sameSelection(existing, selection)) {
                selectAuto(state, selection);
            }
            else if (state.autoSelection === null || !sameSelection(state.autoSelection, selection)) {
                state.autoSelection = { ...selection };
            }
            return base() ?? selection;
        }
        catch (error) {
            this.warnOnce('route', 'falha ao aplicar o modelo do modo Plano; mantendo o modelo atual', error);
            try {
                return state.original.current();
            }
            catch {
                return undefined;
            }
        }
    }
    /** Escolha feita por fora do plugin, como o seletor de modelo do DSH. */
    select(state, selection) {
        const result = state.original.select(selection);
        captureManual(state, selection, this.effectiveTarget(state.agent));
        return result;
    }
    /** Ao ficar ocioso fora do modo Plano, devolve a conversa ao modelo padrão. */
    onAgentStatus(agent, status) {
        if (status !== 'idle')
            return;
        const state = this.states.get(agent);
        if (state === undefined)
            return;
        try {
            if (readValue(this.config.enabled) === false)
                return;
            const target = this.effectiveTarget(agent);
            if (target === null)
                return;
            state.target = target;
            state.executionApproved = false;
            state.approvedPlanPending = false;
            state.exitPlanCalls.clear();
            if (target === true)
                return;
            this.restoreToDefaultNow(state, true);
            state.autoSelection = null;
            state.manual = false;
        }
        catch (error) {
            this.warnOnce('idle-restore', 'falha ao restaurar o modelo padrão ao terminar', error);
        }
    }
    /** Desligar o modo Plano entre turnos também devolve a conversa ao padrão. */
    restoreAfterPlanOff(state) {
        try {
            if (!this.states.has(state.agent))
                return;
            if (state.agent.status !== undefined && state.agent.status !== 'idle')
                return;
            if (readValue(this.config.enabled) === false)
                return;
            const target = this.effectiveTarget(state.agent);
            if (target !== false)
                return;
            state.target = false;
            state.manual = false;
            state.executionApproved = false;
            state.approvedPlanPending = false;
            state.exitPlanCalls.clear();
            this.restoreToDefaultNow(state, true);
            state.autoSelection = null;
        }
        catch (error) {
            this.warnOnce('plan-off-restore', 'falha ao restaurar o modelo padrão ao desligar o modo Plano', error);
        }
    }
    /** Marca escolhas manuais, a aprovação do plano e o desligamento entre turnos. */
    onSessionEvent(session, event) {
        const state = session && typeof session === 'object' ? this.bySession.get(session) : undefined;
        if (state === undefined)
            return;
        if (event?.type === 'model/selection') {
            if (state.writingAuto)
                return;
            captureManual(state, event.data, this.effectiveTarget(state.agent));
            return;
        }
        if (event?.type === 'tool/call') {
            const data = event.data;
            if (data?.name === 'exit_plan_mode' && typeof data.callId === 'string' && data.callId !== '') {
                state.exitPlanCalls.add(data.callId);
            }
            return;
        }
        if (event?.type === 'tool/result') {
            const data = event.data;
            const message = data?.message;
            const callId = typeof message?.toolCallId === 'string'
                ? message.toolCallId
                : typeof message?.source?.callId === 'string'
                    ? message.source.callId
                    : typeof message?.callId === 'string'
                        ? message.callId
                        : null;
            if (callId === null || !state.exitPlanCalls.has(callId))
                return;
            state.exitPlanCalls.delete(callId);
            if (data?.isError === true || message?.isError === true)
                return;
            const target = this.effectiveTarget(state.agent);
            if (target === false) {
                state.executionApproved = true;
                state.approvedPlanPending = false;
            }
            else if (target === true) {
                const content = message?.content;
                const text = Array.isArray(content)
                    ? content.map((item) => (item && typeof item === 'object' && 'text' in item ? String(item.text ?? '') : '')).join(' ')
                    : '';
                if (text.includes('Plan approved'))
                    state.approvedPlanPending = true;
            }
            return;
        }
        if (event?.type === 'plan/mode') {
            const data = event.data;
            if (data?.active === false) {
                queueMicrotask(() => this.restoreAfterPlanOff(state));
            }
        }
    }
    /** Registra um aviso uma vez por tipo para não poluir o log a cada passo. */
    warnOnce(key, message, error) {
        if (this.warned.has(key))
            return;
        this.warned.add(key);
        const warn = this.logger?.warn;
        if (typeof warn !== 'function')
            return;
        try {
            warn.call(this.logger, `plan-execution-models: ${message}`, error);
        }
        catch {
            /* o log não pode derrubar a conversa */
        }
    }
}
export { roleSelection };
