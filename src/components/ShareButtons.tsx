import { useState } from 'react'
import { Mail, Share2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'
import {
  APP_TITLE,
  APP_URL,
  copyAppLink,
  gmailComposeUrl,
  isFileContext,
  isTouchPrimaryDevice,
} from '@/lib/shareApp'

const button3D =
  'h-11 px-4 text-sm font-medium gap-2 rounded-xl border-border bg-gradient-to-b from-card to-muted text-foreground/90 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.8),0_4px_0_0_rgba(0,0,0,0.16),0_7px_10px_-3px_rgba(0,0,0,0.30)] hover:from-muted hover:to-muted/70 hover:text-foreground active:translate-y-[3px] active:from-muted active:to-muted/80 active:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.5),0_1px_0_0_rgba(0,0,0,0.16),0_2px_3px_-2px_rgba(0,0,0,0.30)] motion-safe:transition-[transform,box-shadow] touch-manipulation focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-auto disabled:cursor-not-allowed disabled:opacity-50 disabled:translate-y-0 disabled:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.8),0_2px_0_0_rgba(0,0,0,0.10)] disabled:hover:from-card disabled:hover:to-muted disabled:hover:text-foreground/90 disabled:active:translate-y-0 disabled:active:from-card disabled:active:to-muted'

/**
 * Botões discretos de compartilhamento no rodapé do app (sempre visíveis):
 * - "Enviar por e-mail (Gmail)": abre a Nova mensagem do Gmail Web em nova aba
 *   (nunca mailto:). Desabilitado em toque (iPhone/Android), onde o Gmail Web
 *   descarta os parâmetros; habilitado em file://.
 * - "Compartilhar": folha nativa (navigator.share); plano B = copiar o link +
 *   aviso "Link copiado". Desabilitado em file:// (sem folha nativa sem HTTPS).
 */
export function ShareButtons() {
  const [sharing, setSharing] = useState(false)
  // Ambiente detectado uma vez ao montar.
  const [fileContext] = useState(() => isFileContext())
  const [touchDevice] = useState(() => isTouchPrimaryDevice())
  const gmailDisabled = touchDevice && !fileContext
  const shareDisabled = fileContext || sharing

  const openGmail = () => {
    window.open(gmailComposeUrl(), '_blank', 'noopener,noreferrer')
    toast.success('Nova mensagem do Gmail aberta em nova aba')
  }

  const shareApp = async () => {
    if (sharing) return
    setSharing(true)
    try {
      if (typeof navigator.share === 'function') {
        await navigator.share({ title: APP_TITLE, url: APP_URL })
        return // folha nativa aberta/fechada pelo usuário — nada a anunciar
      }
      // Sem navigator.share (desktop): plano B — copiar o link.
      const copied = await copyAppLink()
      if (copied) {
        toast.success('Link copiado')
      } else {
        toast.error('Não foi possível copiar o link', {
          description: APP_URL,
          duration: 8000,
        })
      }
    } catch (err) {
      const name = (err as { name?: string })?.name ?? ''
      // AbortError = usuário fechou a folha nativa — ignorar.
      if (name === 'AbortError') return
      // Falha do compartilhamento nativo: tentar copiar como plano B.
      const copied = await copyAppLink()
      if (copied) {
        toast.success('Link copiado')
      } else {
        toast.error('Não foi possível compartilhar o link')
      }
    } finally {
      setSharing(false)
    }
  }

  return (
    <div className="flex flex-wrap items-center justify-center gap-2.5">
      <Button
        type="button"
        variant="outline"
        onClick={openGmail}
        disabled={gmailDisabled}
        className={button3D}
      >
        <Mail className="h-4 w-4" aria-hidden="true" />
        Enviar por e-mail (Gmail)
        <span className="sr-only">(abre em nova aba)</span>
      </Button>
      <Button
        type="button"
        variant="outline"
        onClick={shareApp}
        disabled={shareDisabled}
        className={button3D}
      >
        <Share2 className="h-4 w-4" aria-hidden="true" />
        Compartilhar
      </Button>
    </div>
  )
}
