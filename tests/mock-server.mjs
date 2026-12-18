import http from 'node:http'
import { pathToFileURL } from 'node:url'
import { faker } from '@faker-js/faker'
import { random, randomHexColor } from './servers/utils.js'

const PORT = Number(process.env.MOCK_PORT || 30001)

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, Authorization-X'
}

function genChartMetrics(req, count = 1) {
  const authToken = req.headers['authorization-x'] || null
  const labels = ['华东', '华南', '华北', '西南', '西北', '东北']
  const values = labels.map(() => random(680, 80))
  const statuses = ['运行平稳', '算力峰值调度中', '链路健康优', '低延迟响应', '流量波峰监控']

  return {
    seq: count,
    requestId: faker.string.uuid(),
    timestamp: new Date().toISOString(),
    authorized: Boolean(authToken),
    authToken,
    categories: labels,
    values,
    color: randomHexColor(),
    text: `[${faker.helpers.arrayElement(statuses)}] ${faker.company.buzzPhrase()} #${faker.string.alphanumeric(5)}`,
    items: Array.from({ length: 5 }, (_, index) => ({
      id: `${count}-${index}`,
      name: labels[index],
      value: values[index],
      color: randomHexColor()
    }))
  }
}

const APIS = {
  '/'(req, res) {
    res.writeHead(200, { ...CORS_HEADERS, 'Content-Type': 'application/json; charset=utf-8' })
    res.end(JSON.stringify({ ok: true, service: 'ChartDesk Mock API', timestamp: new Date().toISOString() }))
  },
  '/api/health'(req, res) {
    res.writeHead(200, { ...CORS_HEADERS, 'Content-Type': 'application/json; charset=utf-8' })
    res.end(JSON.stringify({ ok: true, timestamp: new Date().toISOString() }))
  },
  '/data'(req, res) {
    res.writeHead(200, {
      ...CORS_HEADERS,
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-cache'
    })
    res.end(JSON.stringify(genChartMetrics(req, 1), null, 2))
  },
  '/api/metrics'(req, res) {
    res.writeHead(200, {
      ...CORS_HEADERS,
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-cache'
    })
    res.end(JSON.stringify(genChartMetrics(req, 1), null, 2))
  },
  '/events'(req, res) {
    res.writeHead(200, {
      ...CORS_HEADERS,
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive'
    })
    res.write(':connected\n\n')
    let count = 0
    const push = () => {
      if (res.writableEnded || res.destroyed) {
        clearInterval(intervalId)
        return
      }
      count++
      const payload = genChartMetrics(req, count)
      res.write(`event: message\ndata: ${JSON.stringify(payload)}\n\n`, 'utf-8')
      if (count > 100) {
        clearInterval(intervalId)
        res.write('event: close\ndata: {"message": "stream ended"}\n\n')
        res.end()
      }
    }
    push()
    const intervalId = setInterval(push, 3000)
    req.on('close', () => {
      clearInterval(intervalId)
    })
  },
  '/api/stream'(req, res) {
    APIS['/events'](req, res)
  }
}

export function createMockServer() {
  return http.createServer((req, res) => {
    if (req.method === 'OPTIONS') {
      res.writeHead(204, CORS_HEADERS)
      res.end()
      return
    }
    const { pathname } = new URL(req.url || '/', `http://127.0.0.1:${PORT}`)
    const api = Object.prototype.hasOwnProperty.call(APIS, pathname) ? APIS[pathname] : undefined
    if (!api) {
      res.writeHead(404, { ...CORS_HEADERS, 'Content-Type': 'text/plain; charset=utf-8' })
      res.end('404 Not Found')
      return
    }
    api(req, res)
  })
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const server = createMockServer()
  server.listen(PORT, () => {
    console.log(`[ChartDesk Mock Server] listening on http://localhost:${PORT}`)
    console.log(`  HTTP: /data, /api/metrics | SSE: /events, /api/stream`)
  })
}
