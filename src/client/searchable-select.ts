/**
 * Seletor único pesquisável baseado no componente nativo Menu.
 *
 * Adaptado do componente local dos padrões de plugin: rótulo acima, gatilho
 * com Button nativo e Menu com busca, rótulos localizados e botão de limpar
 * a busca.
 *
 * @module dsh-plan-execution-models/client/searchable-select
 */

import * as React from 'react';
import type { SelectOption } from './catalog.js';
import { fieldStyle, labelStyle } from './styles.js';

/** Componente nativo chamado sem checagem fina de props neste módulo. */
type NativeComponent = React.ComponentType<Record<string, unknown>>;

/** Cria elementos sem JSX, com tipos mínimos para os átomos nativos. */
const h = React.createElement as unknown as (
  type: string | NativeComponent,
  props: Record<string, unknown> | null,
  ...children: unknown[]
) => React.ReactNode;

/** Filtra opções ignorando acentos e caixa. */
export function filterOptions(options: SelectOption[], query: string): SelectOption[] {
  const needle = String(query ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLocaleLowerCase();
  if (needle === '') return options;
  return options.filter((option) => String(option.label).normalize('NFD')
    .replace(/[̀-ͯ]/g, '').toLocaleLowerCase().includes(needle));
}

/** Propriedades do seletor pesquisável. */
export interface SearchableSelectProps {
  label: string;
  value: string;
  options: SelectOption[];
  onChange(value: string): void;
  placeholder: string;
  searchLabel: string;
  clearLabel: string;
  emptyMessage: string;
  disabled?: boolean;
}

/** Dependências nativas do seletor. */
export interface SearchableSelectDeps {
  Button: NativeComponent;
  Menu: NativeComponent;
}

/** Monta o componente de seletor pesquisável com os átomos informados. */
export function createSearchableSelect({ Button: Trigger, Menu: NativeMenu }: SearchableSelectDeps) {
  /** Campo que abre uma lista pesquisável e devolve o valor escolhido. */
  function SearchableSelect({ label, value, options, onChange, placeholder, searchLabel, clearLabel, emptyMessage, disabled }: SearchableSelectProps) {
    const [open, setOpen] = React.useState(false);
    const [query, setQuery] = React.useState('');
    const selected = options.find((option) => option.value === value);
    const items = filterOptions(options, query).map((option) => ({
      id: String(option.value), label: option.label, disabled: option.disabled === true,
    }));
    /** Fecha o menu e limpa a busca. */
    const close = (): void => { setOpen(false); setQuery(''); };
    const anchor = h(Trigger, {
      type: 'button', variant: 'outline', size: 'sm', 'aria-label': label,
      'aria-haspopup': 'menu', 'aria-expanded': open, disabled,
      onClick: () => {
        if (open) close();
        else { setQuery(''); setOpen(true); }
      },
      style: { width: '100%', minWidth: 180, justifyContent: 'space-between' },
    }, selected === undefined ? placeholder : selected.label);
    return h('div', { style: fieldStyle, 'data-searchable-select': true },
      h('span', { style: labelStyle }, label),
      h(NativeMenu, {
        open, anchor, items,
        selectedId: selected === undefined ? undefined : String(selected.value),
        onSelect: (id: string) => {
          const next = options.find((option) => String(option.value) === id);
          if (next !== undefined) onChange(next.value);
          close();
        },
        onClose: close,
        search: { label: searchLabel, value: query, onChange: setQuery, clearLabel, emptyMessage },
        maxVisibleRows: 10, portal: false, align: 'start', side: 'bottom',
      }));
  }
  return SearchableSelect;
}
