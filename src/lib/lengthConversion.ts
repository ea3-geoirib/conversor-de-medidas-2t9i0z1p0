/**
 * Unidades de comprimento do Conversor de Medidas (interior paulista).
 * Tudo calculado localmente (regras fixas), sem chamadas externas nem IA.
 * Ordem crescente lógica pedida pelo usuário:
 * mm → cm → palmo → m → vara → braça → km → légua
 */

export interface LengthUnit {
  id: string
  name: string
  plural: string
  symbol: string
  pluralSymbol?: string // rótulo no plural, usado quando o valor exibido é >= 2
  factorInMeters: number // quantos metros vale 1 unidade
  description: string
  formulaHint?: string
  exampleLabel: string // texto do atalho "Exemplos rápidos"
}

export const LENGTH_UNITS: LengthUnit[] = [
  {
    id: 'mm',
    name: 'Milímetro',
    plural: 'Milímetros',
    symbol: 'mm',
    factorInMeters: 0.001,
    description: '1/1.000 do metro',
    formulaHint: '1 mm = 0,001 m',
    exampleLabel: 'milímetro',
  },
  {
    id: 'cm',
    name: 'Centímetro',
    plural: 'Centímetros',
    symbol: 'cm',
    factorInMeters: 0.01,
    description: '1/100 do metro',
    formulaHint: '1 cm = 0,01 m',
    exampleLabel: 'centímetro',
  },
  {
    id: 'palmo',
    name: 'Palmo',
    plural: 'Palmos',
    symbol: 'palmo',
    pluralSymbol: 'palmos',
    factorInMeters: 0.22,
    description: '1/5 da vara = 0,22 m',
    formulaHint: '1 palmo = 0,22 m',
    exampleLabel: 'palmo (0,22 m)',
  },
  {
    id: 'm',
    name: 'Metro',
    plural: 'Metros',
    symbol: 'm',
    factorInMeters: 1,
    description: 'Unidade base do Sistema Internacional',
    exampleLabel: 'metro',
  },
  {
    id: 'vara',
    name: 'Vara',
    plural: 'Varas',
    symbol: 'vara',
    pluralSymbol: 'varas',
    factorInMeters: 1.1,
    description: '5 palmos = 1,1 m',
    formulaHint: '1 vara = 1,10 m',
    exampleLabel: 'vara (1,10 m)',
  },
  {
    id: 'braca',
    name: 'Braça',
    plural: 'Braças',
    symbol: 'braça',
    pluralSymbol: 'braças',
    factorInMeters: 2.2,
    description: '2 varas = 2,2 m',
    formulaHint: '1 braça = 2,20 m',
    exampleLabel: 'braça (2,20 m)',
  },
  {
    id: 'km',
    name: 'Quilômetro',
    plural: 'Quilômetros',
    symbol: 'km',
    factorInMeters: 1000,
    description: '1.000 m',
    formulaHint: '1 km = 1.000 m',
    exampleLabel: 'quilômetro',
  },
  {
    id: 'legua',
    name: 'Légua',
    plural: 'Léguas',
    symbol: 'légua',
    pluralSymbol: 'léguas',
    factorInMeters: 6600,
    description: '3.000 braças = 6.600 m',
    formulaHint: '1 légua = 6.600 m',
    exampleLabel: 'légua (6.600 m)',
  },
]

/**
 * Rótulo da unidade conforme o valor exibido: plural quando o valor arredondado
 * (mesma precisão da exibição) for igual ou superior a 2. Unidades sem pluralSymbol
 * (mm, cm, m, km) mantêm sempre o mesmo rótulo.
 */
export function lengthSymbolFor(unit: LengthUnit, value: number | null): string {
  if (!unit.pluralSymbol || value === null || !Number.isFinite(value)) return unit.symbol
  const shown = Math.round(value * 10000) / 10000
  return shown >= 2 ? unit.pluralSymbol : unit.symbol
}

/**
 * Nome completo da unidade para rótulos: plural quando o valor exibido
 * (arredondado com a mesma precisão da exibição) é igual ou superior a 2;
 * singular nos demais casos (incluindo campo vazio). O símbolo continua
 * governado por lengthSymbolFor (mm, cm, m e km permanecem invariáveis).
 */
export function lengthNameFor(unit: LengthUnit, value: number | null): string {
  if (value === null || !Number.isFinite(value)) return unit.name
  const shown = Math.round(value * 10000) / 10000
  return shown >= 2 ? unit.plural : unit.name
}

/** Converte de uma unidade de comprimento para metros. */
export function convertLengthToMeters(value: number, fromUnitId: string): number {
  const unit = LENGTH_UNITS.find((u) => u.id === fromUnitId)
  if (!unit) return 0
  return value * unit.factorInMeters
}

/** Converte de metros para qualquer unidade de comprimento. */
export function convertLengthFromMeters(meters: number, toUnitId: string): number {
  const unit = LENGTH_UNITS.find((u) => u.id === toUnitId)
  if (!unit || unit.factorInMeters === 0) return 0
  return meters / unit.factorInMeters
}
