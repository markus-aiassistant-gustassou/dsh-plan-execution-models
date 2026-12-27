# lib

<!-- agents-index:begin -->
## Index

### `default-selection.ts`

| Function | Lines | Parameters | Description |
| --- | --- | --- | --- |
| `normalizeSelection` | 22-24 | `selection: unknown` | Normaliza uma seleção completa de modelo, ou devolve null. |
| `roleSelection` | 27-29 | `config: RouterConfig, role: 'planner' \| 'executor'` | Lê a seleção de um papel da configuração viva. |
| `resolveLiveDefault` | 32-71 | `ctx: RouterContext, agent: AgentLike, warn: WarnOnce` | Lê o modelo padrão vivo do DSH, ou das opções do agente, sem gravar nada. |
| `refreshDefault` | 74-82 | `ctx: RouterContext, state: AgentModelState, warn: WarnOnce` | Devolve o padrão conhecido, atualizando-o do serviço vivo salvo escolha manual. |
| `selectAuto` | 85-93 | `state: AgentModelState, selection: ModelSelection` | Grava a seleção automática do plugin e lembra qual papel foi aplicado. |
| `captureManual` | 96-116 | `state: AgentModelState, selection: unknown, target: boolean \| null` | Registra uma escolha manual: ela vira o padrão conhecido do agente. |
| `restoreToDefault` | 119-146 | `ctx: RouterContext, config: RouterConfig, state: AgentModelState, warn: WarnOnce, { stuckClean = false }: { stuckClean?: boolean } = {}` | Volta a seleção gravada ao padrão quando ela é automática do plugin. |
| `cleanStuckExecutor` | 149-179 | `ctx: RouterContext, config: RouterConfig, state: AgentModelState, warn: WarnOnce` | Limpa, ao acompanhar um agente ocioso, o executor preso pela versão anterior. |

### `policy.ts`

| Function | Lines | Parameters | Description |
| --- | --- | --- | --- |
| `readValue` | 13-21 | `value: unknown` | Resolve um campo volátil ou devolve o valor simples. |
| `effectivePlanTarget` | 28-34 | `view: unknown` | Converte o estado devolvido por `planMode.get()` no alvo efetivo. |
| `text` | 37-39 | `value: unknown` | Normaliza um texto opcional, aparando espaços. |
| `selectionForRole` | 42-54 | `role: unknown` | Monta a seleção de modelo de um papel da configuração. |
| `sameSelection` | 57-66 | `left: unknown, right: unknown` | Compara duas seleções completas, incluindo a ausência de esforço. |
| `decideRoute` | 78-81 | `{ enabled, target, manual, planner, executor }: DecideRouteInput` | Decide a seleção que deve valer agora. |
| `isSubagentSession` | 84-89 | `session: SessionLike \| undefined` | Sessões de subagente não entram no par de modelos escolhido pelo usuário. |

### `router.ts`

| Function | Lines | Parameters | Description |
| --- | --- | --- | --- |
| `ModelRouter.constructor` | 56-60 | `{ ctx, config, logger }: ModelRouterOptions` | Cria o roteador vazio, sem ouvir eventos nem envolver agentes ainda. |
| `ModelRouter.start` | 63-70 | none | Registra os ouvintes e envolve os agentes que já existem. |
| `ModelRouter.dispose` | 73-91 | none | Remove os ouvintes e devolve cada agente ao objeto de modelo original. |
| `ModelRouter.listen` | 94-108 | `event: string, handler: (...args: never[]) => void` | Registra um ouvinte e guarda o descarte, sem deixar o erro escapar do evento. |
| `ModelRouter.attach` | 111-177 | `agent: AgentLike` | Envolve o modelo de um agente principal, uma única vez. |
| `ModelRouter.detach` | 180-186 | `agent: AgentLike` | Solta o estado de um agente descartado pelo DSH. |
| `ModelRouter.restore` | 189-197 | `state: AgentModelState` | Devolve a propriedade original somente se ainda formos o envolvimento ativo. |
| `ModelRouter.effectiveTarget` | 200-222 | `agent: AgentLike` | Lê o alvo efetivo do modo Plano; sem o serviço, não decide nada. |
| `ModelRouter.routeSelection` | 225-234 | `state: AgentModelState, target: boolean` | Lê a configuração viva e escolhe o modelo do papel ativo. |
| `ModelRouter.restoreToDefaultNow` | 237-239 | `state: AgentModelState, stuckClean = false` | Volta a seleção automática ao padrão conhecido. |
| `ModelRouter.current` | 242-271 | `state: AgentModelState` | Leitura do modelo que aplica o par configurado antes do passo capturá-lo. |
| `ModelRouter.current.base` | 245-245 | none | Lê o modelo original sem aplicar o par configurado. |
| `ModelRouter.select` | 274-278 | `state: AgentModelState, selection: ModelSelection` | Escolha feita por fora do plugin, como o seletor de modelo do DSH. |
| `ModelRouter.onAgentStatus` | 281-297 | `agent: AgentLike, status: string` | Ao ficar ocioso fora do modo Plano, devolve a conversa ao modelo padrão. |
| `ModelRouter.restoreAfterPlanOff` | 300-314 | `state: AgentModelState` | Desligar o modo Plano entre turnos também devolve a conversa ao padrão. |
| `ModelRouter.onSessionEvent` | 317-331 | `session: SessionLike, event: { type?: string; data?: unknown }` | Marca escolhas manuais e o desligamento do modo Plano entre turnos. |
| `ModelRouter.warnOnce` | 334-344 | `key: string, message: string, error?: unknown` | Registra um aviso uma vez por tipo para não poluir o log a cada passo. |
<!-- agents-index:end -->
