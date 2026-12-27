/**
 * Tipos mínimos do contexto do cliente usados pelo formulário.
 *
 * O formulário lê e grava pelo serviço `configForms` do DSH, no slot
 * `plugins.bundle.config`, seguindo o contrato desse slot.
 *
 * @module dsh-plan-execution-models/client/context
 */

/** Snapshot do formulário de configuração. */
export interface ConfigSnapshot {
  status: string;
  value: unknown;
  revision: unknown;
  writable: boolean;
}

/** Serviço de formulário de uma configuração. */
export interface ConfigFormService {
  getSnapshot(): ConfigSnapshot;
  subscribe(listener: () => void): unknown;
  mutate(ops: unknown, revision: unknown): Promise<unknown>;
}

/** Serviço de formulários de configuração do cliente. */
export interface ConfigFormsService {
  get(id: string): ConfigFormService | undefined;
}

/** Função de tradução vinculada ao namespace do plugin. */
export type Translate = (key: string) => string;

/** Contexto mínimo do cliente usado pela página de configuração. */
export interface ClientContext {
  get(name: string): unknown;
  locale: {
    register(ns: string, dictionaries: Record<string, Record<string, string>>): unknown;
    bind(ns: string): Translate;
  };
  slots?: unknown;
  remote?: { models?: { catalog(): Promise<unknown> } };
  effect?: (callback: () => unknown, label?: string) => unknown;
}
