import { parseAreaInput } from '@/lib/areaInputParser'

export interface AreaUnit {
  id: string
  name: string
  plural: string
  symbol: string
  pluralSymbol?: string // rótulo no plural, usado quando o valor exibido é >= 2 (só unidades sem abreviação-padrão)
  factorInSqMeters: number // quantos m² vale 1 unidade
  description: string
  formulaHint?: string
}

/**
 * Unidades definidas estritamente segundo as regras do usuário.
 * Ordem: alqueire paulista e hectare no topo (pedidos do usuário); as demais
 * unidades mantêm a ordem relativa original:
 * 1. Alqueire paulista (24.200 m²) — SOMENTE o paulista
 * 2. Hectare (10.000 m²)
 * 3. m² (1)
 * 4. Palmo quadrado (0,0484 m² — palmo de 0,22 m)
 * 5. Braça quadrada (4,84 m² — braça de 2,2 m)
 * 6. Celamim (1.512,5 m² — 1/16 do alq. paulista)
 * 7. Tarefa (12,5×12,5 braças) = 756,25 m²
 * 8. Tarefa (15×15 braças) = 1.089 m²
 * 9. Quilômetro quadrado (1.000.000 m²)
 */
export const AREA_UNITS: AreaUnit[] = [
  {
    id: 'alqueire_paulista',
    name: 'Alqueire paulista',
    plural: 'Alqueires paulistas',
    symbol: 'alq. paulista',
    factorInSqMeters: 24200,
    description: '5.000 braças² = 24.200 m² (2,42 ha)',
    formulaHint: '1 alqueire = 24.200 m²',
  },
  {
    id: 'hectare',
    name: 'Hectare',
    plural: 'Hectares',
    symbol: 'ha',
    factorInSqMeters: 10000,
    description: '100 m × 100 m = 10.000 m²',
    formulaHint: '1 ha = 10.000 m²',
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
    id: 'palmo_quadrado',
    name: 'Palmo quadrado',
    plural: 'Palmos quadrados',
    symbol: 'palmo²',
    pluralSymbol: 'palmos²',
    factorInSqMeters: 0.0484,
    description: '0,22 m × 0,22 m = 0,0484 m²',
    formulaHint: '1 palmo² = 0,0484 m²',
  },
  {
    id: 'braca_quadrada',
    name: 'Braça quadrada',
    plural: 'Braças quadradas',
    symbol: 'braça²',
    pluralSymbol: 'braças²',
    factorInSqMeters: 4.84,
    description: 'Braça linear de 2,2 m (2,2 × 2,2 = 4,84 m²)',
    formulaHint: '1 braça² = 4,84 m²',
  },
  {
    id: 'celamim',
    name: 'Celamim',
    plural: 'Celamins',
    symbol: 'celamim',
    pluralSymbol: 'celamins',
    factorInSqMeters: 1512.5,
    description: '1/16 do alq. paulista',
    formulaHint: '1 celamim = 1.512,5 m²',
  },
  {
    id: 'tarefa_125',
    name: 'Tarefa (12,5 × 12,5 braças)',
    plural: 'Tarefas (12,5 × 12,5)',
    symbol: 'tarefa (12,5²)',
    pluralSymbol: 'tarefas (12,5²)',
    factorInSqMeters: 756.25,
    description: '12,5 × 12,5 braças = 756,25 m²',
    formulaHint: '1 tarefa = 756,25 m²',
  },
  {
    id: 'tarefa_150',
    name: 'Tarefa (15 × 15 braças)',
    plural: 'Tarefas (15 × 15)',
    symbol: 'tarefa (15²)',
    pluralSymbol: 'tarefas (15²)',
    factorInSqMeters: 1089,
    description: '15 × 15 braças = 1.089 m²',
    formulaHint: '1 tarefa = 1.089 m²',
  },
  {
    id: 'km2',
    name: 'Quilômetro quadrado',
    plural: 'Quilômetros quadrados',
    symbol: 'km²',
    factorInSqMeters: 1000000,
    description: '1.000 m × 1.000 m = 1.000.000 m² (100 ha)',
    formulaHint: '1 km² = 1.000.000 m²',
  },
]

/**
 * Rótulo da unidade conforme o valor exibido: plural quando o valor arredondado
 * (mesma precisão da exibição) for igual ou superior a 2. Unidades sem pluralSymbol
 * (m², ha, km², alq. paulista) mantêm sempre o mesmo rótulo.
 */
export function unitSymbolFor(unit: AreaUnit, value: number | null): string {
  if (!unit.pluralSymbol || value === null || !Number.isFinite(value)) return unit.symbol
  const shown = Math.round(value * 10000) / 10000
  return shown >= 2 ? unit.pluralSymbol : unit.symbol
}

/**
 * Nome completo da unidade para rótulos: plural quando o valor exibido
 * (arredondado com a mesma precisão da exibição) é igual ou superior a 2;
 * singular nos demais casos (incluindo campo vazio). O símbolo continua
 * governado por unitSymbolFor (alq. paulista permanece invariável).
 */
export function areaNameFor(unit: AreaUnit, value: number | null): string {
  if (value === null || !Number.isFinite(value)) return unit.name
  const shown = Math.round(value * 10000) / 10000
  return shown >= 2 ? unit.plural : unit.name
}

/**
 * Converte de uma unidade de origem para metros quadrados
 */
export function convertToSqMeters(value: number, fromUnitId: string): number {
  const unit = AREA_UNITS.find((u) => u.id === fromUnitId)
  if (!unit) return 0
  return value * unit.factorInSqMeters
}

/**
 * Converte de metros quadrados para qualquer unidade
 */
export function convertFromSqMeters(sqMeters: number, toUnitId: string): number {
  const unit = AREA_UNITS.find((u) => u.id === toUnitId)
  if (!unit || unit.factorInSqMeters === 0) return 0
  return sqMeters / unit.factorInSqMeters
}

/**
 * Analisa string digitada pelo usuário aceitando vírgula ou ponto como separador decimal,
 * frações simples, "e meio" e dimensões largura×comprimento (regras determinísticas).
 * Delega ao parser de texto livre (areaInputParser) e mantém a assinatura antiga.
 */
export function parseBrazilianNumber(raw: string): number | null {
  return parseAreaInput(raw)
}

/**
 * Formata um número para o padrão brasileiro com precisão inteligente.
 * Se o número for inteiro, não mostra casas desnecessárias.
 * Se tiver casas decimais, mostra com precisão proporcional (até 6 casas significativas).
 */
export function formatBrazilianNumber(value: number, maxDecimals: number = 6): string {
  if (!Number.isFinite(value) || value < 0) return '0'
  if (value === 0) return '0'

  // Para valores muito grandes ou exatos
  if (Math.abs(value - Math.round(value)) < 1e-9) {
    return new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 }).format(Math.round(value))
  }

  // Ajusta casas decimais para não cortar dízimas curtas
  let decimals = 4
  if (value < 0.0001) decimals = 6
  else if (value < 0.01) decimals = 5
  else if (value >= 1000) decimals = Math.min(3, maxDecimals)
  else decimals = Math.min(4, maxDecimals)

  // Formatação pt-BR padrão
  const formatted = new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: 0,
    maximumFractionDigits: decimals,
  }).format(value)

  return formatted
}
