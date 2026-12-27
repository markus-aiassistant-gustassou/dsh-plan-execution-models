/**
 * Estilos locais do formulário de configuração.
 *
 * Somente tokens de tema do DSH são usados, para a página acompanhar o
 * tema claro ou escuro sem cores fixas.
 *
 * @module dsh-plan-execution-models/client/styles
 */

/** Estilo de um campo com rótulo acima do controle. */
export const fieldStyle = { display: 'flex', flexDirection: 'column', gap: 4, marginBottom: 8 } as const;

/** Estilo do rótulo de um campo. */
export const labelStyle = { fontSize: 12.5, color: 'var(--dsw-alias-label-secondary)' } as const;

/** Estilo de nota explicativa. */
export const noteStyle = { margin: '4px 0', fontSize: 12.5, color: 'var(--dsw-alias-label-secondary)', lineHeight: 1.45 } as const;

/** Estilo de dica ao lado de um controle. */
export const hintStyle = { fontSize: 12.5, color: 'var(--dsw-alias-label-secondary)' } as const;

/** Estilo de aviso. */
export const warningStyle = { margin: '4px 0', fontSize: 12.5, color: 'var(--dsw-alias-state-warn-primary, var(--dsw-alias-label-primary))', lineHeight: 1.4 } as const;

/** Estilo da raiz da página de configuração. */
export const settingsRootStyle = { display: 'flex', flexDirection: 'column', gap: 8, padding: '8px 0' } as const;

/** Estilo de uma seção de papel. */
export const sectionStyle = { display: 'flex', flexDirection: 'column', gap: 4, padding: '8px 0', borderTop: '1px solid var(--dsw-alias-border-l2)' } as const;

/** Estilo do título de uma seção. */
export const headingStyle = { margin: 0, fontSize: 13, fontWeight: 600, color: 'var(--dsw-alias-label-primary)' } as const;

/** Estilo da linha do interruptor. */
export const switchRowStyle = { display: 'flex', alignItems: 'center', gap: 10, padding: '4px 0' } as const;

/** Estilo de ações em linha. */
export const inlineActionsStyle = { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' } as const;

/** Estilo da linha de salvar e restaurar. */
export const actionsStyle = { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', paddingTop: 4 } as const;
