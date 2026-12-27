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
| `ModelRouter.constructor` | 32-40 | `{ ctx, config, logger }` | Cria o roteador vazio, sem ouvir eventos nem envolver agentes ainda. |
| `ModelRouter.start` | 43-49 | none | Registra os ouvintes e envolve os agentes que já existem. |
| `ModelRouter.dispose` | 52-63 | none | Remove os ouvintes e devolve cada agente ao objeto de modelo original. |
| `ModelRouter.listen` | 66-80 | `event, handler` | Registra um ouvinte e guarda o descarte, sem deixar o erro escapar do evento. |
| `ModelRouter.attach` | 86-132 | `agent` | Envolve o modelo de um agente principal, uma única vez. |
| `ModelRouter.detach` | 135-141 | `agent` | Solta o estado de um agente descartado pelo DSH. |
| `ModelRouter.restore` | 144-152 | `state` | Devolve a propriedade original somente se ainda formos o envolvimento ativo. |
| `ModelRouter.effectiveTarget` | 155-175 | `agent` | Lê o alvo efetivo do modo Plano; sem o serviço, não decide nada. |
| `ModelRouter.routeSelection` | 178-188 | `state, target` | Lê a configuração viva e escolhe o modelo do papel ativo. |
| `ModelRouter.current` | 191-223 | `state` | Leitura do modelo que aplica o par configurado antes do passo capturá-lo. |
| `ModelRouter.current.base` | 194-194 | none | Lê o modelo original sem aplicar o par configurado. |
| `ModelRouter.select` | 226-230 | `state, selection` | Escolha feita por fora do plugin, como o seletor de modelo do DSH. |
| `ModelRouter.onSessionEvent` | 233-238 | `session, event` | Marca escolhas feitas diretamente no modelo original como manuais. |
| `ModelRouter.warnOnce` | 241-251 | `key, message, error` | Registra um aviso uma vez por tipo para não poluir o log a cada passo. |
<!-- agents-index:end -->
