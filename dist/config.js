/**
 * Configuração editável do plugin pelo editor de configuração do DSH.
 *
 * Todos os campos são voláteis para a página de Plugins poder gravá-los e
 * para o host poder relê-los a cada passo sem remontar o plugin.
 *
 * @module dsh-plan-execution-models/config
 */
import z from '@deepseek-ai/schemastery';
/** Nome da linha no perfil, do serviço de configuração e da página. */
export const PLUGIN_ID = 'plan-execution-models';
/** Nome do pacote e chave do slot da página de configuração. */
export const PACKAGE_NAME = 'dsh-plan-execution-models';
/** Modelo vazio, usado como padrão dos dois papéis. */
const EMPTY_ROLE = {
    provider: '',
    model: '',
    reasoningEffort: '',
};
/** Esquema da configuração do plugin. */
export const Config = z.object({
    enabled: z
        .boolean()
        .default(true)
        .description('Troca o modelo conforme o modo Plano. Desligado, o plugin não altera nenhum pedido.')
        .volatile(),
    planner: z
        .object({
        provider: z
            .string()
            .default(EMPTY_ROLE.provider)
            .description('Provedor do modelo usado enquanto o modo Plano está ativo.')
            .volatile(),
        model: z
            .string()
            .default(EMPTY_ROLE.model)
            .description('Modelo usado enquanto o modo Plano está ativo.')
            .volatile(),
        reasoningEffort: z
            .string()
            .default(EMPTY_ROLE.reasoningEffort)
            .description('Nível de raciocínio opcional do modelo de planejar. Vazio usa o padrão do provedor.')
            .volatile(),
    })
        .description('Modelo usado enquanto o modo Plano está ativo.'),
    executor: z
        .object({
        provider: z
            .string()
            .default(EMPTY_ROLE.provider)
            .description('Provedor do modelo usado só para executar um plano aprovado, a partir do passo seguinte à aprovação. Mensagens normais fora do modo Plano não usam este modelo. Ao terminar a resposta de execução, a conversa volta ao modelo padrão.')
            .volatile(),
        model: z
            .string()
            .default(EMPTY_ROLE.model)
            .description('Modelo usado só para executar um plano aprovado, a partir do passo seguinte à aprovação. Mensagens normais fora do modo Plano não usam este modelo. Ao terminar a resposta de execução, a conversa volta ao modelo padrão.')
            .volatile(),
        reasoningEffort: z
            .string()
            .default(EMPTY_ROLE.reasoningEffort)
            .description('Nível de raciocínio opcional do modelo de executar. Vazio usa o padrão do provedor.')
            .volatile(),
    })
        .description('Modelo usado só para executar um plano aprovado, com retorno ao modelo padrão ao terminar a execução.'),
});
/** Configuração padrão da linha, sem nenhum modelo escolhido. */
export const DEFAULT_CONFIG = {
    enabled: true,
    planner: EMPTY_ROLE,
    executor: EMPTY_ROLE,
};
