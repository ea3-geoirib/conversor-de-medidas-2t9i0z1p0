/* Paleta diária: cada dia da semana veste uma cor-base pastel, nos temas claro e escuro.
   Segunda = 1 ... domingo = 7. As cores são aplicadas por variáveis CSS num <style> injetado
   antes da renderização; a hierarquia de 4 níveis (branco → quadros) é a mesma em todas. */

type DayPalette = {
  name: string
  /** Matiz (hue) da cor-base, em graus HSL. */
  hue: number
  /** Saturação das superfícies no tema claro (pastel). */
  lightSat: number
  /** Saturação das superfícies no tema escuro. */
  darkSat: number
}

// Ordem: segunda (índice 0) ... domingo (índice 6).
const DAILY_PALETTES: DayPalette[] = [
  { name: 'verde', hue: 145, lightSat: 22, darkSat: 40 },
  { name: 'azul', hue: 205, lightSat: 24, darkSat: 42 },
  { name: 'âmbar', hue: 38, lightSat: 26, darkSat: 40 },
  { name: 'rosa', hue: 340, lightSat: 22, darkSat: 38 },
  { name: 'violeta', hue: 265, lightSat: 22, darkSat: 40 },
  { name: 'teal', hue: 178, lightSat: 22, darkSat: 40 },
  { name: 'vermelho-suave', hue: 4, lightSat: 24, darkSat: 38 },
]

const STYLE_ID = 'daily-palette'

/** Converte getDay() (0 = domingo ... 6 = sábado) na paleta de segunda=1 ... domingo=7. */
export function paletteForDay(day: number): DayPalette {
  const index = day === 0 ? 6 : day - 1
  return DAILY_PALETTES[index]
}

function buildPaletteCss(p: DayPalette): string {
  const hsl = (sat: number, light: number) => `${p.hue} ${sat}% ${light}%`
  const s = p.lightSat
  const d = p.darkSat
  const dTint = d - 12

  // Tema claro: mesmos níveis do main.css (fundo 89.5, resposta 93.5, quadros 86, branco na digitação).
  const light =
    `:root{` +
    `--background:${hsl(s, 89.5)};` +
    `--card:${hsl(s + 8, 97.5)};` +
    `--secondary:${hsl(s - 4, 90.5)};` +
    `--accent:${hsl(s - 4, 90.5)};` +
    `--muted:${hsl(s - 6, 90)};` +
    `--field-input:0 0% 100%;` +
    `--field-result:${hsl(s - 4, 93.5)};` +
    `--field-unit:${hsl(s - 4, 86)};` +
    `--border:${hsl(s - 8, 78)};` +
    `--input:${hsl(s - 8, 76)};` +
    `}`

  // Tema escuro: mesma hierarquia (digitação mais clara, resposta intermediária, quadros mais escuros).
  const dark =
    `.dark{` +
    `--background:${hsl(d, 4.9)};` +
    `--card:${hsl(d, 6.5)};` +
    `--popover:${hsl(d, 6.5)};` +
    `--secondary:${hsl(dTint, 17.5)};` +
    `--accent:${hsl(dTint, 17.5)};` +
    `--muted:${hsl(dTint, 17.5)};` +
    `--border:${hsl(dTint, 17.5)};` +
    `--input:${hsl(dTint, 17.5)};` +
    `--field-input:${hsl(dTint, 13)};` +
    `--field-result:${hsl(dTint, 9)};` +
    `--field-unit:${hsl(d, 5.5)};` +
    `}`

  return light + dark
}

/** Aplica a paleta do dia (padrão: hoje, no dispositivo). Chamar antes de renderizar a página. */
export function applyDailyPalette(now: Date = new Date()): void {
  if (typeof document === 'undefined') return
  const css = buildPaletteCss(paletteForDay(now.getDay()))
  let style = document.getElementById(STYLE_ID) as HTMLStyleElement | null
  if (!style) {
    style = document.createElement('style')
    style.id = STYLE_ID
    document.head.appendChild(style)
  }
  style.textContent = css
}
