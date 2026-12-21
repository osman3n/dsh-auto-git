import { build } from 'esbuild'
import { readFile } from 'node:fs/promises'

const pkg = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'))

// Host half: a normal ESM bundle. Node built-ins and packages stay external so
// DSH supplies its own runtime versions.
await build({
  entryPoints: [new URL('../src/index.ts', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')],
  outfile: new URL('../index.js', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'),
  bundle: true,
  platform: 'node',
  format: 'esm',
  target: 'node22',
  packages: 'external',
  legalComments: 'none',
  logLevel: 'info',
})

// Browser half: DSH's web module loader expects a side-effecting script that
// registers `{ id, factory(require) }`. The factory returns the plugin module;
// only React is provided by the loader, everything else is bundled.
await build({
  entryPoints: [new URL('../src/client/app.ts', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')],
  outfile: new URL('../client.js', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'),
  bundle: true,
  platform: 'browser',
  format: 'iife',
  globalName: '__AUTO_GIT_EXPORT__',
  target: ['chrome120'],
  external: ['react', 'react-dom'],
  legalComments: 'none',
  logLevel: 'info',
  banner: {
    js: `window.__ModuleLoader__.load({\n  id: ${JSON.stringify(pkg.name)},\n  factory(require) {`,
  },
  footer: {
    js: `return __AUTO_GIT_EXPORT__;\n  }\n});`,
  },
})
