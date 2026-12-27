/**
 * Valor do rascunho e helpers de catálogo do formulário de configuração.
 *
 * O rascunho espelha os campos voláteis do Config do host. As operações
 * geradas aqui são aplicadas pelo serviço `configForms` do DSH.
 *
 * @module dsh-plan-execution-models/client/catalog
 */

/** Rascunho de um papel: modelo de planejar ou de executar. */
export interface RoleDraft {
  provider: string;
  model: string;
  reasoningEffort: string;
}

/** Rascunho completo da página de configuração. */
export interface DraftConfig {
  enabled: boolean;
  planner: RoleDraft;
  executor: RoleDraft;
}

/** Nível de raciocínio de um modelo do catálogo. */
export interface CatalogEffort {
  id: string;
  name?: string;
}

/** Modelo do catálogo, com esforços opcionais. */
export interface CatalogModel {
  id: string;
  name?: string;
  reasoning?: { efforts?: CatalogEffort[] };
}

/** Grupo de provedor do catálogo de modelos. */
export interface CatalogGroup {
  id: string;
  name?: string;
  models: CatalogModel[];
}

/** Opção de seletor já montada para a interface. */
export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

/** Configuração vazia usada no rascunho inicial e ao restaurar padrões. */
export function emptyConfig(): DraftConfig {
  /** Papel vazio novo a cada chamada, para os dois papéis não dividirem objeto. */
  const emptyRole = (): RoleDraft => ({ provider: '', model: '', reasoningEffort: '' });
  return { enabled: true, planner: emptyRole(), executor: emptyRole() };
}

/** Lê um texto do valor salvo, ou devolve vazio. */
function savedText(value: unknown): string {
  return typeof value === 'string' ? value : '';
}

/** Copia uma configuração possivelmente parcial para o formato do rascunho. */
export function configFromValue(value: unknown): DraftConfig {
  const base = emptyConfig();
  if (value === null || typeof value !== 'object') return base;
  const record = value as Record<string, unknown>;
  /** Normaliza os três campos de um papel. */
  const role = (name: string): RoleDraft => {
    const raw = record[name];
    const roleRecord = raw !== null && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
    return {
      provider: savedText(roleRecord.provider),
      model: savedText(roleRecord.model),
      reasoningEffort: savedText(roleRecord.reasoningEffort),
    };
  };
  return { enabled: record.enabled !== false, planner: role('planner'), executor: role('executor') };
}

/** Operação de gravação aceita pelo serviço de formulários. */
export interface ConfigOp {
  op: string;
  path: string[];
  value?: unknown;
}

/** Lista de operações que grava as diferenças entre o valor salvo e o rascunho. */
export function configOps(saved: unknown, draft: DraftConfig): ConfigOp[] {
  const current = configFromValue(saved);
  const ops: ConfigOp[] = [];
  if (current.enabled !== draft.enabled) ops.push({ op: 'set', path: ['enabled'], value: draft.enabled });
  for (const role of ['planner', 'executor'] as const) {
    for (const field of ['provider', 'model', 'reasoningEffort'] as const) {
      if (current[role][field] !== draft[role][field]) {
        ops.push({ op: 'set', path: [role, field], value: draft[role][field] });
      }
    }
  }
  return ops;
}

/** Operações que voltam todos os campos aos padrões do esquema. */
export function resetOps(): ConfigOp[] {
  return [
    { op: 'unset', path: ['enabled'] },
    ...(['planner', 'executor'] as const).flatMap((role) =>
      (['provider', 'model', 'reasoningEffort'] as const).map((field) => ({ op: 'unset', path: [role, field] }))),
  ];
}

/** Endereço opaco de um modelo no seletor. */
export function modelValue(provider: string, model: string): string {
  return JSON.stringify([provider, model]);
}

/** Lê o endereço opaco e recusa valores quebrados. */
export function parseModelValue(value: string): { provider: string; model: string } | null {
  try {
    const parsed: unknown = JSON.parse(value);
    if (Array.isArray(parsed) && parsed.length === 2 && parsed.every((item) => typeof item === 'string')) {
      return { provider: parsed[0] as string, model: parsed[1] as string };
    }
  } catch {
    /* valor quebrado é tratado como limpo */
  }
  return null;
}

/** Achata o catálogo em opções agrupadas por provedor. */
export function modelOptions(groups: CatalogGroup[]): SelectOption[] {
  const options: SelectOption[] = [];
  for (const group of Array.isArray(groups) ? groups : []) {
    for (const model of Array.isArray(group.models) ? group.models : []) {
      options.push({ value: modelValue(group.id, model.id), label: `${model.name ?? model.id} · ${group.name ?? group.id}` });
    }
  }
  return options;
}

/** Acha um modelo no catálogo, com provedor e id exatos. */
export function findModel(groups: CatalogGroup[], provider: string, model: string): CatalogModel | undefined {
  for (const group of Array.isArray(groups) ? groups : []) {
    if (group.id !== provider) continue;
    for (const item of Array.isArray(group.models) ? group.models : []) {
      if (item.id === model) return item;
    }
  }
  return undefined;
}

/** Opções do seletor de esforço, com a opção vazia como padrão do modelo. */
export function effortOptions(model: CatalogModel | undefined, autoLabel: string): SelectOption[] {
  const options: SelectOption[] = [{ value: '', label: autoLabel }];
  for (const effort of Array.isArray(model?.reasoning?.efforts) ? model.reasoning.efforts : []) {
    options.push({ value: effort.id, label: effort.name ?? effort.id });
  }
  return options;
}
