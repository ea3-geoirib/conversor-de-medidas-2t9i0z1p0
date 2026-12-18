/**
 * Parser de texto livre determinístico para os campos de área do Conversor de Medidas.
 * Tudo calculado localmente (regras fixas), sem chamadas externas nem IA.
 *
 * Formatos aceitos:
 * - "3,5"      → 3,5 (vírgula como decimal)
 * - "3.5"      → 3,5 (ponto como decimal)
 * - "24.200"   → 24200 (ponto como milhar; grupos exatos de 3 dígitos)
 * - "24 200"   → 24200 (espaço como milhar opcional)
 * - "3 1/2"    → 3,5 (número inteiro + fração simples)
 * - "1/2"      → 0,5 (fração pura)
 * - "3 alq e meio" → 3,5 (palavras de unidade são ignoradas; "e meio" soma 0,5)
 * - "meio"     → 0,5
 * - "10×20 m"  → 200 (dimensões largura × comprimento → área, em m²)
 */

/** Palavras de "metade" que podem acompanhar um número, ex.: "3 e meio", "meio alqueire". */
const HALF_WORDS = ['meio', 'meia', 'metade']

/** Palavras de unidade aceitas junto ao número e ignoradas na interpretação. */
const UNIT_WORDS_RE =
  /\b(?:m²|m2|km²|km2|ha|hectares|hectare|alqueires|alqueire|alq|metros|metro|m|braças|braça|varas|vara|palmos|palmo|léguas|leguas|légua|legua|mm|cm|km)\b/g

/**
 * Interpreta uma expressão simples: número com vírgula/ponto, espaço de milhar opcional,
 * fração simples ("3 1/2", "1/2") e "e meio"/"meio" (soma 0,5).
 * Retorna null quando não reconhece a expressão.
 */
function parseNumberExpression(raw: string): number | null {
  let text = raw.trim().toLowerCase()
  if (text === '') return null

  // Remove palavras de unidade em qualquer posição (ex.: "3 alq e meio" → "3 e meio")
  text = text.replace(UNIT_WORDS_RE, ' ').trim()
  if (text === '') return null

  // "e meio" / "e meia" / "e metade" no fim: soma 0,5
  let halfSuffix = false
  for (const word of HALF_WORDS) {
    const re = new RegExp(`\\s*e\\s+${word}$`)
    if (re.test(text)) {
      halfSuffix = true
      text = text.replace(re, '').trim()
      break
    }
  }

  // "meio" / "meia" / "metade" sozinho = 0,5
  if (/^(meio|meia|metade)$/.test(text)) {
    return 0.5
  }

  // Remove espaços de milhar (espaços entre grupos de exatamente 3 dígitos)
  text = text.replace(/(\d)\s+(?=\d{3}\b)/g, '$1')

  // Fração simples: "inteiro numerador/denominador" ou apenas "numerador/denominador"
  const fractionMatch = text.match(/^(-?\d*)\s*(\d{1,6})\s*\/\s*(\d{1,6})$/)
  if (fractionMatch) {
    const wholePart = fractionMatch[1] && fractionMatch[1] !== '' ? Number(fractionMatch[1]) : 0
    const num = Number(fractionMatch[2])
    const den = Number(fractionMatch[3])
    if (!Number.isFinite(wholePart) || num <= 0 || den <= 0) return null
    const value = Math.abs(wholePart) + num / den
    return wholePart < 0 ? -value : value
  }

  // Vírgula como decimal (ex.: "3,5"); remove pontos de milhar na presença de vírgula
  if (text.includes(',')) {
    const cleaned = text.replace(/\./g, '').replace(/,/g, '.')
    if (!/^-?\d+(\.\d+)?$/.test(cleaned)) return null
    const parsed = Number(cleaned)
    if (!Number.isFinite(parsed)) return null
    return halfSuffix ? parsed + 0.5 : parsed
  }

  // Sem vírgula: pontos podem ser milhar (24.200) ou decimal (3.5).
  const pointCount = (text.match(/\./g) || []).length
  if (pointCount > 1 || (pointCount === 1 && /^\d{1,3}(\.\d{3})+$/.test(text))) {
    // Múltiplos pontos ou grupos exatos de 3 dígitos = milhar
    const cleaned = text.replace(/\./g, '')
    if (!/^-?\d+$/.test(cleaned)) return null
    const parsed = Number(cleaned)
    if (!Number.isFinite(parsed)) return null
    return halfSuffix ? parsed + 0.5 : parsed
  }

  if (!/^-?\d+(\.\d+)?$/.test(text)) return null
  const parsed = Number(text)
  if (!Number.isFinite(parsed)) return null
  return halfSuffix ? parsed + 0.5 : parsed
}

/**
 * Interpreta dimensões no formato largura × comprimento e devolve a área resultante.
 * Aceita "×", "x" ou "X" como separador; cada dimensão pode ser "10", "10,5" ou "10 1/2",
 * com unidade opcional ("m", "m²", "metros") após cada número ou apenas no fim.
 * Exemplos: "10x20 m", "10 × 20", "27,5x55 m", "10 1/2 x 20 m", "3 e meio x 4 m".
 * Retorna null quando não está no formato de dimensões.
 */
function parseDimensionsExpression(raw: string): number | null {
  // Separa em dois lados pelo separador de multiplicação
  const parts = raw.trim().split(/\s*[×xX]\s*/)
  if (parts.length !== 2) return null

  const parseSide = (side: string): number | null => {
    // parseNumberExpression já ignora palavras de unidade e aceita "e meio"
    return parseNumberExpression(side)
  }

  const w = parseSide(parts[0])
  const h = parseSide(parts[1])
  if (w === null || h === null) return null
  const area = w * h
  return Number.isFinite(area) ? area : null
}

/**
 * Ponto de entrada do parser de texto livre. Tenta primeiro dimensões (largura × comprimento)
 * e depois expressão numérica simples. Retorna null quando nada é reconhecido.
 * Palavras de unidade junto ao número ("3 alq e meio", "10×20 m") são ignoradas —
 * o valor é sempre interpretado na unidade do campo em que foi digitado.
 */
export function parseAreaInput(raw: string): number | null {
  if (!raw) return null
  const dimensions = parseDimensionsExpression(raw)
  if (dimensions !== null) return dimensions
  return parseNumberExpression(raw)
}

/**
 * Formata o texto ENQUANTO o usuário digita, inserindo o ponto de milhar brasileiro
 * (ex.: "24200" → "24.200"), sem atrapalhar a digitação:
 * - só reformata quando o texto é um inteiro puro (com espaços de milhar opcionais)
 *   ou já está agrupado em milhares;
 * - textos em progresso ("3,", "3.5", "1/2", "10×20 m", "3 e meio") voltam intactos.
 */
export function formatTypingArea(raw: string): string {
  const text = raw.trim()
  if (text === '') return raw
  // Somente dígitos: agrupa com pontos de milhar
  if (/^\d+$/.test(text)) {
    return text.replace(/\B(?=(\d{3})+(?!\d))/g, '.')
  }
  // Já agrupado com pontos ("24.200"): mantém
  if (/^\d{1,3}(\.\d{3})+$/.test(text)) return text
  // Espaço como milhar ("24 200"): troca por ponto
  if (/^\d{1,3}(\s\d{3})+$/.test(text)) return text.replace(/\s/g, '.')
  // Qualquer outra coisa (decimais em progresso, frações, dimensões): intacta
  return raw
}
