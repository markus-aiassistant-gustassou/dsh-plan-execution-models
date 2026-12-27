# client

<!-- agents-index:begin -->
## Index

### `catalog.ts`

| Function | Lines | Parameters | Description |
| --- | --- | --- | --- |
| `emptyConfig` | 52-56 | none | Configuração vazia usada no rascunho inicial e ao restaurar padrões. |
| `emptyConfig.emptyRole` | 54-54 | none | Papel vazio novo a cada chamada, para os dois papéis não dividirem objeto. |
| `savedText` | 59-61 | `value: unknown` | Lê um texto do valor salvo, ou devolve vazio. |
| `configFromValue` | 64-79 | `value: unknown` | Copia uma configuração possivelmente parcial para o formato do rascunho. |
| `configFromValue.role` | 69-77 | `name: string` | Normaliza os três campos de um papel. |
| `configOps` | 89-101 | `saved: unknown, draft: DraftConfig` | Lista de operações que grava as diferenças entre o valor salvo e o rascunho. |
| `resetOps` | 104-110 | none | Operações que voltam todos os campos aos padrões do esquema. |
| `modelValue` | 113-115 | `provider: string, model: string` | Endereço opaco de um modelo no seletor. |
| `parseModelValue` | 118-128 | `value: string` | Lê o endereço opaco e recusa valores quebrados. |
| `modelOptions` | 131-139 | `groups: CatalogGroup[]` | Achata o catálogo em opções agrupadas por provedor. |
| `findModel` | 142-150 | `groups: CatalogGroup[], provider: string, model: string` | Acha um modelo no catálogo, com provedor e id exatos. |
| `effortOptions` | 153-159 | `model: CatalogModel \| undefined, autoLabel: string` | Opções do seletor de esforço, com a opção vazia como padrão do modelo. |

### `config-form.ts`

| Function | Lines | Parameters | Description |
| --- | --- | --- | --- |
| `readSnapshot` | 56-65 | `form: ConfigFormService \| undefined` | Lê o snapshot do formulário sem deixar um erro de serviço quebrar a página. |
| `catalogGroups` | 68-73 | `response: unknown` | Extrai os grupos do catálogo da resposta do serviço remoto. |
| `ConfigForm` | 76-222 | `{ ctx, loadCatalog }: ConfigFormProps` | Formulário do par de modelos, com abas Modelos e Opções. |
| `ConfigForm.updateRole` | 127-130 | `role: 'planner' \| 'executor', patch: Partial<RoleDraft>` | Atualiza um papel e marca o rascunho como alterado. |
| `ConfigForm.renderRole` | 138-155 | `role: 'planner' \| 'executor', titleKey: string, hintKey: string` | Desenha a seção de um papel dentro da aba de modelos. |
| `ConfigForm.save` | 164-172 | none | Grava as diferenças do rascunho pelo formulário. |
| `ConfigForm.reset` | 174-180 | none | Desfaz as escolhas voltando aos valores padrão do formulário. |

### `entry.ts`

| Function | Lines | Parameters | Description |
| --- | --- | --- | --- |
| `apply` | 31-45 | `ctx: ClientContext` | Registra os dicionários e o formulário do bundle. |
| `apply.loadCatalog` | 34-34 | none | Pede o catálogo atual de modelos ao serviço remoto do cliente. |

### `model-fields.ts`

| Function | Lines | Parameters | Description |
| --- | --- | --- | --- |
| `ModelRoleSection` | 55-91 | `props: ModelRoleSectionProps` | Desenha um dos dois papéis com modelo, limpeza e esforço. |

### `searchable-select.ts`

| Function | Lines | Parameters | Description |
| --- | --- | --- | --- |
| `filterOptions` | 26-31 | `options: SelectOption[], query: string` | Filtra opções ignorando acentos e caixa. |
| `createSearchableSelect` | 53-89 | `{ Button: Trigger, Menu: NativeMenu }: SearchableSelectDeps` | Monta o componente de seletor pesquisável com os átomos informados. |
| `createSearchableSelect.SearchableSelect` | 55-87 | `{ label, value, options, onChange, placeholder, searchLabel, clearLabel, emptyMessage, disabled }: SearchableSelectProps` | Campo que abre uma lista pesquisável e devolve o valor escolhido. |
| `createSearchableSelect.SearchableSelect.close` | 63-63 | none | Fecha o menu e limpa a busca. |
<!-- agents-index:end -->
