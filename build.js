import { copyFile, cp, readFile, writeFile } from 'node:fs/promises'
import { createThemeBaseCss, createThemeCss } from '@tanstack/highlight/theme'
import { build } from 'esbuild'
import { FIELDS } from './src/settings.js'

await build({
  entryPoints: ['src/content.js'],
  outfile: 'dist/content.js',
  bundle: true,
  minify: true,
  format: 'iife',
  target: 'chrome120',
})

// The response's CSP can block an injected <style>, not a manifest stylesheet
const themeNames = FIELDS.filter((field) =>
  field.key.endsWith('Theme'),
).flatMap((field) => Object.keys(field.options))
const themes = await Promise.all(
  themeNames.map(async (name) => {
    const { default: theme } = await import(
      `@tanstack/highlight/themes/${name}`
    )
    return { selector: `html[data-jl-theme='${name}']`, theme }
  }),
)
const css = [
  createThemeCss({ themes, includeBaseStyles: false }),
  // Injected into every site: @scope contains it without adding specificity
  `@scope (#json-lens) {\n${createThemeBaseCss({ codeBlockSelector: 'pre.th-code' })}\n}`,
  await readFile('src/content.css', 'utf8'),
]
await writeFile('dist/content.css', css.join('\n\n'))
await copyFile('src/manifest.json', 'dist/manifest.json')
await copyFile('src/background.js', 'dist/background.js')
await cp('src/icons', 'dist/icons', { recursive: true })
// MIT requires the notices to travel with the code
await copyFile('LICENSE', 'dist/LICENSE')
await copyFile(
  'node_modules/@tanstack/highlight/LICENSE',
  'dist/LICENSE.tanstack-highlight',
)
