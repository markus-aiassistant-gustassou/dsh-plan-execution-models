# lib

<!-- agents-index:begin -->
## Index

### `policy.js`

| Function | Lines | Parameters | Description |
| --- | --- | --- | --- |
| `readValue` | 15-20 | `value` | Resolve um campo volátil ou devolve o valor simples. |
| `effectivePlanTarget` | 29-34 | `view` | Converte o estado devolvido por `ctx.planMode.get()` no alvo efetivo. |
| `text` | 37-39 | `value` | Normaliza um texto opcional, aparando espaços. |
| `selectionForRole` | 46-57 | `role` | Monta a seleção de modelo de um papel da configuração. |
| `sameSelection` | 65-72 | `left, right` | Compara duas seleções completas, incluindo a ausência de esforço. |
| `decideRoute` | 84-87 | `{ enabled, target, manual, planner, executor }` | Decide a seleção que deve valer agora. |
| `isSubagentSession` | 94-99 | `session` | Sessões de subagente não entram no par de modelos escolhido pelo usuário. |

### `router.js`

| Function | Lines | Parameters | Description |
| --- | --- | --- | --- |
| `ModelRouter.constructor` | 46-54 | `{ ctx, config, logger }` | Cria o roteador vazio, sem ouvir eventos nem envolver agentes ainda. |
| `ModelRouter.start` | 57-64 | none | Registra os ouvintes e envolve os agentes que já existem. |
| `ModelRouter.dispose` | 67-85 | none | Remove os ouvintes, restaura o padrão de quem tinha seleção automática e devolve cada agente ao objeto original. |
| `ModelRouter.listen` | 88-102 | `event, handler` | Registra um ouvinte e guarda o descarte, sem deixar o erro escapar do evento. |
| `ModelRouter.attach` | 108-171 | `agent` | Envolve o modelo de um agente principal, uma única vez, e limpa executor preso de sessão ociosa. |
| `ModelRouter.detach` | 174-180 | `agent` | Solta o estado de um agente descartado pelo DSH. |
| `ModelRouter.restore` | 183-191 | `state` | Devolve a propriedade original somente se ainda formos o envolvimento ativo. |
| `ModelRouter.effectiveTarget` | 194-214 | `agent` | Lê o alvo efetivo do modo Plano; sem o serviço, não decide nada. |
| `ModelRouter.routeSelection` | 217-227 | `state, target` | Lê a configuração viva e escolhe o modelo do papel ativo. |
| `ModelRouter.roleSelection` | 230-232 | `role` | Lê a seleção de um papel da configuração viva. |
| `ModelRouter.resolveLiveDefault` | 235-271 | `agent` | Lê o modelo padrão vivo do DSH, ou das opções do agente, sem gravar nada. |
| `ModelRouter.refreshDefault` | 274-282 | `state` | Devolve o padrão conhecido, atualizando-o do serviço vivo salvo escolha manual. |
| `ModelRouter.selectAuto` | 285-293 | `state, selection` | Grava a seleção automática do plugin e lembra qual papel foi aplicado. |
| `ModelRouter.captureManual` | 296-317 | `state, selection` | Registra uma escolha manual: ela vira o padrão conhecido do agente. |
| `ModelRouter.restoreToDefault` | 320-341 | `state, { stuckClean }` | Volta a seleção gravada ao padrão quando ela é automática do plugin. |
| `ModelRouter.cleanStuckExecutor` | 344-369 | `state` | Limpa, ao acompanhar um agente ocioso, o executor preso pela versão anterior. |
| `ModelRouter.onAgentStatus` | 372-388 | `agent, status` | Ao ficar ocioso fora do modo Plano, devolve a conversa ao modelo padrão. |
| `ModelRouter.restoreAfterPlanOff` | 391-405 | `state` | Desligar o modo Plano entre turnos também devolve a conversa ao padrão. |
| `ModelRouter.current` | 408-437 | `state` | Leitura do modelo que aplica o par configurado antes do passo capturá-lo. |
| `ModelRouter.current.base` | 411-411 | none | Lê o modelo original sem aplicar o par configurado. |
| `ModelRouter.select` | 440-444 | `state, selection` | Escolha feita por fora do plugin, como o seletor de modelo do DSH. |
| `ModelRouter.onSessionEvent` | 447-458 | `session, event` | Marca escolhas manuais e o desligamento do modo Plano entre turnos. |
| `ModelRouter.warnOnce` | 461-471 | `key, message, error` | Registra um aviso uma vez por tipo para não poluir o log a cada passo. |
<!-- agents-index:end -->
