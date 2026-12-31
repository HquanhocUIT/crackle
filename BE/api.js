import { challenge, score } from './daily.js'

let today
let leaders = []
export default async function api(req, res) {
  res.setHeader('Content-Type', 'application/json')
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
  res.setHeader('Cache-Control', 'no-store')
  const send = (status, data) => {
    res.statusCode = status
    res.end(JSON.stringify(data))
  }
  if (req.method === 'OPTIONS') return send(204)
  const day = new Date().toISOString().slice(0, 10)
  if (today?.day !== day) {
    today = challenge(day)
    leaders = []
  }
  if (req.method === 'GET') return send(200, { ...today, leaders })
  if (req.method !== 'POST') return send(405, { error: 'Use GET or POST.' })
  try {
    let body = ''
    if (!req.body) {
      for await (const chunk of req) {
        body += chunk
        if (body.length > 2048) return send(413, { error: 'Route too long.' })
      }
    }
    const entry = req.body || JSON.parse(body)
    if (entry.day !== day)
      return send(409, {
        error: 'A new day has started. Reopen the daily puzzle.',
      })
    const used = score(today, entry.path)
    const name = String(entry.name).trim().toUpperCase()
    if (used === null || !/^[A-Z0-9]{1,3}$/.test(name))
      return send(400, { error: 'Check initials and route.' })
    if (!leaders.some((row) => row.name === name && row.used <= used)) {
      leaders = leaders.filter((row) => row.name !== name)
      leaders.push({ name, used })
      leaders.sort((a, b) => a.used - b.used)
      leaders.length = Math.min(leaders.length, 10)
    }
    send(200, { leaders, used })
  } catch {
    send(400, { error: 'Invalid route.' })
  }
}
