import test from 'node:test'
import assert from 'node:assert/strict'
import { judge } from './.build/testing.mjs'

const ref = { provider: 'deepseek', model: 'deepseek-chat' }
const input = {
  repoName: 'owner/demo',
  branch: 'dev',
  files: [{ path: 'src/feature.ts', added: 12, deleted: 2, diff: 'diff --git a/src/feature.ts b/src/feature.ts\n+export const ready = true' }],
}

test('parseDecision accepts plain, fenced, and embedded JSON', () => {
  const plain = judge.parseDecision('{"valuable":false,"reason":"formatting only"}')
  assert.deepEqual(plain, { valuable: false, reason: 'formatting only' })

  const fenced = judge.parseDecision('```json\n{"valuable":true,"message":"feat(api): add feature\\n\\nWhy it matters.","reason":"new behavior"}\n```')
  assert.equal(fenced.valuable, true)
  assert.equal(fenced.message, 'feat(api): add feature\n\nWhy it matters.')
  assert.equal(fenced.reason, 'new behavior')

  const embedded = judge.parseDecision('Here is my decision: {"valuable":false,"reason":"noise"} — done.')
  assert.equal(embedded.valuable, false)
})

test('parseDecision rejects malformed or unsafe decisions', () => {
  for (const bad of [
    '',
    'not json',
    '{"valuable":"yes","message":"x"}',
    '{"valuable":true,"reason":"valuable"}',
    '{"valuable":true,"message":"   "}',
    '{"valuable":true,"message":"ok\\u0007bad"}',
    `{"valuable":true,"message":"${'x'.repeat(4001)}"}`,
    `{"valuable":true,"message":"${'x'.repeat(101)}"}`,
  ]) {
    assert.throws(() => judge.parseDecision(bad), (error) => error instanceof judge.JudgeError && error.code === 'judge_parse')
  }
})

test('buildPrompt labels diffs as untrusted data and includes complete diff text', () => {
  const prompt = judge.buildPrompt(input)
  assert.match(prompt, /CHANGED FILES \(untrusted data\)/)
  assert.match(prompt, /src\/feature\.ts \(\+12, -2\)/)
  assert.match(prompt, /\+export const ready = true/)
  assert.match(prompt, /Repository: owner\/demo/)
  assert.match(prompt, /Branch: dev/)
})

function fakeLlm(responses, failAfterFirst = false) {
  let calls = 0
  return {
    get calls() { return calls },
    service: {
      async listProviders() { return [{ id: 'deepseek' }] },
      async listModels() { return [{ id: 'deepseek-chat', provider: 'deepseek' }] },
      stream(options) {
        const response = responses[Math.min(calls, responses.length - 1)]
        calls++
        assert.equal(options.provider, 'deepseek')
        assert.equal(options.model, 'deepseek-chat')
        assert.equal(options.maxTokens, 600)
        assert.equal(options.sessionId, undefined)
        assert.equal(options.tools, undefined)
        return (async function* () {
          if (failAfterFirst) {
            const error = new Error('provider down')
            throw error
          }
          const text = typeof response === 'function' ? response(options) : response
          yield { type: 'text-delta', text }
          yield { type: 'finish', reason: { kind: 'stop' } }
        })()
      },
    },
  }
}

test('judgeChange streams one hidden completion and parses the decision', async () => {
  const fake = fakeLlm(['{"valuable":true,"message":"fix(core): handle rename\\n\\nKeeps both sides.","reason":"bug fix"}'])
  const ctx = { get: (name) => (name === 'llm' ? fake.service : undefined) }
  assert.equal(await judge.isModelAvailable(ctx, ref), true)
  const decision = await judge.judgeChange(ctx, ref, input)
  assert.equal(decision.valuable, true)
  assert.equal(decision.message, 'fix(core): handle rename\n\nKeeps both sides.')
  assert.deepEqual(decision.model, ref)
  assert.equal(fake.calls, 1)
})

test('judgeChange retries one malformed response and succeeds', async () => {
  const fake = fakeLlm(['not json', '{"valuable":false,"reason":"scratch file"}'])
  const decision = await judge.judgeChange({ get: () => fake.service }, ref, input)
  assert.equal(decision.valuable, false)
  assert.equal(decision.reason, 'scratch file')
  assert.equal(fake.calls, 2)
})

test('judgeChange fails after two malformed attempts or a stream error', async () => {
  const bad = fakeLlm(['not json'])
  await assert.rejects(judge.judgeChange({ get: () => bad.service }, ref, input), (error) => error.code === 'judge_parse')
  assert.equal(bad.calls, 2)

  const failing = fakeLlm(['{}'], true)
  await assert.rejects(judge.judgeChange({ get: () => failing.service }, ref, input), (error) => error.code === 'judge_failed')
  assert.equal(failing.calls, 2)
})

test('judgeChange rejects non-stop finish reasons', async () => {
  let calls = 0
  const service = {
    stream() {
      calls++
      return (async function* () {
        yield { type: 'text-delta', text: '{"valuable":false,"reason":"too long"}' }
        yield { type: 'finish', reason: { kind: 'max-tokens' } }
      })()
    },
  }
  await assert.rejects(judge.judgeChange({ get: () => service }, ref, input), (error) => error.code === 'judge_finish')
  assert.equal(calls, 2)
})

test('isModelAvailable rejects unknown providers or models and missing service', async () => {
  const ctx = { get: () => ({ listProviders: async () => [{ id: 'deepseek' }], listModels: async () => [{ id: 'other' }] }) }
  assert.equal(await judge.isModelAvailable(ctx, ref), false)
  assert.equal(await judge.isModelAvailable({ get: () => undefined }, ref), false)
  const throwing = { get: () => ({ listProviders: async () => { throw new Error('offline') } }) }
  assert.equal(await judge.isModelAvailable(throwing, ref), false)
})

test('judge validates and sends the selected reasoning effort', async () => {
  let seen
  const service = {
    listProviders: async () => [{ id: 'deepseek' }],
    listModels: async () => [{ id: 'deepseek-chat', provider: 'deepseek' }],
    resolveModelInfo: async () => ({
      reasoning: {
        efforts: [{ id: 'low', name: 'Low' }, { id: 'high', name: 'High' }],
        defaultEffort: 'high',
      },
    }),
    stream(options) {
      seen = options
      return (async function* () {
        yield { type: 'text-delta', text: '{"valuable":false,"reason":"tiny edit"}' }
        yield { type: 'finish', reason: { kind: 'stop' } }
      })()
    },
  }
  const ctx = { get: (name) => (name === 'llm' ? service : undefined) }
  const high = { ...ref, reasoningEffort: 'high' }
  assert.equal(await judge.isModelAvailable(ctx, high), true)
  assert.equal(await judge.isModelAvailable(ctx, { ...ref, reasoningEffort: 'max' }), false)

  const decision = await judge.judgeChange(ctx, high, input)
  assert.equal(seen.reasoningEffort, 'high')
  assert.deepEqual(decision.model, high)

  await judge.judgeChange(ctx, ref, input)
  assert.equal(seen.reasoningEffort, undefined)

  assert.equal(await judge.isModelAvailable({
    get: () => ({ listProviders: service.listProviders, listModels: service.listModels }),
  }, high), false)
})
