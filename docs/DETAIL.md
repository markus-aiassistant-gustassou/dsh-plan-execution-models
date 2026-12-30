# Modelos de planejar e executar

Este plugin escolhe um modelo para o modo Plano e outro só para executar um plano aprovado. Ele aparece na página **Plugins** do DeepSeek Harness, na seção do próprio bundle, com dois seletores de modelo.

## Como usar

1. Abra **Plugins**, entre no bundle **Modelos de planejar e executar** e use a aba **Modelos** para escolher o **Modelo que planeja** e o **Modelo que executa**. Os seletores têm busca de texto, com botão de limpar a busca.
2. Se quiser um nível de raciocínio diferente do padrão do modelo, escolha também o **Nível de raciocínio** de cada papel.
3. Toque em **Salvar**. O formulário usa a configuração do perfil, sem editar arquivos à mão.
4. Na conversa, use `/plan` para planejar. Enquanto o modo Plano estiver ativo, os pedidos usam o modelo que planeja. Ao aprovar o plano, o primeiro passo seguinte já usa o modelo que executa. Quando essa resposta termina, a conversa volta ao modelo padrão. Mensagens normais, mesmo fora do modo Plano, não usam o modelo que executa: continuam com o modelo da conversa.

O interruptor **Usar os modelos de planejar e executar** fica na aba **Opções** e desliga o efeito sem desinstalar o plugin. Com qualquer um dos dois modelos em branco, o plugin não muda nada. Trocar de aba não descarta alterações ainda não salvas.

## Comportamento

- O modelo é decidido no começo de cada preparação de passo. A aprovação do plano, a saída por `/plan off` e a entrada com `/plan` valem antes do pedido seguinte ser montado. Só a aprovação pela ferramenta de saída do modo Plano ativa o modelo que executa; revisão recusada, erro dessa ferramenta e `/plan off` manual não ativam.
- A troca também registra a seleção na sessão, então o seletor do compositor e o histórico mostram o mesmo modelo usado no pedido.
- Terminou a resposta de execução de um plano aprovado, inclusive por erro ou cancelamento, a conversa volta ao modelo padrão do DSH. O plugin só lê esse padrão; nunca o altera.
- Uma escolha manual feita no seletor de modelo do DSH vira o padrão daquela conversa. Durante a execução de um plano aprovado, vale pelo resto da resposta atual e é restaurada ao terminar. No modo Plano, vale até a próxima mudança do modo Plano.
- Subagentes não são alterados. Cada um continua com o modelo que recebeu ou que foi escolhido para ele.
- A configuração vale para conversas principais de todas as sessões; mudanças no formulário são lidas a cada passo, sem reiniciar o DSH.

## Limites

- O executor só é ativado pela aprovação registrada pela ferramenta de saída do modo Plano. Se o plugin for recarregado no meio de uma execução já aprovada, ele não reaplica o executor até o próximo plano aprovado; a resposta segue com o modelo padrão.
- Se o provedor ou o modelo escolhido sair do catálogo, o pedido mostra o erro normal do provedor. O formulário avisa que o modelo salvo não está no catálogo atual.
- O padrão decorado de uma escolha manual vale enquanto o agente vive. Depois de reiniciar o DSH, vale de novo a seleção gravada na sessão e o modelo padrão do DSH.
- O plugin depende do objeto de modelo do agente e do serviço do modo Plano do DSH. Se uma atualização do DSH mudar essa forma, ele para de agir e registra um aviso no log, sem derrubar a conversa.
- O app Android não precisa de mudança: ele mostra a mesma interface Web do DSH.
