import { createServer } from 'node:http'
import api from './api.js'

createServer((req, res) => {
  if (req.url === '/health') return res.end('OK')
  if (req.url === '/api/daily') return api(req, res)
  res.writeHead(404).end()
}).listen(process.env.PORT || 8080)
