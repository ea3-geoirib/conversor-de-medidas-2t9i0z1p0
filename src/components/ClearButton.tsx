import { RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface ClearButtonProps {
  label: string
  ariaLabel: string
  onClick: () => void
}

/**
 * Botão de zerar/limpar usado em todas as seções: estilo neutro com leve relevo 3D,
 * alvo de toque de 44px (h-11) e feedback de pressionar sem animação para quem prefere menos movimento.
 */
export function ClearButton({ label, ariaLabel, onClick }: ClearButtonProps) {
  return (
    <Button
      type="button"
      variant="outline"
      onClick={onClick}
      aria-label={ariaLabel}
      className="h-11 px-4 text-sm font-medium gap-2 rounded-xl bg-card text-foreground/85 border-border/80 shadow-[0_2px_0_0_rgba(0,0,0,0.10),0_4px_8px_-4px_rgba(0,0,0,0.22)] hover:bg-muted hover:text-foreground active:translate-y-px active:shadow-[0_1px_0_0_rgba(0,0,0,0.10)] motion-safe:transition-[transform,box-shadow,background-color] touch-manipulation"
    >
      <RotateCcw className="h-4 w-4" aria-hidden="true" />
      {label}
    </Button>
  )
}
