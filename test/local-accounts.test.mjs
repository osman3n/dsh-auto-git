import test from 'node:test'
import assert from 'node:assert/strict'
import { localAccounts } from './.build/testing.mjs'

test('detectLocalGitAccounts reads active and signed-in GitHub CLI accounts first', async () => {
  const calls = []
  const status = {
    hosts: {
      'github.com': [
        { host: 'github.com', state: 'success', login: 'work-user', active: false },
        { host: 'github.com', state: 'success', login: 'personal-user', active: true },
        { host: 'github.com', state: 'failed', login: 'broken-user' },
      ],
      'ghe.example.test': [
        { host: 'ghe.example.test', state: 'success', login: 'enterprise-user' },
      ],
    },
  }
  const tokens = {
    '--hostname github.com --user work-user': 'work-token',
    '--hostname github.com --user personal-user': 'personal-token',
    '--hostname ghe.example.test --user enterprise-user': 'enterprise-token',
    '--hostname github.com --user broken-user': 'should-not-be-read',
  }
  const run = async (args) => {
    calls.push(args)
    if (args[0] === 'auth' && args[1] === 'status') {
      return { code: 0, stdout: JSON.stringify(status) }
    }
    const token = tokens[args.slice(2).join(' ')]
    return { code: token ? 0 : 1, stdout: token ? `${token}\n` : '' }
  }

  const detected = await localAccounts.detectLocalGitAccounts({ run })
  assert.deepEqual(
    detected.map((account) => [account.username, account.platform, account.serverUrl, account.label, account.token]),
    [
      ['personal-user', 'github', 'https://github.com', 'personal-user', 'personal-token'],
      ['work-user', 'github', 'https://github.com', 'work-user', 'work-token'],
      ['enterprise-user', 'github', 'https://ghe.example.test', 'enterprise-user (ghe.example.test)', 'enterprise-token'],
    ],
  )
  assert.equal(detected[0].active, true)
  assert.equal(calls[0].includes('--no-refresh'), true)
  assert.equal(calls.some((args) => args.includes('broken-user') && args[1] === 'token'), false)
})

test('detectLocalGitAccounts ignores malformed output and missing tokens without throwing', async () => {
  const malformed = await localAccounts.detectLocalGitAccounts({
    run: async () => ({ code: 0, stdout: 'not json' }),
  })
  assert.deepEqual(malformed, [])

  const signedOut = await localAccounts.detectLocalGitAccounts({
    run: async () => ({ code: 1, stdout: '' }),
  })
  assert.deepEqual(signedOut, [])

  const missingToken = await localAccounts.detectLocalGitAccounts({
    run: async (args) =>
      args[1] === 'status'
        ? { code: 0, stdout: JSON.stringify({ hosts: { 'github.com': [{ state: 'success', login: 'alice', active: true }] } }) }
        : { code: 1, stdout: '' },
  })
  assert.deepEqual(missingToken, [])

  const failing = await localAccounts.detectLocalGitAccounts({
    run: async () => {
      throw new Error('gh is not installed')
    },
  })
  assert.deepEqual(failing, [])
})
