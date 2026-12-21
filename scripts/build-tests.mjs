import { build } from 'esbuild'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))

await build({
  stdin: {
    contents: [
      "export * as git from './src/git.ts'",
      "export * as policy from './src/policy.ts'",
      "export * as providers from './src/providers.ts'",
      "export * as judge from './src/judge.ts'",
      "export * as store from './src/store.ts'",
      "export * as service from './src/service.ts'",
      "export * as localAccounts from './src/local-accounts.ts'",
    ].join('\n'),
    resolveDir: root,
    sourcefile: 'test-entry.ts',
    loader: 'ts',
  },
  outfile: path.join(root, 'test', '.build', 'testing.mjs'),
  bundle: true,
  platform: 'node',
  format: 'esm',
  target: 'node22',
  packages: 'external',
  legalComments: 'none',
  logLevel: 'info',
})
