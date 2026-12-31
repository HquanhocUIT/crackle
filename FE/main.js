import '@fontsource/fredoka/latin-600.css'
import '@fontsource-variable/nunito/index.css'
import './style.css'
import {
  createIcons,
  createElement,
  LayoutGrid,
  ChevronDown,
  CalendarDays,
  Volume2,
  VolumeX,
  CircleHelp,
  Droplet,
  Zap,
  RotateCcw,
  RotateCw,
  Undo2,
  RefreshCw,
  Lightbulb,
  X,
  Trophy,
} from 'lucide'
import { valley } from './valley'
import { createScene } from './scene'
import { chapters, puzzle, cost, moves, measure, solve } from './game'

const $ = (id) => document.getElementById(id)
createIcons({
  icons: {
    LayoutGrid,
    ChevronDown,
    CalendarDays,
    CircleHelp,
    Droplet,
    Zap,
    RotateCcw,
    RotateCw,
    Undo2,
    RefreshCw,
    Lightbulb,
  },
})
const panel = $('panel')
const endpoint = import.meta.env.VITE_API_URL || (import.meta.env.PROD
  ? 'https://root-routes-crackle.onrender.com/api/daily'
  : '/api/daily')
const best = JSON.parse(localStorage.getItem('roots-best') || '{}')
let muted = localStorage.getItem('roots-mute') === 'yes',
  audio
function soundIcon() {
  $('sound').replaceChildren(createElement(muted ? VolumeX : Volume2))
  $('sound').ariaLabel = muted ? 'Enable sound' : 'Mute sound'
  $('sound').title = $('sound').ariaLabel
}
function pop(hz = 450) {
  if (muted || !window.AudioContext) return
  audio ||= new AudioContext()
  const osc = audio.createOscillator(),
    gain = audio.createGain()
  const now = audio.currentTime
  osc.frequency.setValueAtTime(hz, now)
  osc.frequency.exponentialRampToValueAtTime(hz * 1.45, now + 0.11)
  gain.gain.setValueAtTime(0.075, now)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.23)
  osc.connect(gain).connect(audio.destination)
  osc.start(now)
  osc.stop(now + 0.24)
}
soundIcon()
$('sound').onclick = () => {
  muted = !muted
  localStorage.setItem('roots-mute', muted ? 'yes' : 'no')
  soundIcon()
  pop()
}
let level = 0,
  game,
  path,
  allowed,
  remaining,
  collected,
  total,
  won,
  hint,
  rotation = 0
let finishTimer
valley($('sky'))
const scene = createScene(
  $('world'),
  grow,
  (dir) => (rotation = (rotation - dir + 4) % 4),
)
const facts = [
  'A seedling uses its roots to take in water and dissolved nutrients from the soil.',
  'Roots anchor a plant in place, helping the stem stay upright.',
  'Amber tiles represent compacted soil. Dense soil layers can slow or stop roots in real gardens.',
  'Roots need oxygen too. Constantly wet soil can leave very little room for air.',
  'A sweet potato stores food in a swollen root. A regular potato is an underground stem.',
  'Deep roots of cover crops can improve soil structure and help air move through the ground.',
]
function message(text) {
  $('message').textContent = text
}
function start(index, daily) {
  clearTimeout(finishTimer)
  panel.close()
  level = index
  game = daily || puzzle(index)
  path = [game.board.indexOf('s')]
  total = game.board.filter((t) => t === 'w').length
  $('level').textContent = daily
    ? daily.day
    : 'Level ' + String(index + 1).padStart(2, '0') + ' / 06'
  $('name').textContent = game.name
  scene.load(game.board)
  update()
}
function update() {
  hint = undefined
  remaining = game.energy - measure(game.board, path)
  collected = path.filter((i) => game.board[i] === 'w').length
  won = collected === total
  allowed = won ? [] : moves(game.board, path, remaining)
  $('undo').disabled = path.length < 2
  $('hint').disabled = won
  $('water').textContent = collected + ' / ' + total
  $('energy').textContent = remaining + ' / ' + game.energy
  $('bar').firstElementChild.style.width = (100 * remaining) / game.energy + '%'
  scene.paint(path, allowed, hint, won)
  if (won) {
    message('All drops collected!')
    if (!game.day) {
      best[level] = Math.min(best[level] ?? Infinity, game.energy - remaining)
      localStorage.setItem('roots-best', JSON.stringify(best))
    }
    finishTimer = setTimeout(finish, 850)
  } else if (!allowed.length)
    message(
      remaining ? 'Dead end! Undo a step.' : 'Out of energy! Try undoing.',
    )
  else if (path.length === 1)
    message(
      game.board.includes('~')
        ? 'Amber soil costs 2 energy per step.'
        : 'Tap a highlighted tile to grow your root.',
    )
  else message('Collect every drop in one continuous path.')
}
function grow(i) {
  if (won || i < 0 || panel.open) return
  if (!allowed.includes(i)) {
    if (path.includes(i))
      message('Roots can’t cross. Undo to change direction.')
    else if (game.board[i] === '#')
      message('Rock blocks the root. Grow around it.')
    else if (cost(game.board, i) > remaining)
      message('Too little energy. Undo a step.')
    else message('Choose an outlined tile beside the root tip.')
    return
  }
  path.push(i)
  pop(game.board[i] === 'w' ? 780 : 284)
  update()
}
$('undo').onclick = () => {
  if (path.length > 1) {
    clearTimeout(finishTimer)
    path.pop()
    pop(200)
    update()
  }
}
$('restart').onclick = () => start(level, game.day ? game : null)
$('hint').onclick = () => {
  const solution = solve(game.board, path, remaining)
  hint = solution?.[0]
  scene.paint(path, allowed, hint, won)
  message(
    solution
      ? 'Follow the golden outline.'
      : 'No route left. Undo and try another turn.',
  )
}
$('left').onclick = () => scene.turn(-1)
$('right').onclick = () => scene.turn(1)
function modal(title, body) {
  panel.innerHTML =
    '<button id="close" aria-label="Close"></button><h2></h2>' + body
  panel.querySelector('h2').textContent = title
  $('close').append(createElement(X))
  $('close').onclick = () => panel.close()
  if (!panel.open) panel.showModal()
}
$('help').onclick = () =>
  modal(
    'How to play',
    `
  <p>Guide the seedling’s root to <b>every blue drop</b> before its energy runs out.</p>
  <p>Tap an outlined tile next to the tip. Each step costs <b>1 energy</b>. Amber soil costs <b>2</b>. Avoid rocks and your own trail.</p>
  <p>Use <b>Undo</b> to backtrack or <b>Hint</b> to find the next step on a winning route.</p>
  <p class="note">Arrows or WASD to grow · Q/E to rotate · Z to undo · H for a hint · R to reset</p>
  <button class="go" onclick="this.closest('dialog').close()">Got it</button>`,
  )
