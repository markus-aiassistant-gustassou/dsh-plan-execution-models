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
export declare const PLUGIN_ID = "plan-execution-models";
/** Nome do pacote e chave do slot da página de configuração. */
export declare const PACKAGE_NAME = "dsh-plan-execution-models";
/** Modelo vazio, usado como padrão dos dois papéis. */
declare const EMPTY_ROLE: {
    provider: string;
    model: string;
    reasoningEffort: string;
};
/** Esquema da configuração do plugin. */
export declare const Config: z<Schemastery.ObjectS<NoInfer<{
    enabled: z<boolean, boolean, "volatile-defined">;
    planner: z<Schemastery.ObjectS<NoInfer<{
        provider: z<string, string, "volatile-defined">;
        model: z<string, string, "volatile-defined">;
        reasoningEffort: z<string, string, "volatile-defined">;
    }>>, Schemastery.ObjectT<NoInfer<{
        provider: z<string, string, "volatile-defined">;
        model: z<string, string, "volatile-defined">;
        reasoningEffort: z<string, string, "volatile-defined">;
    }>>, "plain">;
    executor: z<Schemastery.ObjectS<NoInfer<{
        provider: z<string, string, "volatile-defined">;
        model: z<string, string, "volatile-defined">;
        reasoningEffort: z<string, string, "volatile-defined">;
    }>>, Schemastery.ObjectT<NoInfer<{
        provider: z<string, string, "volatile-defined">;
        model: z<string, string, "volatile-defined">;
        reasoningEffort: z<string, string, "volatile-defined">;
    }>>, "plain">;
}>>, Schemastery.ObjectT<NoInfer<{
    enabled: z<boolean, boolean, "volatile-defined">;
    planner: z<Schemastery.ObjectS<NoInfer<{
        provider: z<string, string, "volatile-defined">;
        model: z<string, string, "volatile-defined">;
        reasoningEffort: z<string, string, "volatile-defined">;
    }>>, Schemastery.ObjectT<NoInfer<{
        provider: z<string, string, "volatile-defined">;
        model: z<string, string, "volatile-defined">;
        reasoningEffort: z<string, string, "volatile-defined">;
    }>>, "plain">;
    executor: z<Schemastery.ObjectS<NoInfer<{
        provider: z<string, string, "volatile-defined">;
        model: z<string, string, "volatile-defined">;
        reasoningEffort: z<string, string, "volatile-defined">;
    }>>, Schemastery.ObjectT<NoInfer<{
        provider: z<string, string, "volatile-defined">;
        model: z<string, string, "volatile-defined">;
        reasoningEffort: z<string, string, "volatile-defined">;
    }>>, "plain">;
}>>, "plain">;
/** Configuração padrão da linha, sem nenhum modelo escolhido. */
export declare const DEFAULT_CONFIG: {
    enabled: boolean;
    planner: typeof EMPTY_ROLE;
    executor: typeof EMPTY_ROLE;
};
export {};
