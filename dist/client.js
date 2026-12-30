window.__ModuleLoader__.load({
  id: "dsh-plan-execution-models",
  factory(require) {
    var module = { exports: {} };
    var exports = module.exports;
    (function (module, exports, require) {
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/client/entry.ts
var entry_exports = {};
__export(entry_exports, {
  apply: () => apply,
  dictionaries: () => dictionaries,
  helpers: () => helpers,
  inject: () => inject
});
module.exports = __toCommonJS(entry_exports);

// src/client/config-form.ts
var React3 = __toESM(require("react"), 1);
var import_client = require("@deepseek-ai/dsh-client-ui-primitives/client");

// src/client/catalog.ts
function emptyConfig() {
  const emptyRole = () => ({ provider: "", model: "", reasoningEffort: "" });
  return { enabled: true, planner: emptyRole(), executor: emptyRole() };
}
function savedText(value) {
  return typeof value === "string" ? value : "";
}
function configFromValue(value) {
  const base = emptyConfig();
  if (value === null || typeof value !== "object") return base;
  const record = value;
  const role = (name) => {
    const raw = record[name];
    const roleRecord = raw !== null && typeof raw === "object" ? raw : {};
    return {
      provider: savedText(roleRecord.provider),
      model: savedText(roleRecord.model),
      reasoningEffort: savedText(roleRecord.reasoningEffort)
    };
  };
  return { enabled: record.enabled !== false, planner: role("planner"), executor: role("executor") };
}
function configOps(saved, draft) {
  const current = configFromValue(saved);
  const ops = [];
  if (current.enabled !== draft.enabled) ops.push({ op: "set", path: ["enabled"], value: draft.enabled });
  for (const role of ["planner", "executor"]) {
    for (const field of ["provider", "model", "reasoningEffort"]) {
      if (current[role][field] !== draft[role][field]) {
        ops.push({ op: "set", path: [role, field], value: draft[role][field] });
      }
    }
  }
  return ops;
}
function resetOps() {
  return [
    { op: "unset", path: ["enabled"] },
    ...["planner", "executor"].flatMap((role) => ["provider", "model", "reasoningEffort"].map((field) => ({ op: "unset", path: [role, field] })))
  ];
}
function modelValue(provider, model) {
  return JSON.stringify([provider, model]);
}
function parseModelValue(value) {
  try {
    const parsed = JSON.parse(value);
    if (Array.isArray(parsed) && parsed.length === 2 && parsed.every((item) => typeof item === "string")) {
      return { provider: parsed[0], model: parsed[1] };
    }
  } catch {
  }
  return null;
}
function modelOptions(groups) {
  const options = [];
  for (const group of Array.isArray(groups) ? groups : []) {
    for (const model of Array.isArray(group.models) ? group.models : []) {
      options.push({ value: modelValue(group.id, model.id), label: `${model.name ?? model.id} \xB7 ${group.name ?? group.id}` });
    }
  }
  return options;
}
function findModel(groups, provider, model) {
  for (const group of Array.isArray(groups) ? groups : []) {
    if (group.id !== provider) continue;
    for (const item of Array.isArray(group.models) ? group.models : []) {
      if (item.id === model) return item;
    }
  }
  return void 0;
}
function effortOptions(model, autoLabel) {
  const options = [{ value: "", label: autoLabel }];
  for (const effort of Array.isArray(model?.reasoning?.efforts) ? model.reasoning.efforts : []) {
    options.push({ value: effort.id, label: effort.name ?? effort.id });
  }
  return options;
}

// src/client/model-fields.ts
var React = __toESM(require("react"), 1);

// src/client/styles.ts
var fieldStyle = { display: "flex", flexDirection: "column", gap: 4, marginBottom: 8 };
var labelStyle = { fontSize: 12.5, color: "var(--dsw-alias-label-secondary)" };
var noteStyle = { margin: "4px 0", fontSize: 12.5, color: "var(--dsw-alias-label-secondary)", lineHeight: 1.45 };
var hintStyle = { fontSize: 12.5, color: "var(--dsw-alias-label-secondary)" };
var warningStyle = { margin: "4px 0", fontSize: 12.5, color: "var(--dsw-alias-state-warn-primary, var(--dsw-alias-label-primary))", lineHeight: 1.4 };
var settingsRootStyle = { display: "flex", flexDirection: "column", gap: 8, padding: "8px 0" };
var sectionStyle = { display: "flex", flexDirection: "column", gap: 4, padding: "8px 0", borderTop: "1px solid var(--dsw-alias-border-l2)" };
var headingStyle = { margin: 0, fontSize: 13, fontWeight: 600, color: "var(--dsw-alias-label-primary)" };
var switchRowStyle = { display: "flex", alignItems: "center", gap: 10, padding: "4px 0" };
var inlineActionsStyle = { display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" };
var actionsStyle = { display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", paddingTop: 4 };

// src/client/model-fields.ts
var h = React.createElement;
function ModelRoleSection(props) {
  const {
    title,
    hint,
    value,
    options,
    selectedModel,
    catalogReady,
    missing,
    editable,
    labels,
    SearchableSelect: SearchableSelect2,
    Button: Button2,
    onModelValue,
    onClear,
    onEffort
  } = props;
  const selectedValue = value.provider !== "" && value.model !== "" ? modelValue(value.provider, value.model) : "";
  const hasEfforts = (selectedModel?.reasoning?.efforts?.length ?? 0) > 0;
  return h(
    "section",
    { style: sectionStyle },
    h("h4", { style: headingStyle }, title),
    h("p", { style: noteStyle }, hint),
    h(SearchableSelect2, {
      label: labels.modelLabel,
      value: selectedValue,
      options,
      onChange: (next) => {
        const parsed = parseModelValue(next);
        onModelValue(JSON.stringify([parsed?.provider ?? "", parsed?.model ?? ""]));
      },
      placeholder: labels.modelPlaceholder,
      searchLabel: labels.searchModels,
      clearLabel: labels.clearSearch,
      emptyMessage: labels.noModels,
      disabled: !editable || !catalogReady
    }),
    selectedValue === "" ? null : h(
      "div",
      { style: inlineActionsStyle },
      h(Button2, {
        type: "button",
        variant: "ghost",
        size: "sm",
        disabled: !editable,
        onClick: onClear
      }, labels.clearModel)
    ),
    missing ? h("p", { style: warningStyle, role: "status" }, labels.missingModel) : null,
    hasEfforts ? h(SearchableSelect2, {
      label: labels.effortLabel,
      value: value.reasoningEffort,
      options: effortOptions(selectedModel, labels.effortAuto),
      onChange: onEffort,
      placeholder: labels.effortAuto,
      searchLabel: labels.searchEfforts,
      clearLabel: labels.clearSearch,
      emptyMessage: labels.noEfforts,
      disabled: !editable
    }) : null
  );
}

// src/client/searchable-select.ts
var React2 = __toESM(require("react"), 1);
var h2 = React2.createElement;
function filterOptions(options, query) {
  const needle = String(query ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLocaleLowerCase();
  if (needle === "") return options;
  return options.filter((option) => String(option.label).normalize("NFD").replace(/[̀-ͯ]/g, "").toLocaleLowerCase().includes(needle));
}
function createSearchableSelect({ Button: Trigger, Menu: NativeMenu }) {
  function SearchableSelect2({ label, value, options, onChange, placeholder, searchLabel, clearLabel, emptyMessage, disabled }) {
    const [open, setOpen] = React2.useState(false);
    const [query, setQuery] = React2.useState("");
    const selected = options.find((option) => option.value === value);
    const items = filterOptions(options, query).map((option) => ({
      id: String(option.value),
      label: option.label,
      disabled: option.disabled === true
    }));
    const close = () => {
      setOpen(false);
      setQuery("");
    };
    const anchor = h2(Trigger, {
      type: "button",
      variant: "outline",
      size: "sm",
      "aria-label": label,
      "aria-haspopup": "menu",
      "aria-expanded": open,
      disabled,
      onClick: () => {
        if (open) close();
        else {
          setQuery("");
          setOpen(true);
        }
      },
      style: { width: "100%", minWidth: 180, justifyContent: "space-between" }
    }, selected === void 0 ? placeholder : selected.label);
    return h2(
      "div",
      { style: fieldStyle, "data-searchable-select": true },
      h2("span", { style: labelStyle }, label),
      h2(NativeMenu, {
        open,
        anchor,
        items,
        selectedId: selected === void 0 ? void 0 : String(selected.value),
        onSelect: (id) => {
          const next = options.find((option) => String(option.value) === id);
          if (next !== void 0) onChange(next.value);
          close();
        },
        onClose: close,
        search: { label: searchLabel, value: query, onChange: setQuery, clearLabel, emptyMessage },
        maxVisibleRows: 10,
        portal: false,
        align: "start",
        side: "bottom"
      })
    );
  }
  return SearchableSelect2;
}

// src/client/config-form.ts
var h3 = React3.createElement;
var CONFIG_ID = "plan-execution-models";
var SearchableSelect = createSearchableSelect({ Button: import_client.Button, Menu: import_client.Menu });
function readSnapshot(form) {
  if (form === void 0 || typeof form.getSnapshot !== "function") {
    return { status: "unavailable", value: void 0, revision: void 0, writable: false };
  }
  try {
    return form.getSnapshot();
  } catch {
    return { status: "unavailable", value: void 0, revision: void 0, writable: false };
  }
}
function catalogGroups(response) {
  if (response === null || typeof response !== "object") return [];
  const record = response;
  if (record.ok !== true) throw new Error("catalog");
  return Array.isArray(record.value?.groups) ? record.value.groups : [];
}
function ConfigForm({ ctx, loadCatalog }) {
  const forms = ctx.get("configForms");
  const form = typeof forms?.get === "function" ? forms.get(CONFIG_ID) : void 0;
  const t = ctx.locale.bind("planExecutionModels");
  const [snapshot, setSnapshot] = React3.useState(() => readSnapshot(form));
  const [draft, setDraft] = React3.useState(() => configFromValue(readSnapshot(form).value));
  const [status, setStatus] = React3.useState("idle");
  const [catalog, setCatalog] = React3.useState({ status: "loading", groups: [] });
  const [catalogTry, setCatalogTry] = React3.useState(0);
  const [tab, setTab] = React3.useState("models");
  React3.useEffect(() => {
    setSnapshot(readSnapshot(form));
    if (form === void 0 || typeof form.subscribe !== "function") return void 0;
    const unsubscribe = form.subscribe(() => setSnapshot(readSnapshot(form)));
    return typeof unsubscribe === "function" ? unsubscribe : void 0;
  }, [form]);
  const revision = snapshot.revision;
  React3.useEffect(() => {
    setDraft(configFromValue(snapshot.value));
    setStatus("idle");
  }, [revision]);
  React3.useEffect(() => {
    let alive = true;
    setCatalog((current) => ({ ...current, status: "loading" }));
    try {
      const pending = typeof loadCatalog === "function" ? loadCatalog() : void 0;
      if (pending === void 0 || pending === null || typeof pending.then !== "function") {
        throw new Error(t("unavailable"));
      }
      Promise.resolve(pending).then((response) => {
        if (!alive) return;
        setCatalog({ status: "ready", groups: catalogGroups(response) });
      }).catch(() => {
        if (alive) setCatalog({ status: "error", groups: [] });
      });
    } catch {
      if (alive) setCatalog({ status: "error", groups: [] });
    }
    return () => {
      alive = false;
    };
  }, [loadCatalog, catalogTry]);
  const syncStatus = snapshot.status;
  if (form === void 0 || syncStatus === "unavailable") {
    return h3("div", { style: settingsRootStyle, "data-plugin-settings": true }, h3("p", { style: noteStyle }, t("unavailable")));
  }
  if (syncStatus !== "ready") {
    return h3("div", { style: settingsRootStyle, "data-plugin-settings": true }, h3("p", { style: noteStyle }, t("loading")));
  }
  const editable = snapshot.writable === true && status !== "saving";
  const options = modelOptions(catalog.groups);
  const updateRole = (role, patch) => {
    setDraft((current) => ({ ...current, [role]: { ...current[role], ...patch } }));
    setStatus("idle");
  };
  const labels = {
    modelLabel: t("modelLabel"),
    modelPlaceholder: t("modelPlaceholder"),
    searchModels: t("searchModels"),
    noModels: t("noModels"),
    clearModel: t("clearModel"),
    missingModel: t("missingModel"),
    effortLabel: t("effortLabel"),
    effortAuto: t("effortAuto"),
    searchEfforts: t("searchEfforts"),
    noEfforts: t("noEfforts"),
    clearSearch: t("clearSearch")
  };
  const renderRole = (role, titleKey, hintKey) => {
    const value = draft[role];
    const selectedValue = value.provider !== "" && value.model !== "" ? JSON.stringify([value.provider, value.model]) : "";
    const selectedModel = findModel(catalog.groups, value.provider, value.model);
    const missing = selectedValue !== "" && catalog.status === "ready" && selectedModel === void 0;
    return h3(ModelRoleSection, {
      key: role,
      title: t(titleKey),
      hint: t(hintKey),
      value,
      options,
      selectedModel,
      catalogReady: catalog.status === "ready",
      missing,
      editable,
      labels,
      SearchableSelect,
      Button: import_client.Button,
      onModelValue: (encoded) => {
        const parsed = parseModelValue(encoded);
        updateRole(role, { provider: parsed?.provider ?? "", model: parsed?.model ?? "", reasoningEffort: "" });
      },
      onClear: () => updateRole(role, { provider: "", model: "", reasoningEffort: "" }),
      onEffort: (effort) => updateRole(role, { reasoningEffort: effort })
    });
  };
  const incomplete = ["planner", "executor"].some((role) => draft[role].provider === "" || draft[role].model === "");
  const statusText = status === "saving" ? t("saving") : status === "saved" ? t("saved") : status === "refused" ? t("refused") : status === "failed" ? t("failed") : configOps(snapshot.value, draft).length > 0 ? t("dirty") : "";
  const save = () => {
    const ops = configOps(snapshot.value, draft);
    if (ops.length === 0) return;
    setStatus("saving");
    Promise.resolve(form.mutate(ops, snapshot.revision)).then(
      (accepted) => setStatus(accepted === false ? "refused" : "saved"),
      () => setStatus("failed")
    );
  };
  const reset = () => {
    setStatus("saving");
    Promise.resolve(form.mutate(resetOps(), snapshot.revision)).then(
      (accepted) => {
        setDraft(emptyConfig());
        setStatus(accepted === false ? "refused" : "saved");
      },
      () => setStatus("failed")
    );
  };
  const tabItems = [
    { value: "models", label: t("tabModels"), id: "plan-execution-tab-models", panelId: "plan-execution-panel-models" },
    { value: "options", label: t("tabOptions"), id: "plan-execution-tab-options", panelId: "plan-execution-panel-options" }
  ];
  const modelsPanel = h3(
    "div",
    {
      role: "tabpanel",
      id: "plan-execution-panel-models",
      "aria-labelledby": "plan-execution-tab-models"
    },
    incomplete ? h3("p", { style: warningStyle, role: "status" }, t("incomplete")) : null,
    renderRole("planner", "plannerTitle", "plannerHint"),
    renderRole("executor", "executorTitle", "executorHint"),
    catalog.status === "error" ? h3(
      "div",
      { style: inlineActionsStyle },
      h3("span", { style: warningStyle }, t("catalogError")),
      h3(import_client.Button, { type: "button", variant: "outline", size: "sm", onClick: () => setCatalogTry((v) => v + 1) }, t("retry"))
    ) : null
  );
  const optionsPanel = h3(
    "div",
    {
      role: "tabpanel",
      id: "plan-execution-panel-options",
      "aria-labelledby": "plan-execution-tab-options"
    },
    h3(
      "div",
      { style: switchRowStyle },
      h3(import_client.Switch, {
        checked: draft.enabled,
        onChange: (next) => {
          setDraft((current) => ({ ...current, enabled: next }));
          setStatus("idle");
        },
        label: t("enabledLabel"),
        disabled: !editable
      }),
      h3("span", { style: hintStyle }, t("enabledHint"))
    )
  );
  return h3(
    "div",
    { style: settingsRootStyle, "data-plugin-settings": true, "data-config-status": "ready" },
    h3("p", { style: noteStyle }, t("intro")),
    h3(import_client.SegmentedTabs, {
      items: tabItems,
      value: tab,
      onChange: (next) => setTab(next),
      label: t("tabsLabel")
    }),
    tab === "models" ? modelsPanel : optionsPanel,
    h3("p", { style: noteStyle }, t("manualNote")),
    h3("p", { style: noteStyle }, t("subagentNote")),
    snapshot.writable === true ? null : h3("p", { style: noteStyle }, t("readOnly")),
    h3(
      "div",
      { style: actionsStyle },
      h3(import_client.Button, { type: "button", variant: "primary", size: "sm", disabled: !editable, onClick: save }, t("save")),
      h3(import_client.Button, { type: "button", variant: "outline", size: "sm", disabled: !editable, onClick: reset }, t("reset")),
      h3("span", { style: noteStyle, role: "status" }, statusText)
    )
  );
}

// src/client/locales.ts
var en = {
  intro: "Choose the model that plans and the model that executes. Both must be selected before the plugin changes anything.",
  tabModels: "Models",
  tabOptions: "Options",
  tabsLabel: "Plan and execution model settings",
  enabledLabel: "Use the plan and execution models",
  enabledHint: "Off, the plugin leaves every session with its current model.",
  plannerTitle: "Model that plans",
  plannerHint: "Used while Plan mode is active or approved for the next step.",
  executorTitle: "Model that executes",
  executorHint: "Used only to carry out an approved plan, starting with the step right after approval. Ordinary messages outside Plan mode keep the conversation model. When that reply ends, the conversation returns to the default model.",
  modelLabel: "Model",
  modelPlaceholder: "Choose a model",
  effortLabel: "Reasoning effort",
  effortAuto: "Model default",
  searchModels: "Search models",
  searchEfforts: "Search efforts",
  noModels: "No model found.",
  noEfforts: "No effort found.",
  clearSearch: "Clear search",
  clearModel: "Clear model",
  missingModel: "The saved model is not in the current catalog. Choose another or clear it.",
  incomplete: "Complete both models for the plugin to act.",
  catalogError: "Could not load the model catalog.",
  retry: "Try again",
  save: "Save",
  reset: "Restore defaults",
  saving: "Saving",
  saved: "Saved.",
  refused: "Save refused.",
  failed: "Save failed.",
  dirty: "Unsaved changes.",
  loading: "Loading...",
  unavailable: "Configuration unavailable.",
  readOnly: "This profile is read-only.",
  manualNote: "A manual model choice in this conversation becomes its default. During an approved plan execution it applies for the rest of that reply and is the default restored afterwards. In Plan mode it holds until the next mode change.",
  subagentNote: "Subagents keep their own chosen model."
};
var pt = {
  intro: "Escolha o modelo que planeja e o modelo que executa. Os dois precisam estar escolhidos para o plugin mudar algo.",
  tabModels: "Modelos",
  tabOptions: "Op\xE7\xF5es",
  tabsLabel: "Ajustes dos modelos de planejar e executar",
  enabledLabel: "Usar os modelos de planejar e executar",
  enabledHint: "Desligado, o plugin deixa cada conversa com o modelo que ela j\xE1 usa.",
  plannerTitle: "Modelo que planeja",
  plannerHint: "Usado enquanto o modo Plano est\xE1 ativo ou aprovado para o pr\xF3ximo passo.",
  executorTitle: "Modelo que executa",
  executorHint: "Usado s\xF3 para executar um plano aprovado, a partir do passo seguinte \xE0 aprova\xE7\xE3o. Mensagens normais fora do modo Plano mant\xEAm o modelo da conversa. Quando essa resposta termina, a conversa volta ao modelo padr\xE3o.",
  modelLabel: "Modelo",
  modelPlaceholder: "Escolher modelo",
  effortLabel: "N\xEDvel de racioc\xEDnio",
  effortAuto: "Padr\xE3o do modelo",
  searchModels: "Pesquisar modelos",
  searchEfforts: "Pesquisar n\xEDveis",
  noModels: "Nenhum modelo encontrado.",
  noEfforts: "Nenhum n\xEDvel encontrado.",
  clearSearch: "Limpar busca",
  clearModel: "Limpar modelo",
  missingModel: "O modelo salvo n\xE3o est\xE1 no cat\xE1logo atual. Escolha outro ou limpe.",
  incomplete: "Escolha os dois modelos para o plugin agir.",
  catalogError: "N\xE3o foi poss\xEDvel carregar o cat\xE1logo de modelos.",
  retry: "Tentar de novo",
  save: "Salvar",
  reset: "Restaurar padr\xF5es",
  saving: "Salvando",
  saved: "Salvo.",
  refused: "Grava\xE7\xE3o recusada.",
  failed: "Falha ao salvar.",
  dirty: "Altera\xE7\xF5es n\xE3o salvas.",
  loading: "Carregando...",
  unavailable: "Configura\xE7\xE3o indispon\xEDvel.",
  readOnly: "Este perfil \xE9 somente leitura.",
  manualNote: "Uma escolha manual de modelo nesta conversa vira o padr\xE3o dela. Durante a execu\xE7\xE3o de um plano aprovado, vale pelo resto da resposta atual e \xE9 o padr\xE3o restaurado depois. No modo Plano, vale at\xE9 a pr\xF3xima mudan\xE7a de modo.",
  subagentNote: "Subagentes continuam com o modelo pr\xF3prio deles."
};
var es = {
  intro: "Elige el modelo que planifica y el modelo que ejecuta. Ambos deben estar elegidos para que el plugin cambie algo.",
  tabModels: "Modelos",
  tabOptions: "Opciones",
  tabsLabel: "Ajustes de los modelos de planificar y ejecutar",
  enabledLabel: "Usar los modelos de planificar y ejecutar",
  enabledHint: "Apagado, el plugin deja cada sesi\xF3n con su modelo actual.",
  plannerTitle: "Modelo que planifica",
  plannerHint: "Se usa mientras el modo Plan est\xE1 activo o aprobado para el siguiente paso.",
  executorTitle: "Modelo que ejecuta",
  executorHint: "Se usa solo para ejecutar un plan aprobado, desde el paso siguiente a la aprobaci\xF3n. Los mensajes normales fuera del modo Plan mantienen el modelo de la conversaci\xF3n. Cuando esa respuesta termina, la conversaci\xF3n vuelve al modelo predeterminado.",
  modelLabel: "Modelo",
  modelPlaceholder: "Elegir modelo",
  effortLabel: "Nivel de razonamiento",
  effortAuto: "Predeterminado del modelo",
  searchModels: "Buscar modelos",
  searchEfforts: "Buscar niveles",
  noModels: "No se encontr\xF3 ning\xFAn modelo.",
  noEfforts: "No se encontr\xF3 ning\xFAn nivel.",
  clearSearch: "Borrar b\xFAsqueda",
  clearModel: "Limpiar modelo",
  missingModel: "El modelo guardado no est\xE1 en el cat\xE1logo actual. Elige otro o l\xEDmpialo.",
  incomplete: "Elige los dos modelos para que el plugin act\xFAe.",
  catalogError: "No se pudo cargar el cat\xE1logo de modelos.",
  retry: "Intentar de nuevo",
  save: "Guardar",
  reset: "Restaurar valores",
  saving: "Guardando",
  saved: "Guardado.",
  refused: "Grabaci\xF3n rechazada.",
  failed: "Error al guardar.",
  dirty: "Cambios sin guardar.",
  loading: "Cargando...",
  unavailable: "Configuraci\xF3n no disponible.",
  readOnly: "Este perfil es de solo lectura.",
  manualNote: "Una elecci\xF3n manual de modelo en esta conversaci\xF3n se convierte en su predeterminado. Durante la ejecuci\xF3n de un plan aprobado, vale por el resto de la respuesta actual y es el predeterminado que se restaura despu\xE9s. En el modo Plan, vale hasta el pr\xF3ximo cambio de modo.",
  subagentNote: "Los subagentes conservan su propio modelo."
};
var zh = {
  intro: "\u9009\u62E9\u8D1F\u8D23\u89C4\u5212\u7684\u6A21\u578B\u548C\u8D1F\u8D23\u6267\u884C\u7684\u6A21\u578B\u3002\u4E24\u8005\u90FD\u9009\u597D\u540E\uFF0C\u63D2\u4EF6\u624D\u4F1A\u6539\u53D8\u6A21\u578B\u3002",
  tabModels: "\u6A21\u578B",
  tabOptions: "\u9009\u9879",
  tabsLabel: "\u89C4\u5212\u4E0E\u6267\u884C\u6A21\u578B\u8BBE\u7F6E",
  enabledLabel: "\u542F\u7528\u89C4\u5212\u6A21\u578B\u548C\u6267\u884C\u6A21\u578B",
  enabledHint: "\u5173\u95ED\u540E\uFF0C\u63D2\u4EF6\u4E0D\u4F1A\u6539\u52A8\u4EFB\u4F55\u4F1A\u8BDD\u7684\u5F53\u524D\u6A21\u578B\u3002",
  plannerTitle: "\u89C4\u5212\u6A21\u578B",
  plannerHint: "\u8BA1\u5212\u6A21\u5F0F\u6FC0\u6D3B\u671F\u95F4\u4F7F\u7528\uFF0C\u6216\u6279\u51C6\u540E\u7528\u4E8E\u4E0B\u4E00\u6B65\u3002",
  executorTitle: "\u6267\u884C\u6A21\u578B",
  executorHint: "\u4EC5\u5728\u6279\u51C6\u7684\u8BA1\u5212\u6267\u884C\u65F6\u4F7F\u7528\uFF0C\u4ECE\u6279\u51C6\u540E\u7684\u4E0B\u4E00\u6B65\u5F00\u59CB\u3002\u8BA1\u5212\u6A21\u5F0F\u4E4B\u5916\u7684\u666E\u901A\u6D88\u606F\u4FDD\u6301\u5BF9\u8BDD\u5F53\u524D\u6A21\u578B\u3002\u8BE5\u56DE\u590D\u7ED3\u675F\u540E\uFF0C\u5BF9\u8BDD\u4F1A\u5207\u56DE\u9ED8\u8BA4\u6A21\u578B\u3002",
  modelLabel: "\u6A21\u578B",
  modelPlaceholder: "\u9009\u62E9\u6A21\u578B",
  effortLabel: "\u63A8\u7406\u5F3A\u5EA6",
  effortAuto: "\u6A21\u578B\u9ED8\u8BA4",
  searchModels: "\u641C\u7D22\u6A21\u578B",
  searchEfforts: "\u641C\u7D22\u5F3A\u5EA6",
  noModels: "\u672A\u627E\u5230\u6A21\u578B\u3002",
  noEfforts: "\u672A\u627E\u5230\u5F3A\u5EA6\u3002",
  clearSearch: "\u6E05\u9664\u641C\u7D22",
  clearModel: "\u6E05\u9664\u6A21\u578B",
  missingModel: "\u4FDD\u5B58\u7684\u6A21\u578B\u4E0D\u5728\u5F53\u524D\u76EE\u5F55\u4E2D\u3002\u8BF7\u53E6\u9009\u6216\u6E05\u9664\u3002",
  incomplete: "\u8BF7\u628A\u4E24\u4E2A\u6A21\u578B\u90FD\u9009\u597D\uFF0C\u63D2\u4EF6\u624D\u4F1A\u751F\u6548\u3002",
  catalogError: "\u65E0\u6CD5\u52A0\u8F7D\u6A21\u578B\u76EE\u5F55\u3002",
  retry: "\u91CD\u8BD5",
  save: "\u4FDD\u5B58",
  reset: "\u6062\u590D\u9ED8\u8BA4",
  saving: "\u6B63\u5728\u4FDD\u5B58",
  saved: "\u5DF2\u4FDD\u5B58\u3002",
  refused: "\u4FDD\u5B58\u88AB\u62D2\u7EDD\u3002",
  failed: "\u4FDD\u5B58\u5931\u8D25\u3002",
  dirty: "\u6709\u672A\u4FDD\u5B58\u7684\u66F4\u6539\u3002",
  loading: "\u6B63\u5728\u52A0\u8F7D...",
  unavailable: "\u914D\u7F6E\u4E0D\u53EF\u7528\u3002",
  readOnly: "\u6B64\u914D\u7F6E\u6587\u4EF6\u4E3A\u53EA\u8BFB\u3002",
  manualNote: "\u5BF9\u8BDD\u4E2D\u7684\u624B\u52A8\u6A21\u578B\u9009\u62E9\u4F1A\u6210\u4E3A\u8BE5\u5BF9\u8BDD\u7684\u9ED8\u8BA4\u6A21\u578B\u3002\u5728\u5DF2\u6279\u51C6\u8BA1\u5212\u7684\u6267\u884C\u671F\u95F4\uFF0C\u5B83\u5728\u5F53\u524D\u56DE\u590D\u5269\u4F59\u65F6\u95F4\u5185\u6709\u6548\uFF0C\u4E4B\u540E\u6062\u590D\u4E3A\u9ED8\u8BA4\u3002\u5728\u8BA1\u5212\u6A21\u5F0F\u4E2D\uFF0C\u5B83\u4F1A\u4FDD\u7559\u5230\u4E0B\u4E00\u6B21\u6A21\u5F0F\u53D8\u5316\u3002",
  subagentNote: "\u5B50\u4EE3\u7406\u4FDD\u7559\u5404\u81EA\u9009\u62E9\u7684\u6A21\u578B\u3002"
};
var dictionaries = { en, pt, es, zh };

// src/client/metadata.ts
var FIELDS = [
  { key: "enabled", path: ["enabled"], kind: "boolean", unit: null, category: "options", labelKey: "enabledLabel", defaultValue: true },
  { key: "plannerProvider", path: ["planner", "provider"], kind: "model", unit: null, category: "models", labelKey: "modelLabel" },
  { key: "plannerModel", path: ["planner", "model"], kind: "model", unit: null, category: "models", labelKey: "modelLabel" },
  { key: "plannerReasoningEffort", path: ["planner", "reasoningEffort"], kind: "model", unit: null, category: "models", labelKey: "effortLabel" },
  { key: "executorProvider", path: ["executor", "provider"], kind: "model", unit: null, category: "models", labelKey: "modelLabel" },
  { key: "executorModel", path: ["executor", "model"], kind: "model", unit: null, category: "models", labelKey: "modelLabel" },
  { key: "executorReasoningEffort", path: ["executor", "reasoningEffort"], kind: "model", unit: null, category: "models", labelKey: "effortLabel" }
];
var TABS = [
  { value: "models", labelKey: "tabModels" },
  { value: "options", labelKey: "tabOptions" }
];
var SECTIONS = [
  { key: "planner", labelKey: "plannerTitle" },
  { key: "executor", labelKey: "executorTitle" }
];

// src/client/entry.ts
var NS = "planExecutionModels";
var PACKAGE_NAME = "dsh-plan-execution-models";
var inject = ["slots", "locale", "remote", "remote.models"];
function apply(ctx) {
  ctx.effect?.(() => ctx.locale.register(NS, dictionaries), "plan-execution-models: dicion\xE1rios");
  const loadCatalog = () => ctx.remote?.models?.catalog();
  const slots = ctx.slots;
  slots?.inject?.("plugins.bundle.config", () => {
    slots.register?.({
      name: "plugins.bundle.config",
      key: PACKAGE_NAME,
      locale: NS,
      inject: () => ({ ctx, loadCatalog })
    }, ConfigForm);
  });
}
var helpers = {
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
  filterOptions
};

    })(module, exports, require);
    return { ...module.exports };
  },
});
