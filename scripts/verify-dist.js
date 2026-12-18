/* QA helper: builds the production bundle (the one distributed as a local
   folder) and checks that dist/index.html is truly self-contained. */
import { execSync } from 'node:child_process'
import { readFileSync, existsSync, readdirSync } from 'node:fs'
import path from 'node:path'

execSync('pnpm -s run build', { stdio: 'inherit' })

const dist = path.resolve('dist')
const files = readdirSync(dist)
console.log('dist/ contains:', files.join(', '))

const html = readFileSync(path.join(dist, 'index.html'), 'utf8')

// The platform-managed skip.js loader stays in the HTML (it fails silently on
// file://), so it is stripped before checking for external scripts.
const htmlWithoutSkipJs = html.replace(
  /<script[^>]*src="https:\/\/goskip\.dev\/skip\.js"[^>]*><\/script>/g,
  '',
)

const checks = [
  [
    'no external <script src> (except platform skip.js)',
    !/<script[^>]*\bsrc=/.test(htmlWithoutSkipJs),
  ],
  ['no external stylesheet <link>', !/<link[^>]*rel="stylesheet"[^>]*\bhref=/.test(html)],
  // inline module scripts DO work on file://; only external ones are blocked
  ['inline module script present', /<script type="module">/.test(html)],
  ['no absolute asset URLs', !/(src|href)="\/[^"]*"/.test(html)],
  ['no relative asset URLs', !/src="(\.\/|\.\.\/)[^"]*"/.test(html)],
  [
    'no bundled JS/CSS left in dist/',
    files.every((f) => f === 'index.html' || /\.(png|ico|svg|jpg|webp|woff2?|ttf)$/.test(f)),
  ],
  ['has app root div', html.includes('id="root"')],
  ['has theme init script', html.includes("localStorage.getItem('theme')")],
]

let ok = true
for (const [name, passed] of checks) {
  console.log(`${passed ? 'PASS' : 'FAIL'}  ${name}`)
  if (!passed) ok = false
}
if (!existsSync(path.join(dist, 'index.html'))) {
  console.log('FAIL  dist/index.html exists')
  ok = false
}

if (!ok) process.exit(1)
console.log('\ndist/index.html is self-contained and file://-ready.')
