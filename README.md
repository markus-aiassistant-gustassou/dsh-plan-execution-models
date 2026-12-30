# dsh-plan-execution-models

Plugin de perfil do DeepSeek Harness que usa um modelo para planejar e outro para executar.

Enquanto o modo Plano está ativo, ou aprovado para o próximo passo, os pedidos usam o modelo escolhido para planejar. Fora do modo Plano, o modelo escolhido para executar só entra para executar um plano aprovado: vale a partir do passo seguinte à aprovação e somente enquanto essa resposta trabalha. Mensagens normais fora do modo Plano continuam com o modelo da conversa, sem nenhuma troca. A escolha é gravada na sessão antes de o pedido ser montado, então o seletor do compositor acompanha a troca. Quando a resposta de execução termina, a conversa volta ao modelo padrão escolhido no DSH. O plugin nunca altera esse padrão global.

## Instalação

A página **Plugins** do DSH instala o bundle pela pasta local ou pelo pacote. A configuração fica na página do bundle, em duas abas: **Modelos**, com os seletores pesquisáveis de modelo do catálogo atual, e **Opções**, com o interruptor que liga e desliga a troca automática.

## Configuração

Campos voláteis declarados em `src/config.ts` e gravados pelo editor de configuração do DSH:

- `enabled`: liga ou desliga a troca automática.
- `planner.provider`, `planner.model`, `planner.reasoningEffort`: modelo do modo Plano.
- `executor.provider`, `executor.model`, `executor.reasoningEffort`: modelo usado só para executar um plano aprovado, logo após a aprovação.

## Funcionamento

O plugin do host acompanha os agentes principais, ignora subagentes e envolve o objeto de modelo de cada agente. Na leitura do modelo para preparar um passo, consulta o estado do modo Plano com `ctx.planMode.get(agent)`, em que a seleção pendente vale mais que o estado gravado. No modo Plano, grava o modelo que planeja. Fora dele, só grava o modelo que executa quando a ferramenta `exit_plan_mode` teve um resultado de aprovação para a resposta atual; mensagem normal, revisão recusada, erro dessa ferramenta e saída manual com `/plan off` não ativam o executor. Se o par estiver completo e não houver escolha manual, grava a seleção do papel correspondente com `agent.model.select()`.

Escolhas manuais pelo seletor do DSH viram o modelo padrão daquela conversa. Durante a execução de um plano aprovado, valem pelo resto da resposta em que foram feitas e são o padrão restaurado ao terminar. No modo Plano, valem até a próxima mudança do modo Plano. Desligar o plugin ou descarregá-lo restaura o padrão dos agentes com seleção automática e devolve o objeto de modelo original aos agentes vivos. Uma conversa ociosa que ficou com o modelo de executar gravado por versão anterior é corrigida ao carregar o plugin.

## Testes

O código-fonte é TypeScript em `src/`; a saída compilada fica versionada em `dist/`. Exige Node 24 ou mais novo.

```sh
npm ci
npm test
node scripts/build-client.mjs --entry src/client/entry.ts --out dist/client.js --id dsh-plan-execution-models --check
```

`npm test` compila o host e o cliente, confere os tipos e roda a suíte. Os testes não precisam do DSH em execução: usam agentes, sessões, serviço de modo Plano e configuração falsos. A verificação visual e os fluxos ao vivo são feitos no DSH Web, inclusive pelo WebView do app Android.
