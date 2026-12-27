/**
 * Formulário de configuração do par de modelos (planejar e executar).
 *
 * Fica na página do bundle em Plugins, pelo slot `plugins.bundle.config`.
 * A configuração é lida e gravada pelo `configForms`, com os mesmos campos
 * voláteis declarados no Config do host.
 *
 * @module dsh-plan-execution-models/client
 */

window.__ModuleLoader__.load({
  id: 'dsh-plan-execution-models',
  factory(require) {
    const React = require('react');
    const { Button, Menu, Switch } = require('@deepseek-ai/dsh-client-ui-primitives/client');
    const h = React.createElement;

    const NS = 'planExecutionModels';
    const PACKAGE_NAME = 'dsh-plan-execution-models';
    const CONFIG_ID = 'plan-execution-models';

    const en = {
      intro: 'Choose the model that plans and the model that executes. Both must be selected before the plugin changes anything.',
      enabledLabel: 'Use the plan and execution models',
      enabledHint: 'Off, the plugin leaves every session with its current model.',
      plannerTitle: 'Model that plans', plannerHint: 'Used while Plan mode is active or approved for the next step.',
      executorTitle: 'Model that executes', executorHint: 'Used outside Plan mode while working, including the first step after approval. When the reply ends, the conversation returns to the default model.',
      modelLabel: 'Model', modelPlaceholder: 'Choose a model', effortLabel: 'Reasoning effort', effortAuto: 'Model default',
      searchModels: 'Search models', searchEfforts: 'Search efforts', noModels: 'No model found.', noEfforts: 'No effort found.',
      clearModel: 'Clear model', missingModel: 'The saved model is not in the current catalog. Choose another or clear it.',
      incomplete: 'Complete both models for the plugin to act.', catalogError: 'Could not load the model catalog.', retry: 'Try again',
      save: 'Save', reset: 'Restore defaults', saving: 'Saving', saved: 'Saved.', refused: 'Save refused.', failed: 'Save failed.',
      dirty: 'Unsaved changes.', loading: 'Loading...', unavailable: 'Configuration unavailable.', readOnly: 'This profile is read-only.',
      manualNote: 'A manual model choice in this conversation becomes its default. Outside Plan mode it applies for the rest of the current reply and is the default restored afterwards. In Plan mode it holds until the next mode change.',
      subagentNote: 'Subagents keep their own chosen model.',
    };
    const pt = {
      intro: 'Escolha o modelo que planeja e o modelo que executa. Os dois precisam estar escolhidos para o plugin mudar algo.',
      enabledLabel: 'Usar os modelos de planejar e executar',
      enabledHint: 'Desligado, o plugin deixa cada conversa com o modelo que ela já usa.',
      plannerTitle: 'Modelo que planeja', plannerHint: 'Usado enquanto o modo Plano está ativo ou aprovado para o próximo passo.',
      executorTitle: 'Modelo que executa', executorHint: 'Usado fora do modo Plano enquanto trabalha, inclusive no primeiro passo depois de aprovar. Quando a resposta termina, a conversa volta ao modelo padrão.',
      modelLabel: 'Modelo', modelPlaceholder: 'Escolher modelo', effortLabel: 'Nível de raciocínio', effortAuto: 'Padrão do modelo',
      searchModels: 'Pesquisar modelos', searchEfforts: 'Pesquisar níveis', noModels: 'Nenhum modelo encontrado.', noEfforts: 'Nenhum nível encontrado.',
      clearModel: 'Limpar modelo', missingModel: 'O modelo salvo não está no catálogo atual. Escolha outro ou limpe.',
      incomplete: 'Escolha os dois modelos para o plugin agir.', catalogError: 'Não foi possível carregar o catálogo de modelos.', retry: 'Tentar de novo',
      save: 'Salvar', reset: 'Restaurar padrões', saving: 'Salvando', saved: 'Salvo.', refused: 'Gravação recusada.', failed: 'Falha ao salvar.',
      dirty: 'Alterações não salvas.', loading: 'Carregando...', unavailable: 'Configuração indisponível.', readOnly: 'Este perfil é somente leitura.',
      manualNote: 'Uma escolha manual de modelo nesta conversa vira o padrão dela. Fora do modo Plano, vale pelo resto da resposta atual e é o padrão restaurado depois. No modo Plano, vale até a próxima mudança de modo.',
      subagentNote: 'Subagentes continuam com o modelo próprio deles.',
    };
    const es = {
      intro: 'Elige el modelo que planifica y el modelo que ejecuta. Ambos deben estar elegidos para que el plugin cambie algo.',
      enabledLabel: 'Usar los modelos de planificar y ejecutar',
      enabledHint: 'Apagado, el plugin deja cada sesión con su modelo actual.',
      plannerTitle: 'Modelo que planifica', plannerHint: 'Se usa mientras el modo Plan está activo o aprobado para el siguiente paso.',
      executorTitle: 'Modelo que ejecuta', executorHint: 'Se usa fuera del modo Plan mientras trabaja, incluso en el primer paso tras aprobar. Cuando la respuesta termina, la conversación vuelve al modelo predeterminado.',
      modelLabel: 'Modelo', modelPlaceholder: 'Elegir modelo', effortLabel: 'Nivel de razonamiento', effortAuto: 'Predeterminado del modelo',
      searchModels: 'Buscar modelos', searchEfforts: 'Buscar niveles', noModels: 'No se encontró ningún modelo.', noEfforts: 'No se encontró ningún nivel.',
      clearModel: 'Limpiar modelo', missingModel: 'El modelo guardado no está en el catálogo actual. Elige otro o límpialo.',
      incomplete: 'Elige los dos modelos para que el plugin actúe.', catalogError: 'No se pudo cargar el catálogo de modelos.', retry: 'Intentar de nuevo',
      save: 'Guardar', reset: 'Restaurar valores', saving: 'Guardando', saved: 'Guardado.', refused: 'Guardado rechazado.', failed: 'Error al guardar.',
      dirty: 'Cambios sin guardar.', loading: 'Cargando...', unavailable: 'Configuración no disponible.', readOnly: 'Este perfil es de solo lectura.',
      manualNote: 'Una elección manual de modelo en esta conversación se convierte en su predeterminado. Fuera del modo Plan, vale por el resto de la respuesta actual y es el predeterminado que se restaura después. En el modo Plan, vale hasta el próximo cambio de modo.',
      subagentNote: 'Los subagentes conservan su propio modelo.',
    };
    const zh = {
      intro: '选择负责规划的模型和负责执行的模型。两者都选好后，插件才会改变模型。',
      enabledLabel: '启用规划模型和执行模型',
      enabledHint: '关闭后，插件不会改动任何会话的当前模型。',
      plannerTitle: '规划模型', plannerHint: '计划模式激活期间使用，或批准后用于下一步。',
      executorTitle: '执行模型', executorHint: '计划模式之外、工作中使用，包括批准后的第一步。回复结束后，对话会切回默认模型。',
      modelLabel: '模型', modelPlaceholder: '选择模型', effortLabel: '推理强度', effortAuto: '模型默认',
      searchModels: '搜索模型', searchEfforts: '搜索强度', noModels: '未找到模型。', noEfforts: '未找到强度。',
      clearModel: '清除模型', missingModel: '保存的模型不在当前目录中。请另选或清除。',
      incomplete: '请把两个模型都选好，插件才会生效。', catalogError: '无法加载模型目录。', retry: '重试',
      save: '保存', reset: '恢复默认', saving: '正在保存', saved: '已保存。', refused: '保存被拒绝。', failed: '保存失败。',
      dirty: '有未保存的更改。', loading: '正在加载...', unavailable: '配置不可用。', readOnly: '此配置文件为只读。',
      manualNote: '对话中的手动模型选择会成为该对话的默认模型。在计划模式之外，它在当前回复剩余时间内有效，之后恢复为默认。在计划模式中，它会保留到下一次模式变化。',
      subagentNote: '子代理保留各自选择的模型。',
    };

    /** Configuração vazia usada no rascunho inicial e ao restaurar padrões. */
    function emptyConfig() {
      return { enabled: true, planner: { provider: '', model: '', reasoningEffort: '' }, executor: { provider: '', model: '', reasoningEffort: '' } };
    }

    /** Copia uma configuração possivelmente parcial para o formato do rascunho. */
    function configFromValue(value) {
      const base = emptyConfig();
      if (value === null || typeof value !== 'object') return base;
      /** Normaliza os três campos de um papel. */
      const role = (name) => ({
        provider: typeof value[name]?.provider === 'string' ? value[name].provider : '',
        model: typeof value[name]?.model === 'string' ? value[name].model : '',
        reasoningEffort: typeof value[name]?.reasoningEffort === 'string' ? value[name].reasoningEffort : '',
      });
      return { enabled: value.enabled !== false, planner: role('planner'), executor: role('executor') };
    }

    /** Lista de operações que grava as diferenças entre o valor salvo e o rascunho. */
    function configOps(saved, draft) {
      const current = configFromValue(saved);
      const ops = [];
      if (current.enabled !== draft.enabled) ops.push({ op: 'set', path: ['enabled'], value: draft.enabled });
      for (const role of ['planner', 'executor']) {
        for (const field of ['provider', 'model', 'reasoningEffort']) {
          if (current[role][field] !== draft[role][field]) ops.push({ op: 'set', path: [role, field], value: draft[role][field] });
        }
      }
      return ops;
    }

    /** Endereço opaco de um modelo no seletor. */
    function modelValue(provider, model) {
      return JSON.stringify([provider, model]);
    }

    /** Lê o endereço opaco e recusa valores quebrados. */
    function parseModelValue(value) {
      try {
        const parsed = JSON.parse(value);
        if (Array.isArray(parsed) && parsed.length === 2 && parsed.every((item) => typeof item === 'string')) {
          return { provider: parsed[0], model: parsed[1] };
        }
      } catch { /* valor quebrado é tratado como limpo */ }
      return null;
    }

    /** Achata o catálogo em opções agrupadas por provedor. */
    function modelOptions(groups) {
      const options = [];
      for (const group of Array.isArray(groups) ? groups : []) {
        for (const model of Array.isArray(group.models) ? group.models : []) {
          options.push({ value: modelValue(group.id, model.id), label: `${model.name ?? model.id} · ${group.name ?? group.id}` });
        }
      }
      return options;
    }

    /** Acha um modelo no catálogo, com provedor e id exatos. */
    function findModel(groups, provider, model) {
      for (const group of Array.isArray(groups) ? groups : []) {
        if (group.id !== provider) continue;
        for (const item of Array.isArray(group.models) ? group.models : []) if (item.id === model) return item;
      }
      return undefined;
    }

    /** Opções do seletor de esforço, com a opção vazia como padrão do modelo. */
    function effortOptions(model, autoLabel) {
      const options = [{ value: '', label: autoLabel }];
      for (const effort of Array.isArray(model?.reasoning?.efforts) ? model.reasoning.efforts : []) {
        options.push({ value: effort.id, label: effort.name ?? effort.id });
      }
      return options;
    }

    /** Filtra opções ignorando acentos e caixa. */
    function filterOptions(options, query) {
      const needle = String(query ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase();
      if (needle === '') return options;
      return options.filter((option) => String(option.label).normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase().includes(needle));
    }

    /** Seletor único pesquisável baseado no componente nativo Menu. */
    function createSearchableSelect({ Button: Trigger, Menu: NativeMenu }) {
      /** Campo que abre uma lista pesquisável e devolve o valor escolhido. */
      function SearchableSelect({ label, value, options, onChange, placeholder, searchLabel, emptyMessage, disabled }) {
        const [open, setOpen] = React.useState(false);
        const [query, setQuery] = React.useState('');
        const selected = options.find((option) => option.value === value);
        const items = filterOptions(options, query).map((option) => ({
          id: String(option.value), label: option.label, disabled: option.disabled === true,
        }));
        /** Fecha o menu e limpa a busca. */
        const close = () => { setOpen(false); setQuery(''); };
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
            onSelect: (id) => {
              const next = options.find((option) => String(option.value) === id);
              if (next !== undefined) onChange(next.value);
              close();
            },
            onClose: close,
            search: { label: searchLabel, value: query, onChange: setQuery, emptyMessage },
            maxVisibleRows: 10, portal: false, align: 'start', side: 'bottom',
          }));
      }
      return SearchableSelect;
    }

    const SearchableSelect = createSearchableSelect({ Button, Menu });

    /** Lê o snapshot do formulário sem deixar um erro de serviço quebrar a página. */
    function readSnapshot(form) {
      if (form === undefined || form === null || typeof form.getSnapshot !== 'function') {
        return { status: 'unavailable', value: undefined, revision: undefined, writable: false };
      }
      try {
        return form.getSnapshot();
      } catch {
        return { status: 'unavailable', value: undefined, revision: undefined, writable: false };
      }
    }

    /** Formulário do par de modelos. */
    function ConfigForm({ ctx, loadCatalog }) {
      const form = typeof ctx?.get === 'function' ? ctx.get('configForms')?.get(CONFIG_ID) : undefined;
      const t = ctx.locale.bind(NS);
      const [snapshot, setSnapshot] = React.useState(() => readSnapshot(form));
      const [draft, setDraft] = React.useState(() => configFromValue(readSnapshot(form).value));
      const [status, setStatus] = React.useState('idle');
      const [catalog, setCatalog] = React.useState({ status: 'loading', groups: [] });
      const [catalogTry, setCatalogTry] = React.useState(0);

      React.useEffect(() => {
        setSnapshot(readSnapshot(form));
        if (form === undefined || form === null || typeof form.subscribe !== 'function') return undefined;
        const unsubscribe = form.subscribe(() => setSnapshot(readSnapshot(form)));
        return typeof unsubscribe === 'function' ? unsubscribe : undefined;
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
          if (pending === undefined || pending === null || typeof pending.then !== 'function') {
            throw new Error(t('unavailable'));
          }
          Promise.resolve(pending).then((response) => {
            if (!alive) return;
            if (!response?.ok) throw new Error(response?.error?.message ?? t('catalogError'));
            setCatalog({ status: 'ready', groups: response.value?.groups ?? [] });
          }).catch(() => { if (alive) setCatalog({ status: 'error', groups: [] }); });
        } catch {
          if (alive) setCatalog({ status: 'error', groups: [] });
        }
        return () => { alive = false; };
      }, [loadCatalog, catalogTry]);

      const syncStatus = snapshot.status;
      if (form === undefined || form === null || syncStatus === 'unavailable') {
        return h('div', { style: settingsRoot, 'data-plugin-settings': true }, h('p', { style: noteStyle }, t('unavailable')));
      }
      if (syncStatus !== 'ready') {
        return h('div', { style: settingsRoot, 'data-plugin-settings': true }, h('p', { style: noteStyle }, t('loading')));
      }

      const editable = snapshot.writable === true && status !== 'saving';
      const options = modelOptions(catalog.groups);
      /** Atualiza um papel e marca o rascunho como alterado. */
      const updateRole = (role, patch) => {
        setDraft((current) => ({ ...current, [role]: { ...current[role], ...patch } }));
        setStatus('idle');
      };
      /** Desenha um dos dois papéis com modelo, limpeza e esforço. */
      const renderRole = (role, titleKey, hintKey) => {
        const value = draft[role];
        const selectedValue = value.provider !== '' && value.model !== '' ? modelValue(value.provider, value.model) : '';
        const selectedModel = findModel(catalog.groups, value.provider, value.model);
        const missing = selectedValue !== '' && catalog.status === 'ready' && selectedModel === undefined;
        return h('section', { key: role, style: sectionStyle },
          h('h4', { style: headingStyle }, t(titleKey)),
          h('p', { style: noteStyle }, t(hintKey)),
          h(SearchableSelect, {
            label: t('modelLabel'), value: selectedValue, options,
            onChange: (next) => {
              const parsed = parseModelValue(next);
              updateRole(role, { provider: parsed?.provider ?? '', model: parsed?.model ?? '', reasoningEffort: '' });
            },
            placeholder: t('modelPlaceholder'), searchLabel: t('searchModels'), emptyMessage: t('noModels'),
            disabled: !editable || catalog.status !== 'ready',
          }),
          selectedValue === '' ? null : h('div', { style: inlineActionsStyle },
            h(Button, {
              type: 'button', variant: 'ghost', size: 'sm', disabled: !editable,
              onClick: () => updateRole(role, { provider: '', model: '', reasoningEffort: '' }),
            }, t('clearModel'))),
          missing ? h('p', { style: warningStyle, role: 'status' }, t('missingModel')) : null,
          selectedModel?.reasoning?.efforts?.length > 0
            ? h(SearchableSelect, {
              label: t('effortLabel'), value: value.reasoningEffort,
              options: effortOptions(selectedModel, t('effortAuto')),
              onChange: (next) => updateRole(role, { reasoningEffort: next }),
              placeholder: t('effortAuto'), searchLabel: t('searchEfforts'), emptyMessage: t('noEfforts'),
              disabled: !editable,
            })
            : null);
      };

      const incomplete = ['planner', 'executor'].some((role) => draft[role].provider === '' || draft[role].model === '');
      const statusText = status === 'saving' ? t('saving')
        : status === 'saved' ? t('saved')
          : status === 'refused' ? t('refused')
            : status === 'failed' ? t('failed')
              : configOps(snapshot.value, draft).length > 0 ? t('dirty') : '';
      /** Grava as diferenças do rascunho pelo formulário. */
      const save = () => {
        const ops = configOps(snapshot.value, draft);
        if (ops.length === 0) return;
        setStatus('saving');
        Promise.resolve(form.mutate(ops, snapshot.revision)).then(
          (accepted) => setStatus(accepted === false ? 'refused' : 'saved'),
          () => setStatus('failed'),
        );
      };
      /** Desfaz as escolhas voltando aos valores padrão do formulário. */
      const reset = () => {
        const ops = [{ op: 'unset', path: ['enabled'] }, ...['planner', 'executor'].flatMap((role) =>
          ['provider', 'model', 'reasoningEffort'].map((field) => ({ op: 'unset', path: [role, field] })))];
        setStatus('saving');
        Promise.resolve(form.mutate(ops, snapshot.revision)).then(
          (accepted) => { setDraft(emptyConfig()); setStatus(accepted === false ? 'refused' : 'saved'); },
          () => setStatus('failed'),
        );
      };

      return h('div', { style: settingsRoot, 'data-plugin-settings': true, 'data-config-status': 'ready' },
        h('p', { style: noteStyle }, t('intro')),
        h('div', { style: switchRowStyle },
          h(Switch, {
            checked: draft.enabled,
            onChange: (next) => { setDraft((current) => ({ ...current, enabled: next })); setStatus('idle'); },
            label: t('enabledLabel'), disabled: !editable,
          }),
          h('span', { style: hintStyle }, t('enabledHint'))),
        incomplete ? h('p', { style: warningStyle, role: 'status' }, t('incomplete')) : null,
        renderRole('planner', 'plannerTitle', 'plannerHint'),
        renderRole('executor', 'executorTitle', 'executorHint'),
        catalog.status === 'error' ? h('div', { style: inlineActionsStyle },
          h('span', { style: warningStyle }, t('catalogError')),
          h(Button, { type: 'button', variant: 'outline', size: 'sm', onClick: () => setCatalogTry((value) => value + 1) }, t('retry')))
          : null,
        h('p', { style: noteStyle }, t('manualNote')),
        h('p', { style: noteStyle }, t('subagentNote')),
        snapshot.writable === true ? null : h('p', { style: noteStyle }, t('readOnly')),
        h('div', { style: actionsStyle },
          h(Button, { type: 'button', variant: 'primary', size: 'sm', disabled: !editable, onClick: save }, t('save')),
          h(Button, { type: 'button', variant: 'outline', size: 'sm', disabled: !editable, onClick: reset }, t('reset')),
          h('span', { style: noteStyle, role: 'status' }, statusText)));
    }

    const fieldStyle = { display: 'flex', flexDirection: 'column', gap: 4, marginBottom: 8 };
    const labelStyle = { fontSize: 12.5, color: 'var(--dsw-alias-label-secondary)' };
    const noteStyle = { margin: '4px 0', fontSize: 12.5, color: 'var(--dsw-alias-label-secondary)', lineHeight: 1.45 };
    const hintStyle = { fontSize: 12.5, color: 'var(--dsw-alias-label-secondary)' };
    const warningStyle = { margin: '4px 0', fontSize: 12.5, color: 'var(--dsw-alias-state-warn-primary, var(--dsw-alias-label-primary))', lineHeight: 1.4 };
    const settingsRoot = { display: 'flex', flexDirection: 'column', gap: 8, padding: '8px 0' };
    const sectionStyle = { display: 'flex', flexDirection: 'column', gap: 4, padding: '8px 0', borderTop: '1px solid var(--dsw-alias-border-l2)' };
    const headingStyle = { margin: 0, fontSize: 13, fontWeight: 600, color: 'var(--dsw-alias-label-primary)' };
    const switchRowStyle = { display: 'flex', alignItems: 'center', gap: 10, padding: '4px 0' };
    const inlineActionsStyle = { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' };
    const actionsStyle = { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', paddingTop: 4 };

    /**
     * Registra os dicionários e o formulário do bundle.
     * @param {object} ctx raiz do cliente
     */
    function apply(ctx) {
      ctx.effect(() => ctx.locale.register(NS, { en, pt, es, zh }), 'plan-execution-models: dicionários');
      /** Pede o catálogo atual de modelos ao serviço remoto do cliente. */
      const loadCatalog = () => ctx.remote?.models?.catalog();
      ctx.slots.inject('plugins.bundle.config', () => ctx.slots.register({
        name: 'plugins.bundle.config', key: PACKAGE_NAME, locale: NS, inject: () => ({ ctx, loadCatalog }),
      }, ConfigForm));
    }

    return {
      inject: ['slots', 'locale', 'remote', 'remote.models'],
      apply,
      helpers: { configOps, configFromValue, modelOptions, findModel, effortOptions, parseModelValue },
    };
  },
});
