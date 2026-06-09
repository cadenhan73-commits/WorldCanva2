import { WebSocketServer } from 'ws'
import { setupWSConnection } from 'y-websocket/bin/utils'
import { createRequire } from 'module'
const require = createRequire(import.meta.url)
const Y = require('yjs')
import http from 'http'
import url from 'url'
import dotenv from 'dotenv'
import fs from 'fs'
import path from 'path'
import { Level } from 'level'

dotenv.config()

const PORT = parseInt(process.env.PORT || '1234', 10)
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN
const ROOM_NAME = 'worldcanva-main'

// Ensure persistence directory exists
const persistDir = path.resolve('leveldb-data')
if (!fs.existsSync(persistDir)) {
  fs.mkdirSync(persistDir, { recursive: true })
}

const db = new Level(persistDir, { valueEncoding: 'buffer' })

async function getDocState(docName) {
  try {
    return await db.get(docName)
  } catch {
    return null
  }
}

async function saveDocState(docName, update) {
  const existing = await getDocState(docName)
  const merged = existing ? Y.mergeUpdates([existing, update]) : update
  await db.put(docName, Buffer.from(merged))
}

// Simple LevelDB persistence for y-websocket
const persistence = {
  provider: {
    bindState: async (docName, ydoc) => {
      const state = await getDocState(docName)
      if (state) {
        Y.applyUpdate(ydoc, new Uint8Array(state))
      }
      ydoc.on('update', async (update) => {
        await saveDocState(docName, update)
      })
    },
    writeState: async () => {
      // No-op: already saved on every update
    },
  },
}

const server = http.createServer((req, res) => {
  const origin = req.headers.origin

  if (ALLOWED_ORIGIN && origin && origin !== ALLOWED_ORIGIN) {
    res.writeHead(403, { 'Content-Type': 'text/plain' })
    res.end('Forbidden')
    return
  }

  res.setHeader('Access-Control-Allow-Origin', origin || '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')

  if (req.method === 'OPTIONS') {
    res.writeHead(204)
    res.end()
    return
  }

  res.writeHead(200, { 'Content-Type': 'text/plain' })
  res.end('WorldCanva y-websocket server is running')
})

const wss = new WebSocketServer({ noServer: true })

const messageCounters = new Map()

wss.on('connection', (conn, req) => {
  const clientId = `${req.socket.remoteAddress}:${req.socket.remotePort}`

  setupWSConnection(conn, req, {
    docName: ROOM_NAME,
    gc: true,
    persistence: persistence.provider,
  })

  // Rate limit: silently drop messages exceeding 100 per second per connection
  const originalSend = conn.send.bind(conn)
  conn.send = function (data) {
    const now = Date.now()
    let counter = messageCounters.get(clientId)
    if (!counter || now > counter.resetTime) {
      counter = { count: 1, resetTime: now + 1000 }
      messageCounters.set(clientId, counter)
    } else {
      counter.count++
    }
    if (counter.count > 100) {
      return
    }
    return originalSend(data)
  }

  // Inbound rate limit wrapper
  const originalOn = conn.on.bind(conn)
  conn.on = function (event, handler) {
    if (event === 'message') {
      const wrapped = function (data, isBinary) {
        const now = Date.now()
        let counter = messageCounters.get(clientId)
        if (!counter || now > counter.resetTime) {
          counter = { count: 1, resetTime: now + 1000 }
          messageCounters.set(clientId, counter)
        } else {
          counter.count++
        }
        if (counter.count > 100) {
          return
        }
        return handler.call(this, data, isBinary)
      }
      return originalOn(event, wrapped)
    }
    return originalOn(event, handler)
  }

  conn.on('close', () => {
    messageCounters.delete(clientId)
  })
})

server.on('upgrade', (request, socket, head) => {
  const pathname = url.parse(request.url).pathname

  const origin = request.headers.origin
  if (ALLOWED_ORIGIN && origin && origin !== ALLOWED_ORIGIN) {
    socket.write('HTTP/1.1 403 Forbidden\r\n\r\n')
    socket.destroy()
    return
  }

  wss.handleUpgrade(request, socket, head, (ws) => {
    wss.emit('connection', ws, request)
  })
})

server.listen(PORT, () => {
  console.log(`WorldCanva y-websocket server running on port ${PORT}`)
  console.log(`Room: ${ROOM_NAME}`)
  console.log(`Persistence: ${persistDir}`)
})
