/**
 * Dicionários do formulário de configuração nos quatro idiomas do DSH.
 *
 * O DSH usa exatamente `en`, `pt`, `es` e `zh` como identificadores.
 *
 * @module dsh-plan-execution-models/client/locales
 */

const en = {
  intro: 'Choose the model that plans and the model that executes. Both must be selected before the plugin changes anything.',
  tabModels: 'Models',
  tabOptions: 'Options',
  tabsLabel: 'Plan and execution model settings',
  enabledLabel: 'Use the plan and execution models',
  enabledHint: 'Off, the plugin leaves every session with its current model.',
  plannerTitle: 'Model that plans', plannerHint: 'Used while Plan mode is active or approved for the next step.',
  executorTitle: 'Model that executes', executorHint: 'Used only to carry out an approved plan, starting with the step right after approval. Ordinary messages outside Plan mode keep the conversation model. When that reply ends, the conversation returns to the default model.',
  modelLabel: 'Model', modelPlaceholder: 'Choose a model', effortLabel: 'Reasoning effort', effortAuto: 'Model default',
  searchModels: 'Search models', searchEfforts: 'Search efforts', noModels: 'No model found.', noEfforts: 'No effort found.',
  clearSearch: 'Clear search',
  clearModel: 'Clear model', missingModel: 'The saved model is not in the current catalog. Choose another or clear it.',
  incomplete: 'Complete both models for the plugin to act.', catalogError: 'Could not load the model catalog.', retry: 'Try again',
  save: 'Save', reset: 'Restore defaults', saving: 'Saving', saved: 'Saved.', refused: 'Save refused.', failed: 'Save failed.',
  dirty: 'Unsaved changes.', loading: 'Loading...', unavailable: 'Configuration unavailable.', readOnly: 'This profile is read-only.',
  manualNote: 'A manual model choice in this conversation becomes its default. During an approved plan execution it applies for the rest of that reply and is the default restored afterwards. In Plan mode it holds until the next mode change.',
  subagentNote: 'Subagents keep their own chosen model.',
};

const pt = {
  intro: 'Escolha o modelo que planeja e o modelo que executa. Os dois precisam estar escolhidos para o plugin mudar algo.',
  tabModels: 'Modelos',
  tabOptions: 'Opções',
  tabsLabel: 'Ajustes dos modelos de planejar e executar',
  enabledLabel: 'Usar os modelos de planejar e executar',
  enabledHint: 'Desligado, o plugin deixa cada conversa com o modelo que ela já usa.',
  plannerTitle: 'Modelo que planeja', plannerHint: 'Usado enquanto o modo Plano está ativo ou aprovado para o próximo passo.',
  executorTitle: 'Modelo que executa', executorHint: 'Usado só para executar um plano aprovado, a partir do passo seguinte à aprovação. Mensagens normais fora do modo Plano mantêm o modelo da conversa. Quando essa resposta termina, a conversa volta ao modelo padrão.',
  modelLabel: 'Modelo', modelPlaceholder: 'Escolher modelo', effortLabel: 'Nível de raciocínio', effortAuto: 'Padrão do modelo',
  searchModels: 'Pesquisar modelos', searchEfforts: 'Pesquisar níveis', noModels: 'Nenhum modelo encontrado.', noEfforts: 'Nenhum nível encontrado.',
  clearSearch: 'Limpar busca',
  clearModel: 'Limpar modelo', missingModel: 'O modelo salvo não está no catálogo atual. Escolha outro ou limpe.',
  incomplete: 'Escolha os dois modelos para o plugin agir.', catalogError: 'Não foi possível carregar o catálogo de modelos.', retry: 'Tentar de novo',
  save: 'Salvar', reset: 'Restaurar padrões', saving: 'Salvando', saved: 'Salvo.', refused: 'Gravação recusada.', failed: 'Falha ao salvar.',
  dirty: 'Alterações não salvas.', loading: 'Carregando...', unavailable: 'Configuração indisponível.', readOnly: 'Este perfil é somente leitura.',
  manualNote: 'Uma escolha manual de modelo nesta conversa vira o padrão dela. Durante a execução de um plano aprovado, vale pelo resto da resposta atual e é o padrão restaurado depois. No modo Plano, vale até a próxima mudança de modo.',
  subagentNote: 'Subagentes continuam com o modelo próprio deles.',
};

