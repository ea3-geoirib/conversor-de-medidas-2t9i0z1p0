/**
 * Compartilhar o app — link de produção e abertura de canais.
 * Nenhuma IA, nenhuma chamada de rede além da abertura da aba do Gmail
 * e do navigator.share feita pelos próprios botões.
 * NUNCA mailto: nem Outlook (proibição permanente do usuário).
 */

/** Link de produção do app — atualizar aqui se a hospedagem mudar. */
export const APP_URL = 'https://conversor-de-medidas-b141b.goskip.app'

/** Assunto fixo da mensagem / folha nativa. */
export const APP_TITLE = 'Conversor de Medidas'

/**
 * URL determinística do Gmail Web ("Nova mensagem"), com su e body codificados
 * com encodeURIComponent. Abre em nova aba; funciona também via file://.
 */
export function gmailComposeUrl(): string {
  const subject = encodeURIComponent(APP_TITLE)
  const body = encodeURIComponent(APP_URL)
  return `https://mail.google.com/mail/?view=cm&fs=1&su=${subject}&body=${body}`
}

/**
 * Plano B do botão Compartilhar: copia o link para a área de transferência.
 * Retorna true quando a cópia foi confirmada.
 */
export async function copyAppLink(): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(APP_URL)
    return true
  } catch {
    // Fallback sem permissão de clipboard: seleção temporária + execCommand.
    const textarea = document.createElement('textarea')
    textarea.value = APP_URL
    textarea.setAttribute('readonly', '')
    textarea.style.position = 'fixed'
    textarea.style.opacity = '0'
    document.body.appendChild(textarea)
    textarea.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(textarea)
    return ok
  }
}
