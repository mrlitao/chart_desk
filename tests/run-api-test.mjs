import assert from 'node:assert/strict'
import { createMockServer } from './mock-server.mjs'

async function runTests() {
  const server = createMockServer()
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  const { port } = server.address()
  const baseUrl = `http://127.0.0.1:${port}`

  try {
    // 1. Test dynamic HTTP endpoint + Authorization-X header
    const res1 = await fetch(`${baseUrl}/api/metrics`, {
      headers: { 'Authorization-X': 'demo-token-123' }
    })
    assert.equal(res1.status, 200)
    const data1 = await res1.json()

    const res2 = await fetch(`${baseUrl}/api/metrics`, {
      headers: { 'Authorization-X': 'demo-token-123' }
    })
    assert.equal(res2.status, 200)
    const data2 = await res2.json()

    assert.equal(data1.authorized, true)
    assert.equal(data1.authToken, 'demo-token-123')
    assert.notEqual(data1.requestId, data2.requestId, 'Each request should generate a new UUID')
    assert.notEqual(data1.text, data2.text, 'Each request should mock dynamic text')
    assert.equal(data1.values.length, 6)

    // 2. Test SSE stream endpoint
    const controller = new AbortController()
    const sseRes = await fetch(`${baseUrl}/api/stream`, {
      headers: { 'Authorization-X': 'sse-token-456' },
      signal: controller.signal
    })
    assert.equal(sseRes.status, 200)
    const reader = sseRes.body.getReader()
    const decoder = new TextDecoder()
    let chunkText = ''
    for (let i = 0; i < 3; i++) {
      const { value, done } = await reader.read()
      if (done) break
      chunkText += decoder.decode(value)
      if (chunkText.includes('event: message')) break
    }
    assert.ok(chunkText.includes('event: message'), 'SSE should emit event: message')
    assert.ok(chunkText.includes('sse-token-456'), 'SSE should receive Authorization-X header')
    controller.abort()

    console.log('✓ All ChartDesk Mock API & SSE dynamic tests passed!')
  } finally {
    server.close()
  }
}

runTests().catch((err) => {
  console.error('✗ API tests failed:', err)
  process.exit(1)
})
