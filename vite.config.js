/* Overrides on top of vite.config.ts for the local-distribution build.
   Vite resolves vite.config.js BEFORE vite.config.ts when both exist, so this
   file wins without touching the platform-managed vite.config.ts (which stays
   the source of truth for the hosted preview/dev build).

   What it changes, and when:
   - Production builds ("vite build"): base './' + inline-single-file plugin.
     base: './'                -> asset URLs become relative, so dist/ works
                                  from any folder or served under any path
     inline-single-file plugin -> all JS/CSS end up inside dist/index.html,
                                  because browsers block external module
                                  scripts loaded via file:// — a single
                                  self-contained HTML is the only robust way
                                  to run the app by double-clicking it.
   - Development builds ("vite build --mode development", used by QA) and
     "vite dev": completely untouched, same output as before this change. */
import baseConfigFn from './vite.config.ts'
import { mergeConfig, defineConfig } from 'vite'
import inlineSingleFile from './vite-plugin-inline-single-file.js'

// vite.config.ts exports a callback (env => config): resolve it with the
// real CLI-provided mode, then merge our overrides only for production.
export default defineConfig((env) => {
  const base = typeof baseConfigFn === 'function' ? baseConfigFn(env) : baseConfigFn
  if (env.mode === 'development') return base
  return mergeConfig(base, {
    base: './',
    plugins: [inlineSingleFile()],
  })
})
