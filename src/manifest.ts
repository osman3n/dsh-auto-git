/** Shared, static wire contract for the Auto Git Remote. */

export const PACKAGE_NAME = '@osman3n/dsh-auto-git'
export const NS = 'autoGit'

export const REMOTE_METHODS = [
  'getState',
  'history',
  'setMaster',
  'setModel',
  'addAccount',
  'refreshLocalAccounts',
  'updateAccountToken',
  'deleteAccount',
  'reposForAccount',
  'addTargets',
  'addCreateTarget',
  'setTargetAutoPush',
  'removeTarget',
  'toggleProject',
  'setProjectOptions',
  'setProjectAccounts',
  'chooseDestination',
  'bindCurrentBranch',
  'listBranches',
  'switchBranch',
  'createBranch',
  'removeProject',
  'adoptProject',
  'setupRepository',
  'pushNow',
] as const

export type RemoteMethod = (typeof REMOTE_METHODS)[number]

const identity = {
  parse(value: unknown) {
    return value
  },
}

function codec(typeSymbol: string) {
  return {
    mode: 'strict' as const,
    typeSymbol,
    create: () => identity,
  }
}

export const REMOTE_INVOCATIONS = Object.freeze(
  REMOTE_METHODS.map((method) => ({
    id: `${PACKAGE_NAME}#${NS}/${method}`,
    service: NS,
    namespace: NS,
    method,
    invocation: { kind: 'direct' as const },
    parameters: [
      {
        name: 'payload',
        wire: 'payload',
        source: 'json' as const,
        acceptsUndefined: true,
        codec: codec(`${PACKAGE_NAME}#${NS}/${method}/payload`),
      },
    ],
    result: codec(`${PACKAGE_NAME}#${NS}/${method}/result`),
  })),
)

export const TYPERT_MANIFEST = Object.freeze({
  package: PACKAGE_NAME,
  face: 'host' as const,
  schemas: [],
  invocations: REMOTE_INVOCATIONS,
  model: { services: [], events: [], objects: [] },
})

/** The browser mounts descriptors, while the host registers invocations. */
export const CLIENT_CONTRIBUTION = Object.freeze({
  package: PACKAGE_NAME,
  descriptors: REMOTE_INVOCATIONS,
})
