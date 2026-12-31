export const chapters = [
  [
    'Dewdrop Meadow',
    [
      '.......',
      '..#..w.',
      '....#..',
      '.s.#...',
      '....#w.',
      '..w....',
      '.......',
    ],
  ],
  [
    'Pebble Pass',
    [
      '...w.#.',
      '.#.#...',
      '..##.#.',
      'w..s.#w',
      '.##....',
      '..w.#..',
      '.......',
    ],
  ],
  [
    'Amber Dunes',
    [
      'w..~..w',
      '.#.##..',
      '.~..~#.',
      '.#ws~..',
      '.#.~.#.',
      '..##.~.',
      '.w.....',
    ],
  ],
  [
    'Clover Bend',
    [
      '.w..#..',
      '.##..w.',
      '..w~.#.',
      '.#.##..',
      '.~..s#w',
      '..#.~..',
      'w...#..',
    ],
  ],
  [
    'Fossil Hollow',
    [
      '..w..#w',
      '.#~#.~.',
      'w..#.##',
      '##.s..w',
      'w.~#.#.',
      '.#...~.',
      '...#w..',
    ],
  ],
  [
    'The Last Bloom',
    [
      'w..#..w',
      '.#.~.#.',
      '.w.#w~.',
      '.#.s.#.',
      '.~w#.~w',
      '.#.~~#.',
      'w..#...',
    ],
  ],
]
export function neighbors(i) {
  return [i - 7, i + 1, i + 7, i - 1].filter(
    (j) => j >= 0 && j < 49 && Math.abs((i % 7) - (j % 7)) <= 1,
  )
}
export function cost(board, i) {
  return board[i] === '~' ? 2 : 1
}
export function moves(board, path, energy) {
  return neighbors(path.at(-1)).filter(
    (i) => board[i] !== '#' && !path.includes(i) && cost(board, i) <= energy,
  )
}
export function measure(board, path) {
  return path.slice(1).reduce((total, i) => total + cost(board, i), 0)
}

// Iterative deepening. Every route through the remaining drops must span them.
export function solve(board, path, limit) {
  const visited = new Set(path)
  const remaining = [...board.keys()].filter(
    (i) => board[i] === 'w' && !visited.has(i),
  )
  const distance = (i, j) =>
    Math.abs((i % 7) - (j % 7)) +
    Math.abs(Math.floor(i / 7) - Math.floor(j / 7))
  const route = []
  const bounds = new Map()
  function lowerBound(at, drops) {
    const id = at + ':' + drops.join(',')
    if (bounds.has(id)) return bounds.get(id)
    const value = drops.length
      ? Math.min(
          ...drops.map(
            (i) =>
              distance(at, i) +
              lowerBound(
                i,
                drops.filter((j) => i !== j),
              ),
          ),
        )
      : 0
    bounds.set(id, value)
    return value
  }
  function search(at, drops, budget) {
    if (!drops.length) return true
    if (lowerBound(at, drops) > budget) return false
    for (const next of neighbors(at)) {
      if (visited.has(next) || board[next] === '#') continue
      const left = budget - cost(board, next)
      if (left < 0) continue
      visited.add(next)
      route.push(next)
      if (
        search(
          next,
          board[next] === 'w' ? drops.filter((i) => i !== next) : drops,
          left,
        )
      )
        return true
      visited.delete(next)
      route.pop()
    }
    return false
  }
  for (
    let budget = lowerBound(path.at(-1), remaining);
    budget <= limit;
    budget++
  ) {
    if (search(path.at(-1), remaining, budget)) return route
  }
  return null
}
export function puzzle(index) {
  const [name, rows] = chapters[index]
  const board = [...rows.join('')]
  const par = measure(board, [
    board.indexOf('s'),
    ...solve(board, [board.indexOf('s')], 35),
  ])
  return { name, board, par, energy: par + [4, 3, 3, 2, 2, 1][index] }
}
