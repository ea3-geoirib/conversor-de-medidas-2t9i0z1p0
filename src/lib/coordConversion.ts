export interface ParsedCoordinate {
  degrees: number
  minutes: number
  seconds: number
  hemisphere: 'N' | 'S' | 'E' | 'W' | null
  decimalValue: number
}

export interface CoordinateConversionResult {
  isValid: boolean
  rawInput: string
  errorMessage?: string
  lat?: {
    decimal: number
    degrees: number
    minutes: number
    seconds: number
    hemisphere: 'N' | 'S'
    dmsString: string
    decimalKmlString: string
  }
  lng?: {
    decimal: number
    degrees: number
    minutes: number
    seconds: number
    hemisphere: 'E' | 'W'
    dmsString: string
    decimalKmlString: string
  }
  combinedDmsString?: string
  combinedKmlString?: string
}

/**
 * Converte graus decimais para DMS com precisão de 3 casas decimais nos segundos
 */
export function decimalToDms(
  decimal: number,
  isLatitude: boolean,
  explicitHemisphere?: 'N' | 'S' | 'E' | 'W' | null,
): {
  degrees: number
  minutes: number
  seconds: number
  hemisphere: 'N' | 'S' | 'E' | 'W'
  dmsString: string
} {
  const isNegative = decimal < 0
  const absVal = Math.abs(decimal)

  const degrees = Math.floor(absVal)
  const remainderMinutes = (absVal - degrees) * 60
  const minutes = Math.floor(remainderMinutes)
  let seconds = (remainderMinutes - minutes) * 60

  // Tratamento de arredondamento de segundos para 60.000
  if (Math.round(seconds * 1000) >= 60000) {
    seconds = 0
    // ajustar minutos/graus se estourar
  }

  // Regra do hemisfério:
  // "usar S e W APENAS no DMS quando o hemisfério estiver omitido na entrada;
  // quando o usuário digitar N/S/E/W explícito, mostrar a letra que ele indicou;
  // no decimal de saída vale o sinal do número (negativo = S/W)."
  let hemisphere: 'N' | 'S' | 'E' | 'W'
  if (explicitHemisphere) {
    hemisphere = explicitHemisphere
  } else {
    // Se omitido na entrada:
    // Se o número for negativo, é S (se lat) ou W (se lng).
    // Se o número for positivo sem indicação, a regra diz:
    // "usar S e W APENAS no DMS quando o hemisfério estiver omitido na entrada"
    // Ou seja, hemisfério padrão do usuário no interior de SP/Brasil é Sul e Oeste quando omitido!
    // E se negativo, também corresponde a S e W.
    if (isLatitude) {
      hemisphere = 'S'
    } else {
      hemisphere = 'W'
    }
  }

  // Formatar segundos com exatamente 3 casas decimais e vírgula brasileira
  const secondsFormatted = seconds.toFixed(3).replace('.', ',').padStart(6, '0')
  const minutesFormatted = String(minutes).padStart(2, '0')

  const dmsString = `${degrees}°${minutesFormatted}'${secondsFormatted}"${hemisphere}`

  return {
    degrees,
    minutes,
    seconds,
    hemisphere,
    dmsString,
  }
}

/**
 * Formata decimal com 7 casas decimais (padrão KML internacional d.ddddddd)
 * "no decimal de saída vale o sinal do número (negativo = S/W)"
 */
export function formatKmlDecimal(
  decimal: number,
  hemisphere: 'N' | 'S' | 'E' | 'W' | null,
): string {
  let val = decimal
  // Se o hemisfério for S ou W e o valor for positivo, garantir que fique negativo
  if (hemisphere === 'S' || hemisphere === 'W') {
    val = -Math.abs(val)
  } else if (hemisphere === 'N' || hemisphere === 'E') {
    val = Math.abs(val)
  }
  return val.toFixed(7)
}

/**
 * Analisa uma única parte (latitude ou longitude) em formato DMS ou decimal
 */
