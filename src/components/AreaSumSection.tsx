import { useEffect, useState } from 'react'
import {
  AREA_UNITS,
  convertFromSqMeters,
  formatBrazilianNumber,
  unitSymbolFor,
} from '@/lib/areaConversion'
import { parseAreaSum, AREA_SUM_HINT } from '@/lib/areaSumParser'
import { CLEAR_ALL_EVENT } from '@/lib/clearAll'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Sigma, Sparkles, Info, Copy, Check, AlertCircle } from 'lucide-react'
import { toast } from 'sonner'

/**
 * Seção "Soma de Áreas": o usuário descreve a composição do imóvel em texto
 * livre ("2 alqueires, meia quarta, um celamim e 240 m2") e o app soma tudo
 * usando o parser determinístico de regras fixas (src/lib/areaSumParser.ts),
 * exibindo o total em TODAS as unidades da lista de áreas — no mesmo padrão
 * visual das demais seções (rótulo à esquerda, campo à direita, copiar abaixo).
 */
export function AreaSumSection() {
  const [rawInput, setRawInput] = useState<string>('')
  const [copiedUnitId, setCopiedUnitId] = useState<string | null>(null)

  // "Zerar tudo" (botão da seção de áreas) também limpa a soma
  useEffect(() => {
    const handleClearAll = () => setRawInput('')
    window.addEventListener(CLEAR_ALL_EVENT, handleClearAll)
    return () => window.removeEventListener(CLEAR_ALL_EVENT, handleClearAll)
  }, [])

  const result = parseAreaSum(rawInput)
  const hasResult = result.totalSqMeters !== null

  const handleCopy = (unitId: string, formattedValue: string, unitName: string) => {
    navigator.clipboard.writeText(`${formattedValue} ${unitName}`)
    setCopiedUnitId(unitId)
    toast.success(`Copiado: ${formattedValue} ${unitName}`)
    setTimeout(() => setCopiedUnitId(null), 1800)
  }

  const handleSetExample = (sample: string) => {
    setRawInput(sample)
  }

  const formatDetail = (seg: { quantity: number; unitName: string }) =>
    `${formatBrazilianNumber(seg.quantity)} ${seg.unitName}`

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
              Digite a composição do imóvel em unidades diversas e veja o total em todas as
              unidades. Separe com vírgula ou " e ".
            </CardDescription>
          </div>
        </div>

        {/* Exemplo rápido */}
        <div className="flex flex-wrap items-center gap-1.5 pt-2 text-xs text-muted-foreground">
          <span className="font-medium text-foreground/80 flex items-center gap-1">
            <Sparkles className="h-3 w-3 text-amber-500" aria-hidden="true" /> Exemplo:
          </span>
          <button
            type="button"
            onClick={() => handleSetExample('2 alqueires, meia quarta, um celamim e 240 m2')}
            className="rounded-full bg-secondary/80 px-2.5 py-0.5 text-xs text-secondary-foreground hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-colors"
          >
            2 alqueires, meia quarta, um celamim e 240 m2
          </button>
        </div>
      </CardHeader>

      <CardContent className="space-y-3 pt-1">
        {/* Campo único de entrada */}
        <div className="rounded-xl border p-3 sm:p-3.5 border-foreground/40 bg-field-unit dark:bg-field-unit">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 md:items-start">
            <div className="md:col-span-5 space-y-0.5">
              <div className="flex items-center gap-2 flex-wrap">
                <Label
                  htmlFor="area-sum-input"
                  className="text-sm sm:text-base font-semibold text-foreground cursor-pointer"
                >
                  Composição do imóvel
                </Label>
                <Badge
                  variant="secondary"
                  className="whitespace-nowrap text-[11px] font-mono font-medium px-1.5 py-0 bg-muted/80 text-muted-foreground border-border/50"
                >
                  texto livre
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Unidades em palavra cheia (ex.: "alqueires", "meia quarta", "celamim", "m2",
                "hectares"). Quantidades como "um", "meia", "3 1/2".
              </p>
            </div>

            <div className="md:col-span-7">
              <Input
                id="area-sum-input"
                type="text"
                autoComplete="off"
                spellCheck={false}
                value={rawInput}
                onChange={(e) => setRawInput(e.target.value)}
                placeholder="2 alqueires, meia quarta, um celamim e 240 m2"
                className="bg-field-input font-mono text-base h-11 dark:bg-field-input font-bold border-foreground/60 dark:border-foreground/60 focus-visible:ring-ring/40 transition-colors"
                aria-label="Digite a composição de áreas do imóvel"
              />
              <div className="flex items-center gap-1.5 mt-1.5 md:mt-1">
                <button
                  type="button"
                  className="inline-flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded px-1 py-0.5"
                  aria-label="Copiar o texto digitado"
                  onClick={() => {
                    navigator.clipboard.writeText(rawInput)
                    setCopiedUnitId('composicao')
                    toast.success('Texto copiado')
                    setTimeout(() => setCopiedUnitId(null), 1800)
                  }}
                  disabled={!rawInput}
                >
                  {copiedUnitId === 'composicao' ? (
                    <>
                      <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                      <span>Copiado</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" aria-hidden="true" />
                      <span>Copiar texto</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Total em todas as unidades (mesmo padrão visual das demais seções) */}
        <div className="space-y-2.5">
          {AREA_UNITS.map((unit) => {
            const value = hasResult ? convertFromSqMeters(result.totalSqMeters!, unit.id) : null
            const isCopied = copiedUnitId === unit.id
            const symbol = unitSymbolFor(unit, value)

            return (
              <div
                key={unit.id}
                className="group relative rounded-xl border p-3 sm:p-3.5 border-border/50 bg-field-unit hover:border-border/80 transition-all duration-200"
              >
                <div className="grid grid-cols-1 md:grid-cols-12 gap-3 md:items-start">
                  <div className="md:col-span-5 space-y-0.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm sm:text-base font-semibold text-foreground">
                        {unit.name}
                      </span>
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

                  <div className="md:col-span-7">
                    <div className="relative">
                      <Input
                        readOnly
                        tabIndex={-1}
                        type="text"
                        value={value !== null ? formatBrazilianNumber(value) : ''}
                        placeholder="0,00"
                        aria-label={`Total em ${unit.plural}`}
                        className="bg-field-input font-mono text-base h-11 pr-12 dark:bg-field-input font-medium"
                      />
                      <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 whitespace-nowrap text-xs font-mono text-muted-foreground font-semibold">
                        {symbol}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 mt-1.5 md:mt-1">
                      <button
                        type="button"
                        className="inline-flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded px-1 py-0.5"
                        aria-label={`Copiar total em ${unit.name}`}
                        onClick={() =>
                          value !== null &&
                          handleCopy(unit.id, formatBrazilianNumber(value), symbol)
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

        {/* Detalhe da composição reconhecida + aviso amigável de trechos não interpretados */}
        {(hasResult || result.unparsedSegments.length > 0) && (
          <div className="mt-4 rounded-xl bg-muted/30 border border-border/60 p-3 sm:p-4 text-xs text-muted-foreground space-y-1.5">
            {hasResult && (
              <>
                <p className="font-medium text-foreground flex items-center gap-1.5">
                  <Sigma className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                  Composição reconhecida:
                </p>
                <p className="leading-relaxed">
                  {result.segments.map(formatDetail).join(' + ')} ={' '}
                  <strong>{formatBrazilianNumber(result.totalSqMeters!)} m²</strong>
                </p>
              </>
            )}
            {result.unparsedSegments.length > 0 && (
              <p className="flex items-start gap-1.5 text-amber-700 dark:text-amber-400">
                <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  Não foi possível interpretar:{' '}
                  {result.unparsedSegments.map((s) => `"${s}"`).join(', ')}. Verifique a escrita — o
                  restante da soma segue valendo.
                </span>
              </p>
            )}
          </div>
        )}

        {/* Dica de formatos aceitos */}
        <p className="text-[11px] text-muted-foreground/80 leading-relaxed">{AREA_SUM_HINT}</p>
      </CardContent>
    </Card>
  )
}
