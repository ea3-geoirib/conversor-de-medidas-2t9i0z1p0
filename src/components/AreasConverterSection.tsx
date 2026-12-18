import { useState } from 'react'
import {
  AREA_UNITS,
  areaNameFor,
  convertFromSqMeters,
  convertToSqMeters,
  formatBrazilianNumber,
  unitSymbolFor,
} from '@/lib/areaConversion'
import { parseAreaInput, formatTypingArea } from '@/lib/areaInputParser'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ArrowRightLeft, Sparkles, Info, Copy, Check } from 'lucide-react'
import { toast } from 'sonner'
import { CLEAR_ALL_EVENT } from '@/lib/clearAll'
import { ClearButton } from '@/components/ClearButton'

export function AreasConverterSection() {
  // Guardamos qual unidade foi a última fonte preenchida pelo usuário e o texto digitado
  const [activeUnitId, setActiveUnitId] = useState<string>('m2')
  // Todos os campos começam vazios
  const [rawInputValues, setRawInputValues] = useState<Record<string, string>>({})
  const [copiedUnitId, setCopiedUnitId] = useState<string | null>(null)

  // Calcula o valor atual em m² baseado no último campo editado
  const activeRaw = rawInputValues[activeUnitId] ?? ''
  const parsedActiveVal = parseAreaInput(activeRaw)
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
              Medidas agrárias do interior paulista. Digite em qualquer campo — os demais exibem o
              valor convertido na hora. Aceita texto livre: 3 1/2, 3 alq e meio, 10×20 m.
            </CardDescription>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto">
            <ClearButton
              label="Zerar tudo"
              ariaLabel="Zerar todos os campos de área, comprimento, soma de áreas e coordenadas"
              onClick={handleReset}
            />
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
            className="rounded-full bg-secondary/80 px-2.5 py-0.5 text-xs text-secondary-foreground hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring transition-colors"
          >
            1 hectare (10.000 m²)
          </button>
          <button
            type="button"
            onClick={() => handleSetExample('celamim', '1')}
            className="rounded-full bg-secondary/80 px-2.5 py-0.5 text-xs text-secondary-foreground hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring transition-colors"
          >
            1 celamim (1/16 alq.)
          </button>
        </div>
      </CardHeader>

      <CardContent className="space-y-3 pt-1">
        {/* Lista ordenada exatamente como exigido:
            1. Alqueire paulista (24.200 m²)
            2. Hectare (10.000 m²)
            3. m² (1)
            4. Braça quadrada (4,84 m²)
            5. Celamim (1.512,5 m²)
            6. Tarefa (12,5×12,5) = 756,25 m²
            7. Tarefa (15×15) = 1.089 m²
            8. Quilômetro quadrado (1.000.000 m²)
        */}
        <div className="space-y-2.5">
          {AREA_UNITS.map((unit) => {
            const inputId = `area-input-${unit.id}`
            const isActive = activeUnitId === unit.id
            const isCopied = copiedUnitId === unit.id

            // Valor calculado para esta unidade a partir do campo ativo
            const calculatedVal =
              currentSqMeters !== null ? convertFromSqMeters(currentSqMeters, unit.id) : null

            // O que aparece no campo: no ativo, o texto que o usuário digita (formatado com
            // ponto de milhar enquanto digita); nos demais, o valor convertido formatado.
            const activeDisplayValue = formatTypingArea(rawInputValues[unit.id] ?? '')
            const displayInputValue = isActive
              ? activeDisplayValue
              : calculatedVal !== null
                ? formatBrazilianNumber(calculatedVal)
                : ''

            // Rótulo no singular/plural conforme o valor exibido (>= 2 → plural)
            const inputNumber = isActive ? parsedActiveVal : calculatedVal
            const inputSymbol = unitSymbolFor(unit, inputNumber)
            const inputName = areaNameFor(unit, inputNumber)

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
                  {/* Coluna 1: Label e descrição */}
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

                  {/* Coluna 2: ÚNICO campo por unidade (entrada e resultado ao mesmo tempo) */}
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
                        className={`bg-field-input font-mono text-base h-11 ${
                          inputSymbol.startsWith('tarefa') ? 'pr-36' : 'pr-12'
                        } dark:bg-field-input transition-colors ${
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
                    {/* Botão de copiar (menor, junto ao campo) */}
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
