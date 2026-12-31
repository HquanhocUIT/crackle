import { test } from 'node:test'
import assert from 'node:assert/strict'
import { puzzle, solve, chapters } from '../FE/game.js'
import { challenge, score } from './daily.js'

function verify(game) {
  const start = game.board.indexOf('s')
  const path = [start, ...solve(game.board, [start], game.energy)]
  assert.equal(score(game, path), game.par)
  assert.equal(score(game, path.slice(0, -1)), null)
  assert.equal(score(game, [start, start, ...path]), null)
  assert.equal(score(game, [start, 100]), null)
  assert.equal(score(game, [...path, start]), null)
  assert.equal(score({ ...game, energy: game.par - 1 }, path), null)
}
test('Campaign puzzles have legal solutions', () =>
  chapters.forEach((_, i) => verify(puzzle(i))))
test('Every daily transformation preserves the optimal cost', () => {
  for (let i = 0; i < 40; i++)
    verify(
      challenge(new Date(Date.UTC(2027, 0, i + 1)).toISOString().slice(0, 10)),
    )
})
