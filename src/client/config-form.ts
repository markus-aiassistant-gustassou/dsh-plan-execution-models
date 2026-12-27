/**
 * Formulário de configuração do par de modelos (planejar e executar).
 *
 * Fica na página do bundle em Plugins, pelo slot `plugins.bundle.config`.
 * A configuração é lida e gravada pelo `configForms`, com os mesmos campos
 * voláteis declarados no Config do host. O rascunho fica neste componente,
 * então trocar de aba não descarta alterações não salvas.
 *
 * @module dsh-plan-execution-models/client/config-form
 */

import * as React from 'react';
import { Button, Menu, SegmentedTabs, Switch } from '@deepseek-ai/dsh-client-ui-primitives/client';
import type { ClientContext, ConfigFormService, ConfigSnapshot } from './context.js';
import {
  configFromValue,
  configOps,
  emptyConfig,
  findModel,
  modelOptions,
  parseModelValue,
  resetOps,
} from './catalog.js';
import type { CatalogGroup, RoleDraft } from './catalog.js';
import { ModelRoleSection } from './model-fields.js';
import { createSearchableSelect } from './searchable-select.js';
import {
  actionsStyle,
  hintStyle,
  inlineActionsStyle,
  noteStyle,
  settingsRootStyle,
  switchRowStyle,
  warningStyle,
} from './styles.js';

type NativeComponent = React.ComponentType<Record<string, unknown>>;
const h = React.createElement as unknown as (
  type: string | NativeComponent,
  props: Record<string, unknown> | null,
  ...children: unknown[]
) => React.ReactNode;

const CONFIG_ID = 'plan-execution-models';
const SearchableSelect = createSearchableSelect({ Button: Button as NativeComponent, Menu: Menu as NativeComponent });

type TabValue = 'models' | 'options';

/** Propriedades do formulário. */
export interface ConfigFormProps {
  ctx: ClientContext;
  loadCatalog(): Promise<unknown> | undefined;
}

/** Lê o snapshot do formulário sem deixar um erro de serviço quebrar a página. */
function readSnapshot(form: ConfigFormService | undefined): ConfigSnapshot {
  if (form === undefined || typeof form.getSnapshot !== 'function') {
    return { status: 'unavailable', value: undefined, revision: undefined, writable: false };
  }
  try {
    return form.getSnapshot();
  } catch {
    return { status: 'unavailable', value: undefined, revision: undefined, writable: false };
  }
}

/** Extrai os grupos do catálogo da resposta do serviço remoto. */
function catalogGroups(response: unknown): CatalogGroup[] {
  if (response === null || typeof response !== 'object') return [];
  const record = response as { ok?: unknown; value?: { groups?: unknown } };
  if (record.ok !== true) throw new Error('catalog');
  return Array.isArray(record.value?.groups) ? (record.value.groups as CatalogGroup[]) : [];
}

