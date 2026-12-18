/**
 * Parser determinístico de soma de áreas (texto livre por regras fixas — sem IA).
 * Aceita composições como:
 *   "2 alqueires, meia quarta, um celamim e 240 m2"
 *   "1 alq e meio, 3 tarefas 15² e 750 m²"
 *   "2,5 hectares"
 *
 * Regras:
 * - Divide o texto em trechos separados por vírgula ou pela conjunção "e".
 * - Cada trecho deve ter uma QUANTIDADE e uma UNIDADE:
 *   * quantidade: número ("2", "2,5", "0,5"), fração ("3 1/2"), ou palavras
 *     ("um", "uma", "dois", "duas", "meio", "meia");
 *   * unidade: formas escritas das unidades de área do app. "quarta" aceita o
 *     multiplicador de meia: "meia quarta" = 0,5 × 6.050 = 3.025 m² (padrão paulista).
 * - Trechos só com número (sem unidade) não são aceitos — a soma precisa da unidade
 *   explícita. Quando um trecho não pode ser interpretado, ele volta em
 *   "unparsedSegments" para o app avisar de forma amigável sem travar o resto.
 */

import { AREA_UNITS } from '@/lib/areaConversion'

export interface AreaSumSegment {
  text: string
  value: number // em m²
  quantity: number // quantidade declarada
  unitName: string // rótulo da unidade reconhecida (singular)
}

export interface AreaSumParseResult {
  segments: AreaSumSegment[]
  totalSqMeters: number | null // null quando nada foi interpretado
  unparsedSegments: string[] // trechos que não puderam ser interpretados
}

/** Multiplicadores escritos por extenso aceitos antes da unidade. */
const QUANTITY_WORDS: Record<string, number> = {
  um: 1,
  uma: 1,
  dois: 2,
  duas: 2,
  tres: 3,
  quatro: 4,
  cinco: 5,
  meio: 0.5,
  meia: 0.5,
}

/**
 * Definições das unidades reconhecíveis no texto. Cada forma é uma regex (case
 * insensitive). Valores em m² batem com AREA_UNITS do app.
 */
interface UnitPattern {
  unitId: string
  unitName: string
  sqMeters: number
  /** Multiplicador "meio/meia": a unidade aceita "meia quarta"? */
  halfable: boolean
  forms: RegExp[]
}

const UNIT_PATTERNS: UnitPattern[] = [
  // Alqueire paulista — também "alq", "alq." e "alqueires paulistas"
  {
    unitId: 'alqueire_paulista',
    unitName: 'alq. paulista',
    sqMeters: 24200,
    halfable: true,
    forms: [/^(?:alq\.?|alqueires?)(?:\s+paulistas?)?$/, /^(?:alqueires?|alq\.?)\s+paulistas?$/],
  },
  // Quarta (padrão paulista: 50 × 25 braças = 6.050 m²) — aceita "meia quarta"
  {
    unitId: 'quarta',
    unitName: 'quarta',
    sqMeters: 6050,
    halfable: true,
    forms: [/^quartas?$/],
  },
  // Hectare
  {
    unitId: 'hectare',
    unitName: 'hectare',
    sqMeters: 10000,
    halfable: true,
    forms: [/^(?:ha|hectares?)$/],
  },
  // m² (m2, metros quadrados, m²)
  {
    unitId: 'm2',
    unitName: 'm²',
    sqMeters: 1,
    halfable: true,
    forms: [/^(?:m²|m2|metros?\s+quadrados?|mtrs?\s+quadrados?)$/],
  },
  // km²
  {
    unitId: 'km2',
    unitName: 'km²',
    sqMeters: 1000000,
    halfable: true,
    forms: [/^(?:km²|km2|quil[oô]metros?\s+quadrados?)$/],
  },
  // Celamim (ou selamim)
  {
    unitId: 'celamim',
    unitName: 'celamim',
    sqMeters: 1512.5,
    halfable: true,
    forms: [/^(?:celamins?|selamins?)$/],
  },
  // Tarefa 12,5×12,5 (756,25 m²) — só quando o tamanho está explícito
  {
    unitId: 'tarefa_125',
    unitName: 'tarefa (12,5²)',
    sqMeters: 756.25,
    halfable: true,
    forms: [/^tarefas?\b.*\b12,5\b/],
  },
  // Tarefa 15×15 (1.089 m²)
  {
    unitId: 'tarefa_150',
    unitName: 'tarefa (15²)',
    sqMeters: 1089,
    halfable: true,
    forms: [/^tarefas?\b.*\b15\b/],
  },
  // Litro (605 m²)
  {
    unitId: 'litro',
    unitName: 'litro',
    sqMeters: 605,
    halfable: true,
    forms: [/^litros?$/],
  },
  // Palmo quadrado (0,0484 m²)
  {
    unitId: 'palmo_quadrado',
    unitName: 'palmo quadrado',
    sqMeters: 0.0484,
    halfable: true,
    forms: [/^palmos?\s+quadrados?$/],
  },
  // Braça quadrada (4,84 m²)
  {
    unitId: 'braca_quadrada',
    unitName: 'braça quadrada',
    sqMeters: 4.84,
    halfable: true,
    forms: [/^(?:bra[çc]as?|bracas?)\s+quadradas?$/],
  },
]

