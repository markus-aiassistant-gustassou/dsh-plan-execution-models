# dsh-plan-execution-models

<!-- agents-index:begin -->
## Index

### `client.js`

| Function | Lines | Parameters | Description |
| --- | --- | --- | --- |
| `emptyConfig` | 84-86 | none | Configuração vazia usada no rascunho inicial e ao restaurar padrões. |
| `configFromValue` | 89-99 | `value` | Copia uma configuração possivelmente parcial para o formato do rascunho. |
| `configFromValue.role` | 93-97 | `name` | Normaliza os três campos de um papel. |
| `configOps` | 102-112 | `saved, draft` | Lista de operações que grava as diferenças entre o valor salvo e o rascunho. |
| `modelValue` | 115-117 | `provider, model` | Endereço opaco de um modelo no seletor. |
| `parseModelValue` | 120-128 | `value` | Lê o endereço opaco e recusa valores quebrados. |
| `modelOptions` | 131-139 | `groups` | Achata o catálogo em opções agrupadas por provedor. |
| `findModel` | 142-148 | `groups, provider, model` | Acha um modelo no catálogo, com provedor e id exatos. |
| `effortOptions` | 151-157 | `model, autoLabel` | Opções do seletor de esforço, com a opção vazia como padrão do modelo. |
| `filterOptions` | 160-165 | `options, query` | Filtra opções ignorando acentos e caixa. |
| `createSearchableSelect` | 168-204 | `{ Button: Trigger, Menu: NativeMenu }` | Seletor único pesquisável baseado no componente nativo Menu. |
| `createSearchableSelect.SearchableSelect` | 170-202 | `{ label, value, options, onChange, placeholder, searchLabel, emptyMessage, disabled }` | Campo que abre uma lista pesquisável e devolve o valor escolhido. |
| `createSearchableSelect.SearchableSelect.close` | 178-178 | none | Fecha o menu e limpa a busca. |
| `readSnapshot` | 209-218 | `form` | Lê o snapshot do formulário sem deixar um erro de serviço quebrar a página. |
| `ConfigForm` | 221-360 | `{ ctx, loadCatalog }` | Formulário do par de modelos. |
| `ConfigForm.updateRole` | 271-274 | `role, patch` | Atualiza um papel e marca o rascunho como alterado. |
| `ConfigForm.renderRole` | 276-308 | `role, titleKey, hintKey` | Desenha um dos dois papéis com modelo, limpeza e esforço. |
| `ConfigForm.save` | 317-325 | none | Grava as diferenças do rascunho pelo formulário. |
| `ConfigForm.reset` | 327-335 | none | Desfaz as escolhas voltando aos valores padrão do formulário. |
| `apply` | 378-385 | `ctx` | Registra os dicionários e o formulário do bundle. |
| `apply.loadCatalog` | 381-381 | none | Pede o catálogo atual de modelos ao serviço remoto do cliente. |

### `index.js`

| Function | Lines | Parameters | Description |
| --- | --- | --- | --- |
| `apply` | 27-37 | `ctx, config` | Liga o roteamento de modelo ao ciclo de vida do plugin. |
<!-- agents-index:end -->
