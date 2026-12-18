import { useEffect, useState } from 'react'
import { parseAndConvertCoordinates } from '@/lib/coordConversion'
import { CLEAR_ALL_EVENT } from '@/lib/clearAll'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Copy, Check, Compass, AlertCircle, Sparkles, RotateCcw, MapPin } from 'lucide-react'
import { toast } from 'sonner'

export function CoordinatesConverterSection() {
  const [inputCoords, setInputCoords] = useState<string>('-23.5505, -46.6333')
  const [copiedKey, setCopiedKey] = useState<string | null>(null)

  const result = parseAndConvertCoordinates(inputCoords)

  const handleCopy = (text: string, label: string, key: string) => {
    navigator.clipboard.writeText(text)
    setCopiedKey(key)
    toast.success(`${label} copiado!`)
    setTimeout(() => {
      setCopiedKey(null)
    }, 1800)
  }

  const setExample = (sample: string) => {
    setInputCoords(sample)
  }

  const handleReset = () => {
    setInputCoords('')
    toast.success('Campo de coordenadas limpo')
  }

  // O botão "Zerar tudo" (na seção de áreas) também limpa o campo de coordenadas
  useEffect(() => {
    const handleClearAll = () => setInputCoords('')
    window.addEventListener(CLEAR_ALL_EVENT, handleClearAll)
    return () => window.removeEventListener(CLEAR_ALL_EVENT, handleClearAll)
  }, [])

  return (
    <Card className="border border-border/80 shadow-sm bg-card/95 backdrop-blur-xs">
      <CardHeader className="pb-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-sky-500/10 text-sky-600 dark:bg-sky-500/20 dark:text-sky-400 font-semibold text-xs ring-1 ring-sky-500/30">
                02
              </span>
              <CardTitle className="text-xl sm:text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
                Conversor de Coordenadas
              </CardTitle>
            </div>
            <CardDescription className="text-sm text-muted-foreground">
              Digite lat-long em qualquer formato (decimal com sinal, graus/minutos/segundos, com ou
              sem N/S/E/W). Saída em DMS com 3 casas e Decimal KML com 7 casas.
            </CardDescription>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleReset}
              className="h-8 text-xs font-medium gap-1.5"
              aria-label="Limpar campo de coordenadas"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Limpar
            </Button>
          </div>
        </div>

        {/* Exemplos de formatos aceitos */}
        <div className="flex flex-wrap items-center gap-1.5 pt-2 text-xs text-muted-foreground">
          <span className="font-medium text-foreground/80 flex items-center gap-1">
            <Sparkles className="h-3 w-3 text-amber-500" aria-hidden="true" /> Testar formatos:
          </span>
          <button
            type="button"
            onClick={() => setExample('-23.5505, -46.6333')}
            className="rounded-full bg-secondary/80 px-2.5 py-0.5 text-xs text-secondary-foreground hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-colors"
          >
            Decimal com sinal (-23.5505, -46.6333)
          </button>
          <button
            type="button"
            onClick={() => setExample('23°33\'01,8"S, 46°37\'59,9"W')}
            className="rounded-full bg-secondary/80 px-2.5 py-0.5 text-xs text-secondary-foreground hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-colors"
          >
            DMS com S/W (23°33'01,8"S, 46°37'59,9"W)
          </button>
          <button
            type="button"
            onClick={() => setExample('23°33\'01.8" 46°37\'59.9"')}
            className="rounded-full bg-secondary/80 px-2.5 py-0.5 text-xs text-secondary-foreground hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-colors"
          >
            DMS sem hemisfério (assume S e W)
          </button>
        </div>
      </CardHeader>

      <CardContent className="space-y-4 pt-1">
        {/* Campo de Entrada Principal */}
        <div className="space-y-1.5">
          <Label
            htmlFor="coord-input"
            className="text-sm font-semibold text-foreground flex items-center gap-1.5"
          >
            <Compass className="h-4 w-4 text-sky-500" aria-hidden="true" />
            Entrada de Coordenadas (Latitude, Longitude)
          </Label>
          <div className="relative">
            <Input
              id="coord-input"
              type="text"
              autoComplete="off"
              spellCheck={false}
              value={inputCoords}
              onChange={(e) => setInputCoords(e.target.value)}
              placeholder="Ex.: -23.5505, -46.6333 ou 23°33'01,8&quot;S, 46°37'59,9&quot;W"
              className={`font-mono text-base font-medium h-12 pr-10 transition-colors ${
                !result.isValid && inputCoords.trim() !== ''
                  ? 'border-destructive focus-visible:ring-destructive'
                  : 'focus-visible:ring-sky-500/30'
              }`}
              aria-label="Digitar coordenadas latitude e longitude"
            />
            <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
              <MapPin className="h-4 w-4" aria-hidden="true" />
            </div>
          </div>

          {!result.isValid && inputCoords.trim() !== '' && (
            <div className="flex items-center gap-1.5 text-xs text-destructive pt-1">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{result.errorMessage || 'Formato de coordenadas não reconhecido.'}</span>
            </div>
          )}

          {inputCoords.trim() === '' && (
            <p className="text-xs text-muted-foreground">
              Dica: você pode colar coordenadas do Google Maps, GPS agrícola, KML ou anotações de
              campo.
            </p>
          )}
        </div>

        {/* Resultados das Coordenadas Lado a Lado / Empilhados responsivos */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5 pt-1">
          {/* Resultado 1: DMS com 3 casas nos segundos */}
          <div
            className={`rounded-xl border p-4 transition-all ${
              result.isValid
                ? 'border-border/80 bg-gradient-to-b from-card to-muted/20 shadow-xs'
                : 'border-dashed border-border/60 bg-muted/10 opacity-70'
            }`}
          >
            <div className="flex items-center justify-between pb-2 border-b border-border/50 mb-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Graus, Minutos e Segundos (DMS)
                </span>
                <Badge
                  variant="outline"
                  className="text-[10px] font-mono py-0 px-1.5 text-sky-600 dark:text-sky-400 border-sky-500/30"
                >
                  3 casas (s,sss")
                </Badge>
              </div>

              {result.isValid && result.combinedDmsString && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-7 text-xs gap-1 text-muted-foreground hover:text-foreground"
                  onClick={() => handleCopy(result.combinedDmsString!, 'DMS completo', 'dms_all')}
                  aria-label="Copiar par DMS completo"
                >
                  {copiedKey === 'dms_all' ? (
                    <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  Copiar ambos
                </Button>
              )}
            </div>

            {result.isValid && result.lat && result.lng ? (
              <div className="space-y-2.5">
                {/* Latitude DMS */}
                <div className="flex items-center justify-between p-2.5 rounded-lg bg-background border border-border/60">
                  <div className="space-y-0.5">
                    <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                      Latitude
                    </span>
                    <p className="font-mono text-base font-bold text-foreground tracking-tight">
                      {result.lat.dmsString}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-muted-foreground hover:text-foreground"
                    onClick={() => handleCopy(result.lat!.dmsString, 'Latitude DMS', 'dms_lat')}
                    aria-label="Copiar Latitude DMS"
                  >
                    {copiedKey === 'dms_lat' ? (
                      <Check className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </Button>
                </div>

                {/* Longitude DMS */}
                <div className="flex items-center justify-between p-2.5 rounded-lg bg-background border border-border/60">
                  <div className="space-y-0.5">
                    <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                      Longitude
                    </span>
                    <p className="font-mono text-base font-bold text-foreground tracking-tight">
                      {result.lng.dmsString}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-muted-foreground hover:text-foreground"
                    onClick={() => handleCopy(result.lng!.dmsString, 'Longitude DMS', 'dms_lng')}
                    aria-label="Copiar Longitude DMS"
                  >
                    {copiedKey === 'dms_lng' ? (
                      <Check className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </Button>
                </div>

                <div className="pt-1 text-[11px] text-muted-foreground leading-relaxed">
                  Formato: <code>graus°minutos&apos;segundos,sss&quot;H</code> (com 3 casas decimais
                  nos segundos e hemisfério).
                </div>
              </div>
            ) : (
              <div className="py-8 text-center text-xs text-muted-foreground">
                Aguardando coordenadas válidas para exibir formato DMS…
              </div>
            )}
          </div>

          {/* Resultado 2: Decimal KML com 7 casas */}
          <div
            className={`rounded-xl border p-4 transition-all ${
              result.isValid
                ? 'border-border/80 bg-gradient-to-b from-card to-muted/20 shadow-xs'
                : 'border-dashed border-border/60 bg-muted/10 opacity-70'
            }`}
          >
            <div className="flex items-center justify-between pb-2 border-b border-border/50 mb-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Decimal (Padrão KML / GIS)
                </span>
                <Badge
                  variant="outline"
                  className="text-[10px] font-mono py-0 px-1.5 text-emerald-600 dark:text-emerald-400 border-emerald-500/30"
                >
                  7 casas (d.ddddddd)
                </Badge>
              </div>

              {result.isValid && result.combinedKmlString && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-7 text-xs gap-1 text-muted-foreground hover:text-foreground"
                  onClick={() =>
                    handleCopy(result.combinedKmlString!, 'Decimal KML completo', 'kml_all')
                  }
                  aria-label="Copiar par Decimal KML completo"
                >
                  {copiedKey === 'kml_all' ? (
                    <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  Copiar ambos
                </Button>
              )}
            </div>

            {result.isValid && result.lat && result.lng ? (
              <div className="space-y-2.5">
                {/* Latitude Decimal */}
                <div className="flex items-center justify-between p-2.5 rounded-lg bg-background border border-border/60">
                  <div className="space-y-0.5">
                    <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                      Latitude Decimal
                    </span>
                    <p className="font-mono text-base font-bold text-foreground tracking-tight">
                      {result.lat.decimalKmlString}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-muted-foreground hover:text-foreground"
                    onClick={() =>
                      handleCopy(result.lat!.decimalKmlString, 'Latitude Decimal', 'kml_lat')
                    }
                    aria-label="Copiar Latitude Decimal"
                  >
                    {copiedKey === 'kml_lat' ? (
                      <Check className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </Button>
                </div>

                {/* Longitude Decimal */}
                <div className="flex items-center justify-between p-2.5 rounded-lg bg-background border border-border/60">
                  <div className="space-y-0.5">
                    <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                      Longitude Decimal
                    </span>
                    <p className="font-mono text-base font-bold text-foreground tracking-tight">
                      {result.lng.decimalKmlString}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-muted-foreground hover:text-foreground"
                    onClick={() =>
                      handleCopy(result.lng!.decimalKmlString, 'Longitude Decimal', 'kml_lng')
                    }
                    aria-label="Copiar Longitude Decimal"
                  >
                    {copiedKey === 'kml_lng' ? (
                      <Check className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </Button>
                </div>

                <div className="pt-1 text-[11px] text-muted-foreground leading-relaxed">
                  Formato KML padrão com ponto decimal e sinal negativo para hemisférios Sul (S) e
                  Oeste (W).
                </div>
              </div>
            ) : (
              <div className="py-8 text-center text-xs text-muted-foreground">
                Aguardando coordenadas válidas para exibir formato Decimal…
              </div>
            )}
          </div>
        </div>

        {/* Informação sobre as regras de hemisfério aplicadas */}
        <div className="rounded-xl bg-muted/30 border border-border/60 p-3 sm:p-4 text-xs text-muted-foreground space-y-1">
          <p className="font-semibold text-foreground">Regras de hemisfério adotadas:</p>
          <ul className="list-disc list-inside space-y-0.5 leading-relaxed">
            <li>
              <strong>Hemisfério omitido na entrada:</strong> o DMS de saída atribui{' '}
              <strong>S</strong> para latitude e <strong>W</strong> para longitude (padrão Brasil).
            </li>
            <li>
              <strong>Hemisfério explícito na entrada (N/S/E/W):</strong> o DMS mostra exatamente a
              letra digitada.
            </li>
            <li>
              <strong>Decimal de saída:</strong> segue o sinal matemático do número (negativo para
              Sul e Oeste).
            </li>
          </ul>
        </div>
      </CardContent>
    </Card>
  )
}
