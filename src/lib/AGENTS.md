# lib

<!-- agents-index:begin -->
## Index

### `default-selection.ts`

| Function | Lines | Parameters | Description |
| --- | --- | --- | --- |
| `normalizeSelection` | 23-25 | `selection: unknown` | Normaliza uma seleção completa de modelo, ou devolve null. |
| `roleSelection` | 28-30 | `config: RouterConfig, role: 'planner' \| 'executor'` | Lê a seleção de um papel da configuração viva. |
| `resolveLiveDefault` | 33-72 | `ctx: RouterContext, agent: AgentLike, warn: WarnOnce` | Lê o modelo padrão vivo do DSH, ou das opções do agente, sem gravar nada. |
| `refreshDefault` | 75-83 | `ctx: RouterContext, state: AgentModelState, warn: WarnOnce` | Devolve o padrão conhecido, atualizando-o do serviço vivo salvo escolha manual. |
| `selectAuto` | 86-94 | `state: AgentModelState, selection: ModelSelection` | Grava a seleção automática do plugin e lembra qual papel foi aplicado. |
| `captureManual` | 97-117 | `state: AgentModelState, selection: unknown, target: boolean \| null` | Registra uma escolha manual: ela vira o padrão conhecido do agente. |
| `restoreToDefault` | 120-147 | `ctx: RouterContext, config: RouterConfig, state: AgentModelState, warn: WarnOnce, { stuckClean = false }: { stuckClean?: boolean } = {}` | Volta a seleção gravada ao padrão quando ela é automática do plugin. |
| `cleanStuckExecutor` | 150-180 | `ctx: RouterContext, config: RouterConfig, state: AgentModelState, warn: WarnOnce` | Limpa, ao acompanhar um agente ocioso, o executor preso pela versão anterior. |

### `policy.ts`

| Function | Lines | Parameters | Description |
| --- | --- | --- | --- |
| `readValue` | 13-21 | `value: unknown` | Resolve um campo volátil ou devolve o valor simples. |
| `effectivePlanTarget` | 28-34 | `view: unknown` | Converte o estado devolvido por `planMode.get()` no alvo efetivo. |
| `text` | 37-39 | `value: unknown` | Normaliza um texto opcional, aparando espaços. |
| `selectionForRole` | 42-54 | `role: unknown` | Monta a seleção de modelo de um papel da configuração. |
| `sameSelection` | 57-66 | `left: unknown, right: unknown` | Compara duas seleções completas, incluindo a ausência de esforço. |
| `decideRoute` | 80-84 | `{ enabled, target, manual, executionApproved, planner, executor }: DecideRouteInput` | Decide a seleção que deve valer agora; fora do modo Plano, o executor só vale com execução aprovada. |
| `isSubagentSession` | 87-92 | `session: SessionLike \| undefined` | Sessões de subagente não entram no par de modelos escolhido pelo usuário. |

### `router.ts`

| Function | Lines | Parameters | Description |
| --- | --- | --- | --- |
| `ModelRouter.constructor` | 58-62 | `{ ctx, config, logger }: ModelRouterOptions` | Cria o roteador vazio, sem ouvir eventos nem envolver agentes ainda. |
| `ModelRouter.start` | 65-72 | none | Registra os ouvintes e envolve os agentes que já existem. |
| `ModelRouter.dispose` | 75-93 | none | Remove os ouvintes e devolve cada agente ao objeto de modelo original. |
| `ModelRouter.listen` | 96-110 | `event: string, handler: (...args: never[]) => void` | Registra um ouvinte e guarda o descarte, sem deixar o erro escapar do evento. |
| `ModelRouter.attach` | 113-182 | `agent: AgentLike` | Envolve o modelo de um agente principal, uma única vez. |
| `ModelRouter.detach` | 185-191 | `agent: AgentLike` | Solta o estado de um agente descartado pelo DSH. |
| `ModelRouter.restore` | 194-202 | `state: AgentModelState` | Devolve a propriedade original somente se ainda formos o envolvimento ativo. |
| `ModelRouter.effectiveTarget` | 205-227 | `agent: AgentLike` | Lê o alvo efetivo do modo Plano; sem o serviço, não decide nada. |
| `ModelRouter.routeSelection` | 230-240 | `state: AgentModelState, target: boolean` | Lê a configuração viva e escolhe o modelo do papel ativo. |
| `ModelRouter.restoreToDefaultNow` | 243-245 | `state: AgentModelState, stuckClean = false` | Volta a seleção automática ao padrão conhecido. |
| `ModelRouter.current` | 248-287 | `state: AgentModelState` | Leitura do modelo que aplica o par configurado antes do passo capturá-lo. |
| `ModelRouter.current.base` | 251-251 | none | Lê o modelo original sem aplicar o par configurado. |
| `ModelRouter.select` | 290-294 | `state: AgentModelState, selection: ModelSelection` | Escolha feita por fora do plugin, como o seletor de modelo do DSH. |
| `ModelRouter.onAgentStatus` | 297-316 | `agent: AgentLike, status: string` | Ao ficar ocioso fora do modo Plano, devolve a conversa ao modelo padrão. |
| `ModelRouter.restoreAfterPlanOff` | 319-336 | `state: AgentModelState` | Desligar o modo Plano entre turnos também devolve a conversa ao padrão. |
| `ModelRouter.onSessionEvent` | 339-392 | `session: SessionLike, event: { type?: string; data?: unknown }` | Marca escolhas manuais, a aprovação do plano e o desligamento entre turnos. |
| `ModelRouter.warnOnce` | 395-405 | `key: string, message: string, error?: unknown` | Registra um aviso uma vez por tipo para não poluir o log a cada passo. |
<!-- agents-index:end -->
