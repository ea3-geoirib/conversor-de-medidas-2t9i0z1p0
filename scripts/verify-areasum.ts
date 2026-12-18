/**
 * Teste rápido do parser de soma de áreas (regras fixas).
 * Uso: npx tsx scripts/verify-areasum.ts  (ou via vitest quando configurado)
 */
import { parseAreaSum } from '../src/lib/areaSumParser'

const cases: Array<[string, number | null]> = [
  ['um imóvel rural com a área de 2 alqueires, meia quarta, um celamim e 240 m2', 53177.5],
  ['2 alqueires, meia quarta, um celamim e 240 m2', 53177.5],
  ['2 alqueires, meia quarta, um celamim, 240 m2', 53177.5],
  ['1 alq e meio, 3 tarefas 15² e 750 m²', 40317],
  ['2,5 hectares', 25000],
  ['1 alqueire e 1 hectare', 34200],
  ['3 alqueires e meio', 84700],
  ['um celamim', 1512.5],
  ['2 km2', 2000000],
  ['10 litros', 6050],
  ['meia quarta', 3025],
  ['3 1/2 hectares', 35000],
  ['quatro quartas', 24200],
  ['2 braças quadradas', 9.68],
  ['1.000 palmos quadrados', 48.4],
]

let failures = 0
for (const [input, expected] of cases) {
  const result = parseAreaSum(input)
  const got = result.totalSqMeters
  const ok = got !== null && expected !== null && Math.abs(got - expected) < 0.0001
  if (!ok) {
    failures++
    console.log(`FALHOU: "${input}" esperado ${expected}, obtido ${got}`)
    console.log(
      `  segmentos: ${result.segments.map((s) => `${s.quantity}×${s.unitName}`).join(', ') || '—'}`,
    )
    console.log(`  não interpretados: ${result.unparsedSegments.join(' | ') || '—'}`)
  }
}
console.log(failures === 0 ? 'TODOS PASSARAM' : `${failures} falhas`)
process.exit(failures === 0 ? 0 : 1)
