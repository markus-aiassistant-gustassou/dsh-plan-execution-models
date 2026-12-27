/**
 * Seção de um papel no formulário: modelo, limpeza e nível de raciocínio.
 *
 * Os textos já chegam traduzidos do formulário, para este módulo não
 * conhecer o namespace de idiomas.
 *
 * @module dsh-plan-execution-models/client/model-fields
 */

import * as React from 'react';
import type { Button as ButtonType } from '@deepseek-ai/dsh-client-ui-primitives/client';
import type { CatalogModel, RoleDraft, SelectOption } from './catalog.js';
import { effortOptions, modelValue, parseModelValue } from './catalog.js';
import type { SearchableSelectProps } from './searchable-select.js';
import { headingStyle, inlineActionsStyle, noteStyle, sectionStyle, warningStyle } from './styles.js';

type NativeComponent = React.ComponentType<Record<string, unknown>>;
const h = React.createElement as unknown as (
  type: string | NativeComponent,
  props: Record<string, unknown> | null,
  ...children: unknown[]
) => React.ReactNode;

/** Propriedades da seção de um papel. */
export interface ModelRoleSectionProps {
  title: string;
  hint: string;
  value: RoleDraft;
  options: SelectOption[];
  selectedModel: CatalogModel | undefined;
  catalogReady: boolean;
  missing: boolean;
  editable: boolean;
  labels: {
    modelLabel: string;
    modelPlaceholder: string;
    searchModels: string;
    noModels: string;
    clearModel: string;
    missingModel: string;
    effortLabel: string;
    effortAuto: string;
    searchEfforts: string;
    noEfforts: string;
    clearSearch: string;
  };
  SearchableSelect: React.ComponentType<SearchableSelectProps>;
  Button: typeof ButtonType;
  onModelValue(value: string): void;
  onClear(): void;
  onEffort(value: string): void;
}

/** Desenha um dos dois papéis com modelo, limpeza e esforço. */
export function ModelRoleSection(props: ModelRoleSectionProps): React.ReactNode {
  const {
    title, hint, value, options, selectedModel, catalogReady, missing, editable,
    labels, SearchableSelect, Button, onModelValue, onClear, onEffort,
  } = props;
  const selectedValue = value.provider !== '' && value.model !== '' ? modelValue(value.provider, value.model) : '';
  const hasEfforts = (selectedModel?.reasoning?.efforts?.length ?? 0) > 0;
  return h('section', { style: sectionStyle },
    h('h4', { style: headingStyle }, title),
    h('p', { style: noteStyle }, hint),
    h(SearchableSelect as unknown as NativeComponent, {
      label: labels.modelLabel, value: selectedValue, options,
      onChange: (next: string) => {
        const parsed = parseModelValue(next);
        onModelValue(JSON.stringify([parsed?.provider ?? '', parsed?.model ?? '']));
      },
      placeholder: labels.modelPlaceholder, searchLabel: labels.searchModels, clearLabel: labels.clearSearch,
      emptyMessage: labels.noModels,
      disabled: !editable || !catalogReady,
    }),
    selectedValue === '' ? null : h('div', { style: inlineActionsStyle },
      h(Button as NativeComponent, {
        type: 'button', variant: 'ghost', size: 'sm', disabled: !editable,
        onClick: onClear,
      }, labels.clearModel)),
    missing ? h('p', { style: warningStyle, role: 'status' }, labels.missingModel) : null,
    hasEfforts
      ? h(SearchableSelect as unknown as NativeComponent, {
        label: labels.effortLabel, value: value.reasoningEffort,
        options: effortOptions(selectedModel, labels.effortAuto),
        onChange: onEffort,
        placeholder: labels.effortAuto, searchLabel: labels.searchEfforts, clearLabel: labels.clearSearch,
        emptyMessage: labels.noEfforts,
        disabled: !editable,
      })
      : null);
}