function levels() {
  modal('Choose a level', '<div id="list"></div>')
  chapters.forEach(([name], i) => {
    const btn = document.createElement('button')
    btn.innerHTML = '<small>0' + (i + 1) + '</small>' + name
    if (best[i]) {
      btn.append(createElement(Trophy))
      btn.title = 'Best: ' + best[i] + ' energy'
    }
    if (i === level) btn.className = 'selected'
    btn.onclick = () => start(i)
    $('list').append(btn)
  })
}
$('levels').onclick = levels
function finish() {
  const used = game.energy - remaining
  const last = level === chapters.length - 1
  modal(
    used === game.par ? 'Perfect route!' : 'Garden in bloom!',
    `
    <div class="award"></div>
    <p>Collected all <b>${total} drops</b> with <b>${used} energy</b>.<br>Most efficient route · ${game.par} energy</p>
    ${game.day ? '' : '<p class="fact">' + facts[level] + '</p>'}
    ${game.day ? '<form><input placeholder="ABC" aria-label="Initials" maxlength="3" pattern="[A-Za-z0-9]{1,3}" required><button class="go">Post score</button></form><p id="result"></p>' : '<button class="go" id="next">' + (last ? 'Choose a level' : 'Next level') + '</button>'}
    <button class="again" id="again">Play again</button>`,
  )
  panel.querySelector('.award').append(createElement(Trophy))
  $('again').onclick = $('restart').onclick
  if (game.day) panel.querySelector('form').onsubmit = submit
  else $('next').onclick = () => (last ? levels() : start(level + 1))
}
function leaderboard(entries) {
  const container = $('scores')
  if (!entries.length) container.textContent = 'Be the first to finish today.'
  entries.forEach(({ name, used }, i) => {
    const row = document.createElement('div')
    row.textContent = i + 1 + '. ' + name + '  ·  ' + used + ' energy'
    container.append(row)
  })
}
async function submit(e) {
  e.preventDefault()
  const form = e.target
  form.querySelector('button').disabled = true
  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        day: game.day,
        path,
        name: form.querySelector('input').value,
      }),
      signal: AbortSignal.timeout(15000),
    })
    const result = await res.json()
    if (!form.isConnected || !panel.open) return
    if (!res.ok) throw Error(result.error)
    modal(
      'Daily scores',
      '<p>Verified · ' +
        result.used +
        ' energy</p><div id="scores"></div><button class="go" id="back">Back to levels</button>',
    )
    leaderboard(result.leaders)
    $('back').onclick = levels
  } catch {
    if (form.isConnected) {
      $('result').textContent =
        'Score unavailable. Retry or reopen today’s challenge.'
      form.querySelector('button').disabled = false
    }
  }
}
async function daily() {
  modal('Daily challenge', '<p id="loading">Waking up today’s garden…</p>')
  const status = $('loading')
  try {
    const res = await fetch(endpoint, { signal: AbortSignal.timeout(65000) })
    if (!res.ok) throw Error()
    const data = await res.json()
    if (!panel.open || !status.isConnected) return
    modal(
      'Daily challenge',
      '<p>' +
        data.day +
        ' UTC · Lowest energy wins</p><div id="scores"></div><button class="go" id="play">Play daily</button>',
    )
    leaderboard(data.leaders)
    $('play').onclick = () => start(-1, data)
  } catch {
    if (panel.open && status.isConnected) {
      modal(
        'Daily challenge',
        '<p>Couldn’t reach the garden. All six levels are ready to play.</p><button class="go" id="retry">Retry</button>',
      )
      $('retry').onclick = daily
    }
  }
}
$('day').onclick = daily
window.addEventListener('keydown', (e) => {
  if (panel.open || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return
  const key = e.key.toLowerCase()
  const index = [
    'arrowup',
    'arrowright',
    'arrowdown',
    'arrowleft',
    'w',
    'd',
    's',
    'a',
  ].indexOf(key)
  if (index >= 0) {
    e.preventDefault()
    grow(path.at(-1) + [-7, 1, 7, -1][(index + rotation) % 4])
  }
  const action = { q: 'left', e: 'right', r: 'restart', h: 'hint', z: 'undo' }[
    key
  ]
  if (action) $(action).click()
})
start(0)