/** Converte "um", "dois", "meia" etc. — retorna null se não for palavra conhecida. */
function parseQuantityWord(word: string): number | null {
  const normalized = word
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
  return QUANTITY_WORDS[normalized] ?? null
}

/**
 * Interpreta um número no estilo já usado nos campos de área:
 * "2", "2,5", "0,5", "3 1/2", "1/2", com pontos de milhar opcionais.
 */
function parseNumericQuantity(text: string): number | null {
  let t = text.trim().toLowerCase()
  if (t === '') return null
  // Espaço como milhar ("24 200")
  t = t.replace(/(\d)\s+(?=\d{3}\b)/g, '$1')

  // Fração simples: "3 1/2" ou "1/2"
  const frac = t.match(/^(\d*)\s*(\d{1,6})\s*\/\s*(\d{1,6})$/)
  if (frac) {
    const whole = frac[1] ? Number(frac[1]) : 0
    const num = Number(frac[2])
    const den = Number(frac[3])
    if (num <= 0 || den <= 0) return null
    return whole + num / den
  }

  // Vírgula decimal
  if (t.includes(',')) {
    const cleaned = t.replace(/\./g, '').replace(',', '.')
    if (!/^\d+(\.\d+)?$/.test(cleaned)) return null
    const n = Number(cleaned)
    return Number.isFinite(n) ? n : null
  }

  // Ponto como milhar (24.200) ou decimal (3.5)
  const points = (t.match(/\./g) || []).length
  if (points > 1 || (points === 1 && /^\d{1,3}(\.\d{3})+$/.test(t))) {
    const cleaned = t.replace(/\./g, '')
    if (!/^\d+$/.test(cleaned)) return null
    return Number(cleaned)
  }
  if (!/^\d+(\.\d+)?$/.test(t)) return null
  const n = Number(t)
  return Number.isFinite(n) ? n : null
}

/**
 * Interpreta UM trecho (quantidade + unidade). Retorna o segmento ou null.
 */
function parseSegment(rawSegment: string): AreaSumSegment | null {
  let text = rawSegment.trim()
  if (text === '') return null

  // Normaliza: minúsculas, espaços simples
  let lower = text.toLowerCase()
  lower = lower.replace(/\s+/g, ' ').trim()

  // Sufixo "e meio" colado à unidade ("1 alq e meio"): tira do fim ANTES de achar a unidade
  let halfSuffix = false
  const halfSuffixRe = /\s+e\s+(?:meio|meia|metade)$/i
  if (halfSuffixRe.test(lower)) {
    halfSuffix = true
    lower = lower.replace(halfSuffixRe, '').trim()
  }

  // 1) Detecta a unidade: varre do fim para o começo procurando a maior forma que fecha
  let unitMatch: UnitPattern | null = null
  let unitStart = -1
  let quantityText = ''
  let explicitHalf = false

  for (let start = 0; start < lower.length && !unitMatch; start++) {
    const tail = lower.slice(start)
    for (const pattern of UNIT_PATTERNS) {
      for (const form of pattern.forms) {
        if (form.test(tail)) {
          unitMatch = pattern
          unitStart = start
          quantityText = lower.slice(0, start).trim()
          break
        }
      }
      if (unitMatch) break
    }
  }
  if (!unitMatch) return null

  // 2) Multiplicador "meio/meia" ANTES da unidade ("meia quarta" = 0,5 quarta)
  let quantity: number | null = null
  let q = quantityText
  if (unitMatch.halfable) {
    const halfRe = /\b(meio|meia)\b$/i
    const halfM = q.match(halfRe)
    if (halfM) {
      explicitHalf = true
      q = q.replace(halfRe, '').trim()
    }
  }

  // 3) Conjunção "e" no meio da quantidade ("um e meio", "3 e meio") — sem ação
  // aqui: o "e meio" já foi tratado no começo de parseSegment (halfSuffix).

  // 4) Interpreta a quantidade restante
  if (q === '') {
    quantity = explicitHalf ? 0.5 : null
  } else {
    const word = parseQuantityWord(q)
    if (word !== null) {
      quantity = word
      if (explicitHalf) return null // "meia meia" — não faz sentido
    } else {
      const num = parseNumericQuantity(q)
      if (num !== null) quantity = num
    }
  }

  if (quantity === null) return null
  const finalQuantity = halfSuffix ? quantity + 0.5 : quantity
  if (!Number.isFinite(finalQuantity) || finalQuantity <= 0) return null

  const value = finalQuantity * unitMatch.sqMeters
  return {
    text: rawSegment.trim(),
    quantity: finalQuantity,
    unitName: unitMatch.unitName,
    value: Number.isFinite(value) ? value : 0,
  }
}