/** Formulário do par de modelos, com abas Modelos e Opções. */
export function ConfigForm({ ctx, loadCatalog }: ConfigFormProps): React.ReactNode {
  const forms = ctx.get('configForms') as { get?: (id: string) => ConfigFormService | undefined } | undefined;
  const form = typeof forms?.get === 'function' ? forms.get(CONFIG_ID) : undefined;
  const t = ctx.locale.bind('planExecutionModels');
  const [snapshot, setSnapshot] = React.useState<ConfigSnapshot>(() => readSnapshot(form));
  const [draft, setDraft] = React.useState(() => configFromValue(readSnapshot(form).value));
  const [status, setStatus] = React.useState('idle');
  const [catalog, setCatalog] = React.useState<{ status: string; groups: CatalogGroup[] }>({ status: 'loading', groups: [] });
  const [catalogTry, setCatalogTry] = React.useState(0);
  const [tab, setTab] = React.useState<TabValue>('models');

  React.useEffect(() => {
    setSnapshot(readSnapshot(form));
    if (form === undefined || typeof form.subscribe !== 'function') return undefined;
    const unsubscribe = form.subscribe(() => setSnapshot(readSnapshot(form)));
    return typeof unsubscribe === 'function' ? (unsubscribe as () => void) : undefined;
  }, [form]);
  const revision = snapshot.revision;
  React.useEffect(() => {
    setDraft(configFromValue(snapshot.value));
    setStatus('idle');
  }, [revision]);
  React.useEffect(() => {
    let alive = true;
    setCatalog((current) => ({ ...current, status: 'loading' }));
    try {
      const pending = typeof loadCatalog === 'function' ? loadCatalog() : undefined;
      if (pending === undefined || pending === null || typeof (pending as { then?: unknown }).then !== 'function') {
        throw new Error(t('unavailable'));
      }
      Promise.resolve(pending).then((response) => {
        if (!alive) return;
        setCatalog({ status: 'ready', groups: catalogGroups(response) });
      }).catch(() => { if (alive) setCatalog({ status: 'error', groups: [] }); });
    } catch {
      if (alive) setCatalog({ status: 'error', groups: [] });
    }
    return () => { alive = false; };
  }, [loadCatalog, catalogTry]);

  const syncStatus = snapshot.status;
  if (form === undefined || syncStatus === 'unavailable') {
    return h('div', { style: settingsRootStyle, 'data-plugin-settings': true }, h('p', { style: noteStyle }, t('unavailable')));
  }
  if (syncStatus !== 'ready') {
    return h('div', { style: settingsRootStyle, 'data-plugin-settings': true }, h('p', { style: noteStyle }, t('loading')));
  }

  const editable = snapshot.writable === true && status !== 'saving';
  const options = modelOptions(catalog.groups);
  /** Atualiza um papel e marca o rascunho como alterado. */
  const updateRole = (role: 'planner' | 'executor', patch: Partial<RoleDraft>): void => {
    setDraft((current) => ({ ...current, [role]: { ...current[role], ...patch } }));
    setStatus('idle');
  };
  const labels = {
    modelLabel: t('modelLabel'), modelPlaceholder: t('modelPlaceholder'), searchModels: t('searchModels'),
    noModels: t('noModels'), clearModel: t('clearModel'), missingModel: t('missingModel'),
    effortLabel: t('effortLabel'), effortAuto: t('effortAuto'), searchEfforts: t('searchEfforts'),
    noEfforts: t('noEfforts'), clearSearch: t('clearSearch'),
  };
  /** Desenha a seção de um papel dentro da aba de modelos. */
  const renderRole = (role: 'planner' | 'executor', titleKey: string, hintKey: string): React.ReactNode => {
    const value = draft[role];
    const selectedValue = value.provider !== '' && value.model !== '' ? JSON.stringify([value.provider, value.model]) : '';
    const selectedModel = findModel(catalog.groups, value.provider, value.model);
    const missing = selectedValue !== '' && catalog.status === 'ready' && selectedModel === undefined;
    return h(ModelRoleSection as unknown as NativeComponent, {
      key: role,
      title: t(titleKey), hint: t(hintKey), value, options, selectedModel,
      catalogReady: catalog.status === 'ready', missing, editable, labels,
      SearchableSelect, Button,
      onModelValue: (encoded: string) => {
        const parsed = parseModelValue(encoded);
        updateRole(role, { provider: parsed?.provider ?? '', model: parsed?.model ?? '', reasoningEffort: '' });
      },
      onClear: () => updateRole(role, { provider: '', model: '', reasoningEffort: '' }),
      onEffort: (effort: string) => updateRole(role, { reasoningEffort: effort }),
    });
  };

  const incomplete = (['planner', 'executor'] as const).some((role) => draft[role].provider === '' || draft[role].model === '');
  const statusText = status === 'saving' ? t('saving')
    : status === 'saved' ? t('saved')
      : status === 'refused' ? t('refused')
        : status === 'failed' ? t('failed')
          : configOps(snapshot.value, draft).length > 0 ? t('dirty') : '';
  /** Grava as diferenças do rascunho pelo formulário. */
  const save = (): void => {
    const ops = configOps(snapshot.value, draft);
    if (ops.length === 0) return;
    setStatus('saving');
    Promise.resolve(form.mutate(ops, snapshot.revision)).then(
      (accepted) => setStatus(accepted === false ? 'refused' : 'saved'),
      () => setStatus('failed'),
    );
  };
  /** Desfaz as escolhas voltando aos valores padrão do formulário. */
  const reset = (): void => {
    setStatus('saving');
    Promise.resolve(form.mutate(resetOps(), snapshot.revision)).then(
      (accepted) => { setDraft(emptyConfig()); setStatus(accepted === false ? 'refused' : 'saved'); },
      () => setStatus('failed'),
    );
  };

  const tabItems = [
    { value: 'models', label: t('tabModels'), id: 'plan-execution-tab-models', panelId: 'plan-execution-panel-models' },
    { value: 'options', label: t('tabOptions'), id: 'plan-execution-tab-options', panelId: 'plan-execution-panel-options' },
  ] as const;

  const modelsPanel = h('div', {
    role: 'tabpanel', id: 'plan-execution-panel-models', 'aria-labelledby': 'plan-execution-tab-models',
  },
    incomplete ? h('p', { style: warningStyle, role: 'status' }, t('incomplete')) : null,
    renderRole('planner', 'plannerTitle', 'plannerHint'),
    renderRole('executor', 'executorTitle', 'executorHint'),
    catalog.status === 'error' ? h('div', { style: inlineActionsStyle },
      h('span', { style: warningStyle }, t('catalogError')),
      h(Button as NativeComponent, { type: 'button', variant: 'outline', size: 'sm', onClick: () => setCatalogTry((v) => v + 1) }, t('retry')))
      : null);

  const optionsPanel = h('div', {
    role: 'tabpanel', id: 'plan-execution-panel-options', 'aria-labelledby': 'plan-execution-tab-options',
  },
    h('div', { style: switchRowStyle },
      h(Switch as NativeComponent, {
        checked: draft.enabled,
        onChange: (next: boolean) => { setDraft((current) => ({ ...current, enabled: next })); setStatus('idle'); },
        label: t('enabledLabel'), disabled: !editable,
      }),
      h('span', { style: hintStyle }, t('enabledHint'))));

  return h('div', { style: settingsRootStyle, 'data-plugin-settings': true, 'data-config-status': 'ready' },
    h('p', { style: noteStyle }, t('intro')),
    h(SegmentedTabs as NativeComponent, {
      items: tabItems, value: tab, onChange: (next: string) => setTab(next as TabValue), label: t('tabsLabel'),
    }),
    tab === 'models' ? modelsPanel : optionsPanel,
    h('p', { style: noteStyle }, t('manualNote')),
    h('p', { style: noteStyle }, t('subagentNote')),
    snapshot.writable === true ? null : h('p', { style: noteStyle }, t('readOnly')),
    h('div', { style: actionsStyle },
      h(Button as NativeComponent, { type: 'button', variant: 'primary', size: 'sm', disabled: !editable, onClick: save }, t('save')),
      h(Button as NativeComponent, { type: 'button', variant: 'outline', size: 'sm', disabled: !editable, onClick: reset }, t('reset')),
      h('span', { style: noteStyle, role: 'status' }, statusText)));
}
