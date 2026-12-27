/**
 * Um modelo para planejar e outro para executar no DeepSeek Harness.
 *
 * O plugin do host observa o modo Plano em cada preparação de passo e troca a
 * seleção de modelo do agente principal antes de o pedido ser montado. A
 * configuração e o formulário ficam no cliente (`dist/client.js`).
 *
 * @module dsh-plan-execution-models
 */
import { Config } from './config.js';
import type { RouterConfig, RouterContext, RouterLogger } from './lib/types.js';
export { Config };
/** Nome estável do plugin no cordis. */
export declare const name = "plan-execution-models";
/** Serviços necessários para acompanhar agentes e ler o modo Plano do preset. */
export declare const inject: string[];
/** Contexto Cordis mínimo para ligar o plugin. */
interface PluginContext extends RouterContext {
    logger?: ((name: string) => RouterLogger) & RouterLogger;
    effect?: (callback: () => (() => void) | void, label?: string) => unknown;
}
/**
 * Liga o roteamento de modelo ao ciclo de vida do plugin.
 * @param ctx contexto Cordis do plugin
 * @param config configuração da linha, com campos voláteis
 */
export declare function apply(ctx: PluginContext, config: RouterConfig): void;
