# dsh-plan-execution-models

Plugin de perfil do DeepSeek Harness que usa um modelo para planejar e outro para executar.

Enquanto o modo Plano está ativo, ou aprovado para o próximo passo, os pedidos usam o modelo escolhido para planejar. Fora do modo Plano, usam o modelo escolhido para executar, inclusive no primeiro passo depois de aprovar um plano. A escolha é gravada na sessão antes de o pedido ser montado, então o seletor do compositor acompanha a troca.

## Instalação

A página **Plugins** do DSH instala o bundle pela pasta local ou pelo pacote. A configuração fica na página do bundle, com dois seletores de modelo do catálogo atual.

## Configuração

Campos voláteis declarados em `config.js` e gravados pelo editor de configuração do DSH:

- `enabled`: liga ou desliga a troca automática.
- `planner.provider`, `planner.model`, `planner.reasoningEffort`: modelo do modo Plano.
- `executor.provider`, `executor.model`, `executor.reasoningEffort`: modelo fora do modo Plano.

## Funcionamento

O plugin do host acompanha os agentes principais, ignora subagentes e envolve o objeto de modelo de cada agente. Na leitura do modelo para preparar um passo, consulta o estado do modo Plano com `ctx.planMode.get(agent)`, em que a seleção pendente vale mais que o estado gravado. Se o par estiver completo e não houver escolha manual, grava a seleção do papel correspondente com `agent.model.select()`.

Escolhas manuais pelo seletor do DSH são respeitadas até a próxima mudança do modo Plano. Desligar o plugin ou descarregá-lo devolve o objeto de modelo original aos agentes vivos.

## Testes

```sh
node --test test/*.test.mjs
```

Os testes não precisam do DSH em execução: usam agentes, sessões, serviço de modo Plano e configuração falsos. A verificação visual e os fluxos ao vivo são feitos no DSH Web, inclusive pelo WebView do app Android.
