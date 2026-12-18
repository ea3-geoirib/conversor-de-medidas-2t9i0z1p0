import { useState, useId } from 'react'
import {
  AREA_UNITS,
  convertFromSqMeters,
  convertToSqMeters,
  formatBrazilianNumber,
  parseBrazilianNumber,
  unitSymbolFor,
} from '@/lib/areaConversion'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ArrowRightLeft, Copy, Check, Sparkles, RotateCcw, Info } from 'lucide-react'
import { toast } from 'sonner'
import { CLEAR_ALL_EVENT } from '@/lib/clearAll'

export function AreasConverterSection() {
  // Guardamos qual unidade foi a última fonte preenchida pelo usuário e o texto digitado
  const [activeUnitId, setActiveUnitId] = useState<string>('m2')
  const [rawInputValues, setRawInputValues] = useState<Record<string, string>>({
    m2: '10.000', // Padrão inicial simpático: 10.000 m² = 1 hectare
  })
  const [copiedUnitId, setCopiedUnitId] = useState<string | null>(null)

  // Calcula o valor atual em m² baseado no último campo editado
  const activeRaw = rawInputValues[activeUnitId] || ''
  const parsedActiveVal = parseBrazilianNumber(activeRaw)
  const currentSqMeters =
    parsedActiveVal !== null ? convertToSqMeters(parsedActiveVal, activeUnitId) : null

  const handleInputChange = (unitId: string, val: string) => {
    setActiveUnitId(unitId)
    setRawInputValues((prev) => ({
      ...prev,
      [unitId]: val,
    }))
  }

  const handleReset = () => {
    setActiveUnitId('m2')
    setRawInputValues({ m2: '' })
    // O mesmo botão também zera o campo de coordenadas (seção 02)
    window.dispatchEvent(new Event(CLEAR_ALL_EVENT))
    toast.success('Todos os campos foram zerados')
  }

  const handleSetExample = (unitId: string, exampleValue: string) => {
    setActiveUnitId(unitId)
    setRawInputValues({ [unitId]: exampleValue })
  }

  const handleCopyConverted = (unitId: string, formattedValue: string, unitName: string) => {
    navigator.clipboard.writeText(`${formattedValue} ${unitName}`)
    setCopiedUnitId(unitId)
    toast.success(`Copiado: ${formattedValue} ${unitName}`)
    setTimeout(() => {
      setCopiedUnitId(null)
    }, 1800)
  }

  return (
    <Card className="border border-border/80 shadow-sm bg-card/95 backdrop-blur-xs">
      <CardHeader className="pb-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400 font-semibold text-xs ring-1 ring-emerald-500/30">
                01
              </span>
              <CardTitle className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
                Conversão de Áreas
              </CardTitle>
            </div>
            <CardDescription className="text-sm text-muted-foreground">
              Medidas agrárias típicas do interior paulista. Preencha qualquer campo à esquerda para
              converter todas as demais unidades instantaneamente.
            </CardDescription>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto">
            <Button
              type="button"
              variant="outline"
              onClick={handleReset}
              className="h-11 px-4 text-sm font-semibold gap-2 rounded-xl border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive dark:hover:bg-destructive/20 touch-manipulation"
              aria-label="Zerar todos os campos de área e o campo de coordenadas"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Zerar tudo
            </Button>
          </div>
        </div>

        {/* Atalhos rápidos / Sugestões comuns */}
        <div className="flex flex-wrap items-center gap-1.5 pt-2 text-xs text-muted-foreground">
          <span className="font-medium text-foreground/80 flex items-center gap-1">
            <Sparkles className="h-3 w-3 text-amber-500" aria-hidden="true" /> Exemplos rápidos:
          </span>
          <button
            type="button"
            onClick={() => handleSetExample('alqueire_paulista', '1')}
            className="rounded-full bg-secondary/80 px-2.5 py-0.5 text-xs text-secondary-foreground hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-colors"
          >
            1 alqueire paulista
          </button>
          <button
            type="button"
            onClick={() => handleSetExample('hectare', '1')}
            className="rounded-full bg-secondary/80 px-2.5 py-0.5 text-xs text-secondary-foreground hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-colors"
          >
            1 hectare (10.000 m²)
          </button>
          <button
            type="button"
            onClick={() => handleSetExample('celamim', '1')}
            className="rounded-full bg-secondary/80 px-2.5 py-0.5 text-xs text-secondary-foreground hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-colors"
          >
            1 celamim (1/16 alq.)
          </button>
        </div>
      </CardHeader>

      <CardContent className="space-y-3 pt-1">
        {/* Cabeçalho da tabela / grid desktop */}
        <div className="hidden md:grid grid-cols-12 gap-3 pb-2 border-b border-border text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          <div className="col-span-4">Unidade de Medida</div>
          <div className="col-span-4">Campo de Entrada (digite aqui)</div>
          <div className="col-span-4">Valor Convertido (calculado)</div>
        </div>

        {/* Lista ordenada exatamente como exigido:
            1. m² (1)
            2. Braça quadrada (4,84 m²)
            3. Celamim (1.512,5 m²)
            4. Tarefa (12,5×12,5) = 756,25 m²
            5. Tarefa (15×15) = 1.089 m²
            6. Hectare (10.000 m²)
            7. Alqueire paulista (24.200 m²)
            8. Quilômetro quadrado (1.000.000 m²)
        */}
        <div className="space-y-2.5">
          {AREA_UNITS.map((unit, index) => {
            const inputId = `area-input-${unit.id}`
            const isActive = activeUnitId === unit.id

            // Valor do input: se for o ativo, usa o rawInput que o usuário está digitando
            // Se não for o ativo, exibe o valor calculado correspondente em formato editável se o usuário clicar
            const calculatedVal =
              currentSqMeters !== null ? convertFromSqMeters(currentSqMeters, unit.id) : null

            const displayInputValue = isActive
              ? (rawInputValues[unit.id] ?? '')
              : calculatedVal !== null
                ? formatBrazilianNumber(calculatedVal)
                : ''

            const formattedConverted =
              calculatedVal !== null ? formatBrazilianNumber(calculatedVal) : '—'

            // Rótulo no singular/plural conforme o valor exibido (braça, tarefa, celamim)
            const resultSymbol = unitSymbolFor(unit, calculatedVal)

            const isCopied = copiedUnitId === unit.id

            return (
              <div
                key={unit.id}
                className={`group relative rounded-xl border p-3 sm:p-3.5 transition-all duration-200 ${
                  isActive
                    ? 'border-emerald-500/60 bg-emerald-50/40 dark:bg-emerald-950/20 shadow-xs ring-1 ring-emerald-500/20'
                    : 'border-border/70 bg-card hover:border-border hover:bg-muted/30'
                }`}
              >
                <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
                  {/* Coluna 1: Label e descrição */}
                  <div className="md:col-span-4 space-y-0.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Label
                        htmlFor={inputId}
                        className="text-sm sm:text-base font-semibold text-foreground cursor-pointer group-hover:text-primary transition-colors"
                      >
                        {unit.name}
                      </Label>
                      <Badge
                        variant="secondary"
                        className="text-[11px] font-mono font-medium px-1.5 py-0 bg-muted/80 text-muted-foreground border-border/50"
                      >
                        {unit.symbol}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {unit.description}
                    </p>
                  </div>

                  {/* Coluna 2: Campo de entrada (à esquerda do resultado) */}
                  <div className="md:col-span-4">
                    <div className="relative">
                      <Input
                        id={inputId}
                        type="text"
                        inputMode="decimal"
                        autoComplete="off"
                        spellCheck={false}
                        value={displayInputValue}
                        onChange={(e) => handleInputChange(unit.id, e.target.value)}
                        placeholder="0,00"
                        className={`font-mono text-base font-medium pr-12 transition-colors ${
                          isActive
                            ? 'border-emerald-500 dark:border-emerald-500 focus-visible:ring-emerald-500/30'
                            : ''
                        }`}
                        aria-label={`Digitar valor em ${unit.name}`}
                      />
                      <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-mono text-muted-foreground font-semibold">
                        {unit.symbol}
                      </span>
                    </div>
                  </div>

                  {/* Coluna 3: Valor convertido (à direita) */}
                  <div className="md:col-span-4 flex items-center justify-between gap-2 rounded-lg bg-muted/40 dark:bg-muted/20 px-3 py-2 border border-border/40">
                    <div className="min-w-0 flex-1">
                      <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground block md:hidden">
                        Convertido
                      </span>
                      <div className="flex items-baseline gap-1.5 truncate">
                        <span className="font-mono text-base sm:text-lg font-bold text-foreground tracking-tight truncate">
                          {formattedConverted}
                        </span>
                        <span className="font-mono text-xs text-muted-foreground shrink-0 font-medium">
                          {resultSymbol}
                        </span>
                      </div>
                    </div>

                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 shrink-0 text-muted-foreground hover:text-foreground"
                      aria-label={`Copiar valor convertido de ${unit.name}`}
                      onClick={() => handleCopyConverted(unit.id, formattedConverted, resultSymbol)}
                      disabled={calculatedVal === null}
                    >
                      {isCopied ? (
                        <Check
                          className="h-4 w-4 text-emerald-600 dark:text-emerald-400"
                          aria-hidden="true"
                        />
                      ) : (
                        <Copy className="h-4 w-4" aria-hidden="true" />
                      )}
                    </Button>
                  </div>
                </div>

                {unit.formulaHint && (
                  <div className="mt-2 pt-2 border-t border-border/30 flex items-center gap-1.5 text-[11px] text-muted-foreground/80">
                    <Info className="h-3 w-3 shrink-0" aria-hidden="true" />
                    <span>{unit.formulaHint}</span>
                  </div>
                )}
              </div>
            )
          })}
        </div>

        {/* Resumo da equivalência do padrão paulista */}
        <div className="mt-4 rounded-xl bg-muted/30 border border-border/60 p-3 sm:p-4 text-xs text-muted-foreground space-y-1.5">
          <p className="font-medium text-foreground flex items-center gap-1.5">
            <ArrowRightLeft className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            Regra do interior paulista:
          </p>
          <p className="leading-relaxed">
            1 Alqueire Paulista = <strong>24.200 m²</strong> = <strong>2,42 hectares</strong> ={' '}
            <strong>16 celamins</strong> (1.512,5 m² cada) = <strong>5.000 braças quadradas</strong>
            .
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