export function parseSingleCoordinatePart(
  rawPart: string,
  isLatitude: boolean,
): {
  decimal: number
  explicitHemisphere: 'N' | 'S' | 'E' | 'W' | null
} | null {
  const trimmed = rawPart.trim().toUpperCase()
  if (!trimmed) return null

  // Verificar se há indicação explícita de hemisfério N/S/E/W ou L/O
  let explicitHemisphere: 'N' | 'S' | 'E' | 'W' | null = null
  let text = trimmed

  // Suporte a L (Leste -> E) e O (Oeste -> W) comum no Brasil
  text = text.replace(/([0-9])\s*L\b/gi, '$1E').replace(/([0-9])\s*O\b/gi, '$1W')

  const hemiMatch = text.match(/[NSEW]/)
  if (hemiMatch) {
    explicitHemisphere = hemiMatch[0] as 'N' | 'S' | 'E' | 'W'
    text = text.replace(/[NSEW]/g, '').trim()
  }

  // Verificar se é DMS (contém °, ', ", d, m, s)
  // Formatos: 23°33'01,8" ou 23 33 01.8 ou 23° 33' 01.8" ou 23d 33m 01.8s
  const dmsRegex =
    /^(-?\+?\d+(?:[.,]\d+)?)[°\s\s*D\s]+(?:(\d+(?:[.,]\d+)?)(?:['\s\s*M\s]+(?:(\d+(?:[.,]\d+)?)(?:["\s\s*S]*)?)?)?)?$/i

  // Outra forma: divisão por delimitadores de graus/minutos/segundos
  const dmsPartsMatch = text.match(
    /^(-?\+?\d+(?:[.,]\d+)?)\s*[°dD\s]\s*(\d+(?:[.,]\d+)?)\s*['mM\s]?\s*(?:(\d+(?:[.,]\d+)?)\s*["sS]?)?/,
  )

  if (dmsPartsMatch) {
    const degStr = dmsPartsMatch[1].replace(',', '.')
    const minStr = (dmsPartsMatch[2] || '0').replace(',', '.')
    const secStr = (dmsPartsMatch[3] || '0').replace(',', '.')

    const sign = degStr.startsWith('-') ? -1 : 1
    const deg = Math.abs(parseFloat(degStr))
    const min = parseFloat(minStr)
    const sec = parseFloat(secStr)

    if (Number.isNaN(deg) || Number.isNaN(min) || Number.isNaN(sec)) return null

    let totalDecimal = sign * (deg + min / 60 + sec / 3600)

    if (explicitHemisphere === 'S' || explicitHemisphere === 'W') {
      totalDecimal = -Math.abs(totalDecimal)
    } else if (explicitHemisphere === 'N' || explicitHemisphere === 'E') {
      totalDecimal = Math.abs(totalDecimal)
    } else {
      // Se não tem hemisfério e nem sinal negativo explícito, aplicar regra:
      // se omitido na entrada, padrão S/W no Brasil (negativo)
      if (sign === 1 && !degStr.startsWith('+')) {
        totalDecimal = -totalDecimal
      }
    }

    return {
      decimal: totalDecimal,
      explicitHemisphere,
    }
  }

  // Tentar formato decimal simples (ex: -23.5505 ou 23,5505 ou -46.6333)
  const cleanDecimal = text.replace(',', '.')
  const num = parseFloat(cleanDecimal)

  if (!Number.isNaN(num)) {
    let finalVal = num
    if (explicitHemisphere === 'S' || explicitHemisphere === 'W') {
      finalVal = -Math.abs(finalVal)
    } else if (explicitHemisphere === 'N' || explicitHemisphere === 'E') {
      finalVal = Math.abs(finalVal)
    } else {
      // Sem hemisfério explícito: se já digitou com sinal negativo (ex: -23.5505), mantém negativo.
      // Se digitou positivo sem sinal (ex: 23.5505) e omitiu hemisfério:
      // "usar S e W APENAS no DMS quando o hemisfério estiver omitido na entrada;
      // no decimal de saída vale o sinal do número (negativo = S/W)"
      // Se digitou 23.5505 (sem sinal negativo), o sinal do número digitado é positivo.
      // Mas para o DMS de saída, usa S/W conforme a regra!
    }

    return {
      decimal: finalVal,
      explicitHemisphere,
    }
  }

  return null
}

/**
 * Converte qualquer entrada de lat-long para DMS e KML Decimal
 * Aceita entradas com vírgula, ponto-e-vírgula, barra ou espaços separando lat e long.
 */
export function parseAndConvertCoordinates(rawInput: string): CoordinateConversionResult {
  const trimmed = rawInput.trim()
  if (!trimmed) {
    return { isValid: false, rawInput }
  }

  // Separar latitude e longitude
  // Possíveis separadores: ";" ou "," (se não for decimal) ou "/" ou espaço entre duas metades
  let part1 = ''
  let part2 = ''

  if (trimmed.includes(';')) {
    const parts = trimmed.split(';')
    part1 = parts[0]?.trim() || ''
    part2 = parts.slice(1).join(';').trim()
  } else if (trimmed.includes('/')) {
    const parts = trimmed.split('/')
    part1 = parts[0]?.trim() || ''
    part2 = parts[1]?.trim() || ''
  } else {
    // Verificar se tem hemisférios separando (ex: 23°33'01,8"S 46°37'59,9"W ou 23°33'01,8"S, 46°37'59,9"W)
    const hemSepMatch = trimmed.match(/^(.+?[NS])[, ]\s*(.+?[EW])$/i)
    if (hemSepMatch) {
      part1 = hemSepMatch[1].trim()
      part2 = hemSepMatch[2].trim()
    } else {
      // Se contiver vírgula:
      // Pode ser "-23.5505, -46.6333" (vírgula é separador)
      // Ou "-23,5505 -46,6333" (vírgula é decimal)
      // Ou "-23,5505, -46,6333" (vírgula após espaço ou no meio)
      const commaCount = (trimmed.match(/,/g) || []).length
      if (commaCount === 1) {
        // Se tem apenas 1 vírgula e também tem espaços antes/depois ou pontos nos números:
        // ex: -23.5505, -46.6333
        const parts = trimmed.split(',')
        // Ver se cada parte parece número
        part1 = parts[0].trim()
        part2 = parts[1].trim()
      } else if (commaCount >= 2) {
        // Ex: "-23,5505, -46,6333" ou "23°33'01,8\"S, 46°37'59,9\"W"
        // Procurar vírgula seguida de espaço
        const commaSpaceIdx = trimmed.search(/,\s+/)
        if (commaSpaceIdx !== -1) {
          part1 = trimmed.slice(0, commaSpaceIdx).trim()
          part2 = trimmed.slice(commaSpaceIdx + 1).trim()
        } else {
          // Tentar divisão por espaço no meio
          const spaceParts = trimmed.split(/\s{2,}|\s+(?=[-+0-9])/).filter(Boolean)
          if (spaceParts.length >= 2) {
            part1 = spaceParts[0]
            part2 = spaceParts.slice(1).join(' ')
          } else {
            // divisão na metade das vírgulas
            const parts = trimmed.split(',')
            const mid = Math.floor(parts.length / 2)
            part1 = parts.slice(0, mid).join(',')
            part2 = parts.slice(mid).join(',')
          }
        }
      } else {
        // Sem vírgula, divisão por espaço
        const spaceParts = trimmed.split(/\s+/).filter(Boolean)
        if (spaceParts.length >= 2) {
          part1 = spaceParts[0]
          part2 = spaceParts.slice(1).join(' ')
        } else {
          return {
            isValid: false,
            rawInput,
            errorMessage:
              'Informe as duas coordenadas (latitude e longitude) separadas por espaço ou vírgula.',
          }
        }
      }
    }
  }

  const parsedLat = parseSingleCoordinatePart(part1, true)
  const parsedLng = parseSingleCoordinatePart(part2, false)

  if (!parsedLat || !parsedLng) {
    return {
      isValid: false,
      rawInput,
      errorMessage:
        'Não foi possível reconhecer o formato das coordenadas. Ex.: -23.5505, -46.6333 ou 23°33\'01,8"S, 46°37\'59,9"W',
    }
  }

  // Validação de limites geográficos básicos
  if (Math.abs(parsedLat.decimal) > 90) {
    return {
      isValid: false,
      rawInput,
      errorMessage: 'A latitude deve estar entre -90° e +90°.',
    }
  }
  if (Math.abs(parsedLng.decimal) > 180) {
    return {
      isValid: false,
      rawInput,
      errorMessage: 'A longitude deve estar entre -180° e +180°.',
    }
  }

  // DMS format
  const latDms = decimalToDms(parsedLat.decimal, true, parsedLat.explicitHemisphere)
  const lngDms = decimalToDms(parsedLng.decimal, false, parsedLng.explicitHemisphere)

  // Decimal KML format
  // "no decimal de saída vale o sinal do número (negativo = S/W)"
  // Se foi digitado explicitamente com S ou W, garante que o sinal seja negativo:
  let finalLatDec = parsedLat.decimal
  if (parsedLat.explicitHemisphere === 'S') finalLatDec = -Math.abs(finalLatDec)
  if (parsedLat.explicitHemisphere === 'N') finalLatDec = Math.abs(finalLatDec)

  let finalLngDec = parsedLng.decimal
  if (parsedLng.explicitHemisphere === 'W') finalLngDec = -Math.abs(finalLngDec)
  if (parsedLng.explicitHemisphere === 'E') finalLngDec = Math.abs(finalLngDec)

  const latKml = finalLatDec.toFixed(7)
  const lngKml = finalLngDec.toFixed(7)

  return {
    isValid: true,
    rawInput,
    lat: {
      decimal: finalLatDec,
      degrees: latDms.degrees,
      minutes: latDms.minutes,
      seconds: latDms.seconds,
      hemisphere: latDms.hemisphere as 'N' | 'S',
      dmsString: latDms.dmsString,
      decimalKmlString: latKml,
    },
    lng: {
      decimal: finalLngDec,
      degrees: lngDms.degrees,
      minutes: lngDms.minutes,
      seconds: lngDms.seconds,
      hemisphere: lngDms.hemisphere as 'E' | 'W',
      dmsString: lngDms.dmsString,
      decimalKmlString: lngKml,
    },
    combinedDmsString: `${latDms.dmsString}, ${lngDms.dmsString}`,
    combinedKmlString: `${latKml}, ${lngKml}`,
  }
}
