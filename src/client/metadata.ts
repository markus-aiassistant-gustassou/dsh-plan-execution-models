/**
 * Metadados do formulário para a auditoria e a paridade com o Config.
 *
 * Cada caminho volátil do esquema do host aparece em FIELDS. As abas
 * correspondem aos painéis desenhados pela página: modelos e opções.
 *
 * @module dsh-plan-execution-models/client/metadata
 */

/** Descritor de um campo do formulário. */
export interface FieldDescriptor {
  key: string;
  path: string[];
  kind: 'boolean' | 'model';
  unit: null;
  category: string;
  labelKey: string;
  defaultValue?: boolean;
}

/** Descritor de uma aba da página de configurações. */
export interface TabDescriptor {
  value: string;
  labelKey: string;
}

/** Descritor de uma seção dentro de um painel. */
export interface SectionDescriptor {
  key: string;
  labelKey: string;
}

/** Campos editáveis, um para cada folha volátil do Config. */
export const FIELDS: FieldDescriptor[] = [
  { key: 'enabled', path: ['enabled'], kind: 'boolean', unit: null, category: 'options', labelKey: 'enabledLabel', defaultValue: true },
  { key: 'plannerProvider', path: ['planner', 'provider'], kind: 'model', unit: null, category: 'models', labelKey: 'modelLabel' },
  { key: 'plannerModel', path: ['planner', 'model'], kind: 'model', unit: null, category: 'models', labelKey: 'modelLabel' },
  { key: 'plannerReasoningEffort', path: ['planner', 'reasoningEffort'], kind: 'model', unit: null, category: 'models', labelKey: 'effortLabel' },
  { key: 'executorProvider', path: ['executor', 'provider'], kind: 'model', unit: null, category: 'models', labelKey: 'modelLabel' },
  { key: 'executorModel', path: ['executor', 'model'], kind: 'model', unit: null, category: 'models', labelKey: 'modelLabel' },
  { key: 'executorReasoningEffort', path: ['executor', 'reasoningEffort'], kind: 'model', unit: null, category: 'models', labelKey: 'effortLabel' },
];

/** Abas da página: modelos e opções. */
export const TABS: TabDescriptor[] = [
  { value: 'models', labelKey: 'tabModels' },
  { value: 'options', labelKey: 'tabOptions' },
];

/** Seções dentro da aba de modelos. */
export const SECTIONS: SectionDescriptor[] = [
  { key: 'planner', labelKey: 'plannerTitle' },
  { key: 'executor', labelKey: 'executorTitle' },
];
