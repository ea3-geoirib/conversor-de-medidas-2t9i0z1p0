import { RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface ClearButtonProps {
  label: string
  ariaLabel: string
  onClick: () => void
}

/**
 * Botão de zerar usado em todas as seções: estilo neutro com relevo 3D (gradiente,
 * borda inferior e sombra projetada) que afunda ao ser pressionado. Alvo de toque de 44px (h-11).
 * A transição de afundar é desligada para quem prefere menos movimento (motion-safe).
 */
export function ClearButton({ label, ariaLabel, onClick }: ClearButtonProps) {
  return (
    <Button
      type="button"
      variant="outline"
      onClick={onClick}
      aria-label={ariaLabel}
      className="h-11 px-4 text-sm font-medium gap-2 rounded-xl border-border bg-gradient-to-b from-card to-muted text-foreground/90 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.8),0_4px_0_0_rgba(0,0,0,0.16),0_7px_10px_-3px_rgba(0,0,0,0.30)] hover:from-muted hover:to-muted/70 hover:text-foreground active:translate-y-[3px] active:from-muted active:to-muted/80 active:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.5),0_1px_0_0_rgba(0,0,0,0.16),0_2px_3px_-2px_rgba(0,0,0,0.30)] motion-safe:transition-[transform,box-shadow] touch-manipulation"
    >
      <RotateCcw className="h-4 w-4" aria-hidden="true" />
      {label}
    </Button>
  )
}
