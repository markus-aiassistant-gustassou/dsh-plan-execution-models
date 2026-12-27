# test

<!-- agents-index:begin -->
## Index

### `client.test.mjs`

| Function | Lines | Parameters | Description |
| --- | --- | --- | --- |
| `local` | 7-9 | `value` | Traz um valor do contexto VM para o contexto do teste antes de comparar. |
| `loadClient` | 12-30 | none | Carrega o cliente no mesmo contrato do __ModuleLoader__ do DSH. |
| `applyFake` | 33-53 | `plugin` | Aplica o plugin num contexto falso que captura dicionários e registro de slot. |

### `package.test.mjs`

| Function | Lines | Parameters | Description |
| --- | --- | --- | --- |
| `read` | 8-10 | `path` | Lê um arquivo relativo à raiz do plugin. |

### `router.test.mjs`

| Function | Lines | Parameters | Description |
| --- | --- | --- | --- |
| `makeAgent` | 6-20 | `{ header = {}, selection = { provider: 'p', model: 'default' } } = {}` | Cria um agente falso com sessão, modelo original e descritor próprio. |
| `makeHarness` | 23-71 | `{ agents = [], planMode = true, config = {} } = {}` | Ambiente falso com evento, agentes, modo Plano e configuração mutável. |
<!-- agents-index:end -->
