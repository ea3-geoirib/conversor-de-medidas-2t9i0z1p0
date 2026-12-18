import { useEffect, useState } from 'react'
import {
  LENGTH_UNITS,
  convertLengthFromMeters,
  convertLengthToMeters,
  lengthNameFor,
  lengthSymbolFor,
} from '@/lib/lengthConversion'
import { formatBrazilianNumber } from '@/lib/areaConversion'
import { parseAreaInput, formatTypingArea } from '@/lib/areaInputParser'
import { CLEAR_ALL_EVENT } from '@/lib/clearAll'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Ruler, Sparkles, Info, Copy, Check } from 'lucide-react'
import { toast } from 'sonner'
import { ClearButton } from '@/components/ClearButton'

export function LengthConverterSection() {
  // Última unidade preenchida pelo usuário + texto digitado por unidade
  const [activeUnitId, setActiveUnitId] = useState<string>('m')
  const [rawInputValues, setRawInputValues] = useState<Record<string, string>>({})
  const [copiedUnitId, setCopiedUnitId] = useState<string | null>(null)

  // "Zerar tudo" (botão da seção de áreas) também limpa o comprimento
  useEffect(() => {
    const handleClearAll = () => {
      setActiveUnitId('m')
      setRawInputValues({ m: '' })
    }
    window.addEventListener(CLEAR_ALL_EVENT, handleClearAll)
    return () => window.removeEventListener(CLEAR_ALL_EVENT, handleClearAll)
  }, [])

  const activeRaw = rawInputValues[activeUnitId] ?? ''
  const parsedActiveVal = parseAreaInput(activeRaw)
  const currentMeters =
    parsedActiveVal !== null ? convertLengthToMeters(parsedActiveVal, activeUnitId) : null

  const handleInputChange = (unitId: string, val: string) => {
    setActiveUnitId(unitId)
    setRawInputValues((prev) => ({ ...prev, [unitId]: val }))
  }

  const handleSetExample = (unitId: string, exampleValue: string) => {
    setActiveUnitId(unitId)
    setRawInputValues({ [unitId]: exampleValue })
  }

  const handleCopyConverted = (unitId: string, formattedValue: string, unitName: string) => {
    navigator.clipboard.writeText(`${formattedValue} ${unitName}`)
    setCopiedUnitId(unitId)
    toast.success(`Copiado: ${formattedValue} ${unitName}`)
    setTimeout(() => setCopiedUnitId(null), 1800)
  }

  const handleReset = () => {
    setActiveUnitId('m')
    setRawInputValues({ m: '' })
    setCopiedUnitId(null)
    toast.success('Campos de comprimento zerados')
  }

  return (
    <Card className="border border-border/80 shadow-sm bg-card/95 backdrop-blur-xs">
      <CardHeader className="pb-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400 font-semibold text-xs ring-1 ring-amber-500/30">
                02
              </span>
              <CardTitle className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
                Conversão de Comprimentos
              </CardTitle>
            </div>
            <CardDescription className="text-sm text-muted-foreground">
              Medidas lineares do interior paulista e do sistema métrico. Digite em qualquer campo —
              os demais exibem o valor convertido na hora. Aceita texto livre: 3 1/2, 3 e meio.
            </CardDescription>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto">
            <ClearButton
              label="Zerar comprimento"
              ariaLabel="Zerar os campos de conversão de comprimentos"
              onClick={handleReset}
            />
          </div>
        </div>

        {/* Exemplos rápidos */}
        <div className="flex flex-wrap items-center gap-1.5 pt-2 text-xs text-muted-foreground">
          <span className="font-medium text-foreground/80 flex items-center gap-1">
            <Sparkles className="h-3 w-3 text-amber-500" aria-hidden="true" /> Exemplos rápidos:
          </span>
          {LENGTH_UNITS.filter((u) => ['palmo', 'vara', 'legua'].includes(u.id)).map((unit) => (
            <button
              key={unit.id}
              type="button"
              onClick={() => handleSetExample(unit.id, '1')}
              className="rounded-full bg-secondary/80 px-2.5 py-0.5 text-xs text-secondary-foreground hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-colors"
            >
              1 {unit.exampleLabel}
            </button>
          ))}
        </div>
      </CardHeader>

      <CardContent className="space-y-3 pt-1">
        <div className="space-y-2.5">
          {LENGTH_UNITS.map((unit) => {
            const inputId = `length-input-${unit.id}`
            const isActive = activeUnitId === unit.id
            const isCopied = copiedUnitId === unit.id

            const calculatedVal =
              currentMeters !== null ? convertLengthFromMeters(currentMeters, unit.id) : null

            const activeDisplayValue = formatTypingArea(rawInputValues[unit.id] ?? '')
            const displayInputValue = isActive
              ? activeDisplayValue
              : calculatedVal !== null
                ? formatBrazilianNumber(calculatedVal)
                : ''

            // Rótulo no singular/plural conforme o valor exibido (>= 2 → plural)
            const inputNumber = isActive ? parsedActiveVal : calculatedVal
            const inputSymbol = lengthSymbolFor(unit, inputNumber)
            const inputName = lengthNameFor(unit, inputNumber)

            return (
              <div
                key={unit.id}
                className={`group relative rounded-xl border p-3 sm:p-3.5 transition-all duration-200 ${
                  isActive
                    ? 'border-foreground/40 bg-field-unit dark:bg-field-unit'
                    : 'border-border/50 bg-field-unit hover:border-border/80'
                }`}
              >
                <div className="grid grid-cols-1 md:grid-cols-12 gap-3 md:items-start">
                  {/* Coluna 1: rótulo + descrição */}
                  <div className="md:col-span-5 space-y-0.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Label
                        htmlFor={inputId}
                        className="text-sm sm:text-base font-semibold text-foreground cursor-pointer group-hover:text-primary transition-colors"
                      >
                        {inputName}
                      </Label>
                      <Badge
                        variant="secondary"
                        className="whitespace-nowrap text-[11px] font-mono font-medium px-1.5 py-0 bg-muted/80 text-muted-foreground border-border/50"
                      >
                        {inputSymbol}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {unit.description}
                    </p>
                  </div>

                  {/* Coluna 2: campo único (entrada e resultado ao mesmo tempo) */}
                  <div className="md:col-span-7">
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
                        className={`bg-field-input font-mono text-base h-11 pr-16 dark:bg-field-input transition-colors ${
                          isActive
                            ? 'font-bold border-foreground/60 dark:border-foreground/60 focus-visible:ring-ring/40'
                            : 'font-medium'
                        }`}
                        aria-label={`Digitar valor em ${inputName}`}
                      />
                      <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 whitespace-nowrap text-xs font-mono text-muted-foreground font-semibold">
                        {inputSymbol}
                      </span>
                    </div>
                    {/* Botão de copiar */}
                    <div className="flex items-center gap-1.5 mt-1.5 md:mt-1">
                      <button
                        type="button"
                        className="inline-flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded px-1 py-0.5"
                        aria-label={`Copiar valor de ${inputName}`}
                        onClick={() =>
                          calculatedVal !== null &&
                          handleCopyConverted(
                            unit.id,
                            formatBrazilianNumber(calculatedVal),
                            inputSymbol,
                          )
                        }
                        disabled={calculatedVal === null}
                      >
                        {isCopied ? (
                          <>
                            <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                            <span>Copiado</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" aria-hidden="true" />
                            <span>Copiar</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                {unit.formulaHint && (
                  <div className="mt-1 pt-1.5 border-t border-border/30 flex items-center gap-1.5 text-[11px] text-muted-foreground/80">
                    <Info className="h-3 w-3 shrink-0" aria-hidden="true" />
                    <span>{unit.formulaHint}</span>
                  </div>
                )}
              </div>
            )
          })}
        </div>

        {/* Resumo das equivalências lineares */}
        <div className="mt-4 rounded-xl bg-muted/30 border border-border/60 p-3 sm:p-4 text-xs text-muted-foreground space-y-1.5">
          <p className="font-medium text-foreground flex items-center gap-1.5">
            <Ruler className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            Regra do interior paulista:
          </p>
          <p className="leading-relaxed">
            1 vara = <strong>5 palmos</strong> = <strong>1,10 m</strong> · 1 braça ={' '}
            <strong>2 varas</strong> = <strong>2,20 m</strong> · 1 légua ={' '}
            <strong>3.000 braças</strong> = <strong>6.600 m</strong>.
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
