import { useEffect, useState } from 'react'
import {
  type AreaUnit,
  areaNameFor,
  convertFromSqMeters,
  formatBrazilianNumber,
  unitSymbolFor,
} from '@/lib/areaConversion'
import { parseAreaInput, formatTypingArea } from '@/lib/areaInputParser'
import { CLEAR_ALL_EVENT } from '@/lib/clearAll'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Sigma, Sparkles, Info, Copy, Check } from 'lucide-react'
import { toast } from 'sonner'
import { ClearButton } from '@/components/ClearButton'

/**
 * Unidades do somatório — mesmos fatores do parser da soma (quarta, meia quarta
 * e litro existem só aqui, não nos cartões da seção de conversão de áreas).
 * Ordem na lista definida pelo usuário.
 */
const QUARTA_SQM = 6050 // 50 × 25 braças (padrão paulista, IBGE)
const MEIA_QUARTA_SQM = 3025 // 25 × 25 braças
const LITRO_SQM = 605

const SUM_UNITS: AreaUnit[] = [
  {
    id: 'alqueire_paulista',
    name: 'Alqueire paulista',
    plural: 'Alqueires paulistas',
    symbol: 'alq. paulista',
    factorInSqMeters: 24200,
    description: '5.000 braças² = 24.200 m² (2,42 ha)',
  },
  {
    id: 'quarta',
    name: 'Quarta',
    plural: 'Quartas',
    symbol: 'quarta',
    pluralSymbol: 'quartas',
    factorInSqMeters: QUARTA_SQM,
    description: '50 × 25 braças = 6.050 m²',
  },
  {
    id: 'meia_quarta',
    name: 'Meia quarta',
    plural: 'Meias quartas',
    symbol: 'meia quarta',
    pluralSymbol: 'meias quartas',
    factorInSqMeters: MEIA_QUARTA_SQM,
    description: '25 × 25 braças = 3.025 m² (1/2 quarta)',
  },
  {
    id: 'celamim',
    name: 'Celamim',
    plural: 'Celamins',
    symbol: 'celamim',
    pluralSymbol: 'celamins',
    factorInSqMeters: 1512.5,
    description: '1/16 do alq. paulista = 1.512,5 m²',
  },
  {
    id: 'tarefa_125',
    name: 'Tarefa (12,5 × 12,5 braças)',
    plural: 'Tarefas (12,5 × 12,5)',
    symbol: 'tarefa (12,5²)',
    pluralSymbol: 'tarefas (12,5²)',
    factorInSqMeters: 756.25,
    description: '12,5 × 12,5 braças = 756,25 m²',
  },
  {
    id: 'tarefa_150',
    name: 'Tarefa (15 × 15 braças)',
    plural: 'Tarefas (15 × 15)',
    symbol: 'tarefa (15²)',
    pluralSymbol: 'tarefas (15²)',
    factorInSqMeters: 1089,
    description: '15 × 15 braças = 1.089 m²',
  },
  {
    id: 'hectare',
    name: 'Hectare',
    plural: 'Hectares',
    symbol: 'ha',
    factorInSqMeters: 10000,
    description: '100 m × 100 m = 10.000 m²',
  },
  {
    id: 'm2',
    name: 'Metro quadrado',
    plural: 'Metros quadrados',
    symbol: 'm²',
    factorInSqMeters: 1,
    description: 'Unidade base do Sistema Internacional',
  },
  {
    id: 'litro',
    name: 'Litro (medida agrária)',
    plural: 'Litros (medida agrária)',
    symbol: 'litro',
    pluralSymbol: 'litros',
    factorInSqMeters: LITRO_SQM,
    description: '1/10 da quarta paulista = 605 m²',
  },
]

/**
 * Unidades dos 3 campos de resposta (valores em m² de cada fator).
 * Nome no singular: o rótulo pluraliza via areaNameFor (>= 2 → plural),
 * mesma regra das demais seções. 'alq. paulista' nunca pluraliza no símbolo.
 */
const RESULT_UNITS: AreaUnit[] = [
  {
    id: 'hectare',
    name: 'Hectare',
    plural: 'Hectares',
    symbol: 'ha',
    factorInSqMeters: 10000,
    description: '',
  },
  {
    id: 'm2',
    name: 'Metro quadrado',
    plural: 'Metros quadrados',
    symbol: 'm²',
    factorInSqMeters: 1,
    description: '',
  },
  {
    id: 'alqueire_paulista',
    name: 'Alqueire paulista',
    plural: 'Alqueires paulistas',
    symbol: 'alq. paulista',
    factorInSqMeters: 24200,
    description: '',
  },
]

const EXAMPLE_FIELDS: Record<string, string> = {
  alqueire_paulista: '2',
  meia_quarta: '1',
  celamim: '1',
  m2: '240',
}