/**
 * Divide o texto em trechos: vírgula ou " e " (com espaço em volta).
 * "2 alqueires, meia quarta, um celamim e 240 m2" →
 *   ["2 alqueires", "meia quarta", "um celamim", "240 m2"]
 * "1 alq e meio, 3 tarefas 15²" → ["1 alq e meio", "3 tarefas 15²"]
 * (o " e " seguido de meio/meia/metade NÃO separa — é fração do trecho anterior)
 */
function splitIntoSegments(raw: string): string[] {
  return raw
    .replace(/\n/g, ' ')
    .split(/\s*,\s*|\s+e\s+(?!meio\b|meia\b|metade\b)/i)
    .map((s) => s.trim())
    .filter((s) => s !== '')
}

/**
 * Frases de introdução comuns que o usuário escreve antes da composição
 * ("um imóvel rural com a área de 2 alqueires…"). São removidas do início do
 * texto antes da divisão em trechos — regras fixas, nada de IA.
 */
const PREAMBLE_PATTERNS: RegExp[] = [
  /^\s*um?a?\s+im[oó]vel\s+rural\s+com\s+(?:a\s+)?[áa]rea\s+(?:total\s+)?de\s+/i,
  /^\s*um?a?\s+im[oó]vel\s+rural\s+de\s+/i,
  /^\s*um?a?\s+im[oó]vel\s+(?:rural\s+)?com\s+(?:a\s+)?[áa]rea\s+(?:total\s+)?de\s+/i,
  /^\s*um?a?\s+im[oó]vel\s+(?:rural\s+)?de\s+/i,
  /^\s*im[oó]vel\s+(?:rural\s+)?(?:com\s+(?:a\s+)?[áa]rea\s+(?:total\s+)?de\s+|[áa]rea\s+(?:total\s+)?de\s+)/i,
  /^\s*com\s+(?:a\s+)?[áa]rea\s+(?:total\s+)?de\s+/i,
  /^\s*[áa]rea\s+(?:total\s+)?de\s+/i,
]

function stripPreamble(raw: string): string {
  let text = raw.replace(/\n/g, ' ')
  for (let i = 0; i < 3; i++) {
    let stripped = text
    for (const re of PREAMBLE_PATTERNS) {
      stripped = stripped.replace(re, '')
      if (stripped !== text) break
    }
    if (stripped === text) break
    text = stripped
  }
  return text
}

/**
 * Ponto de entrada: interpreta a composição completa do imóvel e devolve os
 * segmentos reconhecidos (em m²), o total e os trechos problemáticos.
 */
export function parseAreaSum(raw: string): AreaSumParseResult {
  const segments: AreaSumSegment[] = []
  const unparsedSegments: string[] = []

  if (raw.trim() === '') {
    return { segments: [], totalSqMeters: null, unparsedSegments: [] }
  }

  for (const seg of splitIntoSegments(stripPreamble(raw))) {
    const parsed = parseSegment(seg)
    if (parsed) {
      segments.push(parsed)
    } else {
      unparsedSegments.push(seg)
    }
  }

  const totalSqMeters = segments.length > 0 ? segments.reduce((acc, s) => acc + s.value, 0) : null

  return { segments, totalSqMeters, unparsedSegments }
}

/**
 * Lista de formas de unidade aceitas, para a dica da tela (texto fixo, sem IA).
 */
export const AREA_SUM_HINT =
  'Exemplos: "2 alqueires, meia quarta, um celamim e 240 m2" · "1 alq e meio, 3 tarefas 15² e 750 m²" · "2,5 hectares e 12 celamins"'
