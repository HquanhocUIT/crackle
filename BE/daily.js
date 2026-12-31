import { puzzle, moves, cost } from '../FE/game.js'

export function challenge(day) {
  const seed = Date.parse(day) / 86400000
  const game = puzzle(1 + (seed % 5))
  const board = Array.from({ length: 49 }, (_, i) => {
    let x = i % 7,
      y = Math.floor(i / 7)
    if (seed & 1) x = 6 - x
    if (seed & 2) y = 6 - y
    return game.board[seed & 4 ? 7 * x + y : 7 * y + x]
  })
  return { ...game, day, name: 'Daily challenge', board }
}

export function score(game, path) {
  if (
    !Array.isArray(path) ||
    path.length > 49 ||
    path[0] !== game.board.indexOf('s')
  )
    return null
  let energy = game.energy
  let targets = game.board.filter((c) => c === 'w').length
  for (let i = 1; i < path.length; i++) {
    const tile = path[i]
    if (!targets || !moves(game.board, path.slice(0, i), energy).includes(tile))
      return null
    energy -= cost(game.board, tile)
    if (game.board[tile] === 'w') targets--
  }
  return targets ? null : game.energy - energy
}