/**
 * Seção "Soma de Áreas": um campo numérico por unidade (alq. paulista, quarta,
 * meia quarta, celamim, tarefas, hectare, m² e litro) e o total em UMA grade
 * destacada com exatamente 3 respostas: hectares, m² e alqueires paulistas.
 * Mesmo padrão visual das demais seções: rótulo à esquerda, campo à direita,
 * cópia abaixo. Tudo determinístico, calculado localmente.
 */
export function AreaSumSection() {
  const [rawValues, setRawValues] = useState<Record<string, string>>({})
  const [copiedKey, setCopiedKey] = useState<string | null>(null)

  // "Zerar tudo" (botão da seção de áreas) também limpa os campos da soma
  useEffect(() => {
    const handleClearAll = () => setRawValues({})
    window.addEventListener(CLEAR_ALL_EVENT, handleClearAll)
    return () => window.removeEventListener(CLEAR_ALL_EVENT, handleClearAll)
  }, [])

  const parsedValues = SUM_UNITS.map((unit) => ({
    unit,
    raw: rawValues[unit.id] ?? '',
    parsed: parseAreaInput(rawValues[unit.id] ?? ''),
  }))

  // Total em m²: soma de todos os campos preenchidos; null quando nenhum é válido
  const contributions = parsedValues.filter((f) => f.parsed !== null)
  const totalSqMeters =
    contributions.length > 0
      ? contributions.reduce((acc, f) => acc + (f.parsed as number) * f.unit.factorInSqMeters, 0)
      : null

  const handleChange = (unitId: string, val: string) => {
    setRawValues((prev) => ({ ...prev, [unitId]: val }))
  }

  const handleSetExample = () => setRawValues({ ...EXAMPLE_FIELDS })

  const handleReset = () => {
    setRawValues({})
    setCopiedKey(null)
    toast.success('Campos da soma de áreas zerados')
  }

  const handleCopy = (key: string, formattedValue: string, unitName: string) => {
    navigator.clipboard.writeText(`${formattedValue} ${unitName}`)
    setCopiedKey(key)
    toast.success(`Copiado: ${formattedValue} ${unitName}`)
    setTimeout(() => setCopiedKey(null), 1800)
  }

  return (
    <Card className="border border-border/80 shadow-sm bg-card/95 backdrop-blur-xs">
      <CardHeader className="pb-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-violet-500/10 text-violet-600 dark:bg-violet-500/20 dark:text-violet-400 font-semibold text-xs ring-1 ring-violet-500/30">
                03
              </span>
              <CardTitle className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
                Soma de Áreas
              </CardTitle>
            </div>
            <CardDescription className="text-sm text-muted-foreground">
              Preencha a quantidade em cada unidade — o total sai na hora em hectares, m² e
              alqueires paulistas. Aceita decimais (3,5) e frações (3 1/2).
            </CardDescription>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto">
            <ClearButton
              label="Zerar soma"
              ariaLabel="Zerar os campos da soma de áreas"
              onClick={handleReset}
            />
          </div>
        </div>

        {/* Exemplo rápido */}
        <div className="flex flex-wrap items-center gap-1.5 pt-2 text-xs text-muted-foreground">
          <span className="font-medium text-foreground/80 flex items-center gap-1">
            <Sparkles className="h-3 w-3 text-amber-500" aria-hidden="true" /> Exemplo:
          </span>
          <button
            type="button"
            onClick={handleSetExample}
            className="rounded-full bg-secondary/80 px-2.5 py-0.5 text-xs text-secondary-foreground hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-colors"
          >
            2 alq. paulista, 1 meia quarta, 1 celamim e 240 m²
          </button>
        </div>
      </CardHeader>

      <CardContent className="space-y-3 pt-1">
        {/* Grade de entrada: um campo por unidade (mesmo padrão visual das demais seções) */}
        <div className="space-y-2.5">
          {parsedValues.map(({ unit, raw, parsed }) => {
            const inputId = `area-sum-input-${unit.id}`
            const isCopied = copiedKey === unit.id
            // Rótulo no singular/plural conforme o valor exibido (>= 2 → plural)
            const inputName = areaNameFor(unit, parsed)
            const symbol = unitSymbolFor(unit, parsed)

            return (
              <div
                key={unit.id}
                className={`group relative rounded-xl border p-3 sm:p-3.5 transition-all duration-200 ${
                  parsed !== null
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
                        {symbol}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {unit.description}
                    </p>
                  </div>

                  {/* Coluna 2: campo editável com símbolo à direita */}
                  <div className="md:col-span-7">
                    <div className="relative">
                      <Input
                        id={inputId}
                        type="text"
                        inputMode="decimal"
                        autoComplete="off"
                        spellCheck={false}
                        value={formatTypingArea(raw)}
                        onChange={(e) => handleChange(unit.id, e.target.value)}
                        placeholder="0,00"
                        className={`bg-field-input font-mono text-base h-11 font-medium transition-colors ${
                          symbol.startsWith('tarefa') ? 'pr-36' : 'pr-12'
                        }`}
                        aria-label={`Quantidade em ${inputName}`}
                      />
                      <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 whitespace-nowrap text-xs font-mono text-muted-foreground font-semibold">
                        {symbol}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 mt-1.5 md:mt-1">
                      <button
                        type="button"
                        className="inline-flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded px-1 py-0.5"
                        aria-label={`Copiar a contribuição em ${inputName}`}
                        onClick={() =>
                          parsed !== null &&
                          handleCopy(
                            unit.id,
                            formatBrazilianNumber(parsed * unit.factorInSqMeters),
                            'm²',
                          )
                        }
                        disabled={parsed === null}
                      >
                        {isCopied ? (
                          <>
                            <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                            <span>Copiado</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" aria-hidden="true" />
                            <span>Copiar em m²</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                {unit.factorInSqMeters !== 1 && (
                  <div className="mt-1 pt-1.5 border-t border-border/30 flex items-center gap-1.5 text-[11px] text-muted-foreground/80">
                    <Info className="h-3 w-3 shrink-0" aria-hidden="true" />
                    <span>
                      1 {unit.symbol} = {formatBrazilianNumber(unit.factorInSqMeters)} m²
                    </span>
                  </div>
                )}
              </div>
            )
          })}
        </div>

        {/* Grade de resposta destacada: exatamente 3 campos, somente-leitura */}
        <div className="mt-4 rounded-xl border border-violet-500/40 bg-violet-500/5 dark:bg-violet-500/10 p-3 sm:p-4 space-y-2.5">
          <p className="font-medium text-foreground flex items-center gap-1.5 text-sm">
            <Sigma className="h-4 w-4 text-violet-600 dark:text-violet-400" aria-hidden="true" />
            Total do somatório:
          </p>
          {RESULT_UNITS.map((unit) => {
            const value =
              totalSqMeters !== null ? convertFromSqMeters(totalSqMeters, unit.id) : null
            // Rótulo no singular/plural conforme o valor exibido (>= 2 → plural)
            const resultName = areaNameFor(unit, value)
            const isCopied = copiedKey === `result-${unit.id}`
            const inputId = `area-sum-result-${unit.id}`

            return (
              <div key={unit.id} className="grid grid-cols-1 md:grid-cols-12 gap-3 md:items-start">
                <div className="md:col-span-5 space-y-0.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Label
                      htmlFor={inputId}
                      className="text-sm sm:text-base font-semibold text-foreground"
                    >
                      {resultName}
                    </Label>
                    <Badge
                      variant="secondary"
                      className="whitespace-nowrap text-[11px] font-mono font-medium px-1.5 py-0 bg-muted/80 text-muted-foreground border-border/50"
                    >
                      {unitSymbolFor(unit, value)}
                    </Badge>
                  </div>
                </div>

                <div className="md:col-span-7">
                  <div className="relative">
                    <Input
                      id={inputId}
                      readOnly
                      tabIndex={-1}
                      type="text"
                      value={value !== null ? formatBrazilianNumber(value) : ''}
                      placeholder="0,00"
                      aria-label={`Total em ${resultName}`}
                      className="bg-field-input font-mono text-base h-11 font-bold border-foreground/60 dark:border-foreground/60"
                    />
                    <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 whitespace-nowrap text-xs font-mono text-muted-foreground font-semibold">
                      {unitSymbolFor(unit, value)}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 mt-1.5 md:mt-1">
                    <button
                      type="button"
                      className="inline-flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded px-1 py-0.5"
                      aria-label={`Copiar total em ${resultName}`}
                      onClick={() =>
                        value !== null &&
                        handleCopy(`result-${unit.id}`, formatBrazilianNumber(value), unit.symbol)
                      }
                      disabled={value === null}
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
            )
          })}

          {/* Composição reconhecida: contribuição de cada campo preenchido */}
          {totalSqMeters !== null && contributions.length > 0 && (
            <p className="text-xs text-muted-foreground leading-relaxed pt-1 border-t border-violet-500/20">
              {contributions
                .map((f) => {
                  const qty = formatBrazilianNumber(f.parsed as number)
                  const value = (f.parsed as number) * f.unit.factorInSqMeters
                  return `${qty} ${unitSymbolFor(f.unit, f.parsed)} (${formatBrazilianNumber(value)} m²)`
                })
                .join(' + ')}{' '}
              = <strong>{formatBrazilianNumber(totalSqMeters)} m²</strong>
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