const es = {
  intro: 'Elige el modelo que planifica y el modelo que ejecuta. Ambos deben estar elegidos para que el plugin cambie algo.',
  tabModels: 'Modelos',
  tabOptions: 'Opciones',
  tabsLabel: 'Ajustes de los modelos de planificar y ejecutar',
  enabledLabel: 'Usar los modelos de planificar y ejecutar',
  enabledHint: 'Apagado, el plugin deja cada sesión con su modelo actual.',
  plannerTitle: 'Modelo que planifica', plannerHint: 'Se usa mientras el modo Plan está activo o aprobado para el siguiente paso.',
  executorTitle: 'Modelo que ejecuta', executorHint: 'Se usa solo para ejecutar un plan aprobado, desde el paso siguiente a la aprobación. Los mensajes normales fuera del modo Plan mantienen el modelo de la conversación. Cuando esa respuesta termina, la conversación vuelve al modelo predeterminado.',
  modelLabel: 'Modelo', modelPlaceholder: 'Elegir modelo', effortLabel: 'Nivel de razonamiento', effortAuto: 'Predeterminado del modelo',
  searchModels: 'Buscar modelos', searchEfforts: 'Buscar niveles', noModels: 'No se encontró ningún modelo.', noEfforts: 'No se encontró ningún nivel.',
  clearSearch: 'Borrar búsqueda',
  clearModel: 'Limpiar modelo', missingModel: 'El modelo guardado no está en el catálogo actual. Elige otro o límpialo.',
  incomplete: 'Elige los dos modelos para que el plugin actúe.', catalogError: 'No se pudo cargar el catálogo de modelos.', retry: 'Intentar de nuevo',
  save: 'Guardar', reset: 'Restaurar valores', saving: 'Guardando', saved: 'Guardado.', refused: 'Grabación rechazada.', failed: 'Error al guardar.',
  dirty: 'Cambios sin guardar.', loading: 'Cargando...', unavailable: 'Configuración no disponible.', readOnly: 'Este perfil es de solo lectura.',
  manualNote: 'Una elección manual de modelo en esta conversación se convierte en su predeterminado. Durante la ejecución de un plan aprobado, vale por el resto de la respuesta actual y es el predeterminado que se restaura después. En el modo Plan, vale hasta el próximo cambio de modo.',
  subagentNote: 'Los subagentes conservan su propio modelo.',
};

const zh = {
  intro: '选择负责规划的模型和负责执行的模型。两者都选好后，插件才会改变模型。',
  tabModels: '模型',
  tabOptions: '选项',
  tabsLabel: '规划与执行模型设置',
  enabledLabel: '启用规划模型和执行模型',
  enabledHint: '关闭后，插件不会改动任何会话的当前模型。',
  plannerTitle: '规划模型', plannerHint: '计划模式激活期间使用，或批准后用于下一步。',
  executorTitle: '执行模型', executorHint: '仅在批准的计划执行时使用，从批准后的下一步开始。计划模式之外的普通消息保持对话当前模型。该回复结束后，对话会切回默认模型。',
  modelLabel: '模型', modelPlaceholder: '选择模型', effortLabel: '推理强度', effortAuto: '模型默认',
  searchModels: '搜索模型', searchEfforts: '搜索强度', noModels: '未找到模型。', noEfforts: '未找到强度。',
  clearSearch: '清除搜索',
  clearModel: '清除模型', missingModel: '保存的模型不在当前目录中。请另选或清除。',
  incomplete: '请把两个模型都选好，插件才会生效。', catalogError: '无法加载模型目录。', retry: '重试',
  save: '保存', reset: '恢复默认', saving: '正在保存', saved: '已保存。', refused: '保存被拒绝。', failed: '保存失败。',
  dirty: '有未保存的更改。', loading: '正在加载...', unavailable: '配置不可用。', readOnly: '此配置文件为只读。',
  manualNote: '对话中的手动模型选择会成为该对话的默认模型。在已批准计划的执行期间，它在当前回复剩余时间内有效，之后恢复为默认。在计划模式中，它会保留到下一次模式变化。',
  subagentNote: '子代理保留各自选择的模型。',
};

/** Dicionários registrados no namespace do cliente. */
export const dictionaries = { en, pt, es, zh };
