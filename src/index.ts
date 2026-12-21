import { AutoGitService } from './service'
import { NS, PACKAGE_NAME, TYPERT_MANIFEST } from './manifest'

export const name = 'auto-git'

/**
 * Host entry. The service owns the session observer and exposes a small
 * Typert Remote so the browser UI never needs Node or a Git binary.
 */
export async function apply(ctx: any, config: { dataDir?: string } = {}): Promise<void> {
  const service = new AutoGitService(ctx, config?.dataDir ? { dataDir: config.dataDir } : {})

  try {
    await service.start()
  } catch (error) {
    // Keep the service discoverable: its Remote calls will report a useful
    // storage error instead of leaving the user with an unexplained blank tab.
    console.warn('[auto-git] Failed to start:', error)
  }

  ctx.provide(NS, service)
  ctx.effect?.(() => () => {
    try {
      service.dispose()
    } catch (error) {
      console.warn('[auto-git] Failed to dispose:', error)
    }
  })

  ctx.inject(['typert'], (sub: any) => {
    try {
      const typert = sub.typert ?? sub.get?.('typert')
      if (!typert) return
      if (typert.getPackage?.(PACKAGE_NAME, 'host')) return
      typert.register(TYPERT_MANIFEST)
    } catch (error) {
      console.warn('[auto-git] Failed to register Remote manifest:', error)
    }
  })
}
