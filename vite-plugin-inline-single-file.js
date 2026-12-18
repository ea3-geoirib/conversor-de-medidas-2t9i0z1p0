/* Vite plugin: inline all JS and CSS into a single dist/index.html.
   Needed for opening the built app directly from the filesystem (file://):
   browsers block external module scripts loaded from file://, so the only
   robust way to run from a local folder is one self-contained HTML file.
   Ignores the dev/QA build (--mode development), which has sourcemaps. */
const ASSET_URL = '["\'(]'

export default function inlineSingleFilePlugin() {
  return {
    name: 'vite-inline-single-file',
    apply: 'build',
    enforce: 'post',
    generateBundle(_options, bundle) {
      const htmlEntry = Object.values(bundle).find(
        (chunk) => chunk.type === 'asset' && chunk.fileName.endsWith('.html'),
      )
      if (!htmlEntry) return

      let html = htmlEntry.source

      // Remove source map references, they are not shipped with the single file
      html = html.replace(/\/\*# sourceMappingURL=[^*]+\*\//g, '')
      html = html.replace(/\n\/\/# sourceMappingURL=.*\n?/g, '\n')

      for (const fileName of Object.keys(bundle)) {
        const chunk = bundle[fileName]
        if (fileName === htmlEntry.fileName) continue

        if (chunk.type === 'chunk') {
          // Replace any external <script src="..."> with an inline script.
          // The inline script KEEPS type="module": inline module scripts run
          // fine on file:// (only external module fetches are CORS-blocked),
          // and stripping the type would break bundle code that uses
          // import.meta (a SyntaxError in classic scripts).
          const scriptTag = new RegExp(
            `<script[^>]*\\bsrc=["']${ASSET_URL}?[^"']*${fileName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}["'][^>]*>[^<]*</script>`,
          )
          if (!scriptTag.test(html)) continue
          const code = chunk.code.replace(/<\/script>/g, '<\\/script>').replace(/<!--/g, '<\\!--')
          html = html.replace(scriptTag, () => `<script type="module">${code}</script>`)
          delete bundle[fileName]
        } else if (fileName.endsWith('.css')) {
          // Replace any <link rel="stylesheet" ... href="..."> with an inline <style>.
          const linkTag = new RegExp(
            `<link[^>]*\\bhref=["']${ASSET_URL}?[^"']*${fileName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}["'][^>]*/?>`,
          )
          if (!linkTag.test(html)) continue
          const css = chunk.source
          html = html.replace(linkTag, () => `<style>${css}</style>`)
          delete bundle[fileName]
        }
      }

      // Everything must be inlined: any leftover absolute/relative asset URL
      // would 404 or be blocked when the file is opened via file://.
      if (/<(script|link)[^>]*\b(src|href)="\/[^"]*"/.test(html)) {
        throw new Error('vite-inline-single-file: HTML still references absolute asset URLs')
      }
      if (/src="(\.\/|\.\.\/)[^"]*"/.test(html)) {
        throw new Error('vite-inline-single-file: HTML still references relative asset URLs')
      }

      htmlEntry.source = html
    },
  }
}
