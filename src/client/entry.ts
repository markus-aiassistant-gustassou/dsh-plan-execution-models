/**
 * Entrada do cliente do plugin de modelos de planejar e executar.
 *
 * Registra os dicionários e o formulário no slot do bundle. O empacotador
 * envolve este módulo na registration `__ModuleLoader__` do DSH.
 *
 * @module dsh-plan-execution-models/client/entry
 */

import type { ClientContext } from './context.js';
import { ConfigForm } from './config-form.js';
import {
  configFromValue,
  configOps,
  effortOptions,
  findModel,
  modelOptions,
  parseModelValue,
} from './catalog.js';
import { dictionaries } from './locales.js';
import { FIELDS, SECTIONS, TABS } from './metadata.js';
import { filterOptions } from './searchable-select.js';

const NS = 'planExecutionModels';
const PACKAGE_NAME = 'dsh-plan-execution-models';

/** Serviços do cliente necessários para registrar a página. */
export const inject = ['slots', 'locale', 'remote', 'remote.models'];

/** Registra os dicionários e o formulário do bundle. */
export function apply(ctx: ClientContext): void {
  ctx.effect?.(() => ctx.locale.register(NS, dictionaries), 'plan-execution-models: dicionários');
  /** Pede o catálogo atual de modelos ao serviço remoto do cliente. */
  const loadCatalog = (): Promise<unknown> | undefined => ctx.remote?.models?.catalog();
  const slots = ctx.slots as {
    inject?: (name: string, callback: () => void) => unknown;
    register?: (options: unknown, component: unknown) => unknown;
  } | undefined;
  slots?.inject?.('plugins.bundle.config', () => {
    slots.register?.({
      name: 'plugins.bundle.config', key: PACKAGE_NAME, locale: NS,
      inject: () => ({ ctx, loadCatalog }),
    }, ConfigForm);
  });
}

/** Dicionários dos quatro idiomas, para conferência de paridade. */
export { dictionaries };

/** Helpers e metadados lidos por testes, auditoria e paridade de esquema. */
export const helpers = {
  FIELDS,
  TABS,
  SECTIONS,
  dictionaries,
  configOps,
  configFromValue,
  modelOptions,
  findModel,
  effortOptions,
  parseModelValue,
  filterOptions,
};
