import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

const sphere = new T.SphereGeometry(1, 16, 12)
const stone = new T.DodecahedronGeometry(1, 0)
const leafShape = new T.SphereGeometry(1, 9, 6)
const tile = new RoundedBoxGeometry(0.994, 0.35, 0.994, 2, 0.095)
const block = new RoundedBoxGeometry(1, 1, 1, 2, 0.1)
const cone = new T.ConeGeometry(1, 1, 8)
const bar = new T.CylinderGeometry(1, 1, 1, 10)
const disk = new T.CircleGeometry(1, 24)
const ring = new T.RingGeometry(0.92, 1, 32)
const mats = new Map()
function material(color, lit = true) {
  const key = color + lit
  if (!mats.has(key))
    mats.set(
      key,
      lit
        ? new T.MeshStandardMaterial({ color, roughness: 0.82 })
        : new T.MeshBasicMaterial({ color }),
    )
  return mats.get(key)
}
function add(parent, geometry, color, x, y, z, a = 1, b = a, c = a) {
  const obj = new T.Mesh(
    geometry,
    typeof color === 'object' ? color : material(color),
  )
  obj.position.set(x, y, z)
  obj.scale.set(a, b, c)
  parent.add(obj)
  return obj
}
function group(parent, x = 0, y = 0, z = 0) {
  const g = new T.Group()
  g.position.set(x, y, z)
  parent.add(g)
  return g
}
function stem(parent, from, to, radius, color) {
  const a = new T.Vector3(...from),
    b = new T.Vector3(...to)
  const center = a.clone().lerp(b, 0.5)
  const rod = add(
    parent,
    bar,
    color,
    ...center.toArray(),
    radius,
    a.distanceTo(b),
    radius,
  )
  rod.quaternion.setFromUnitVectors(
    new T.Vector3(0, 1, 0),
    b.sub(a).normalize(),
  )
}
function flat(parent, geometry, mat, x, y, z, size, width = size) {
  const obj = add(parent, geometry, mat, x, y, z, size, width, 1)
  obj.rotation.x = -Math.PI / 2
  return obj
}
function shadowTexture() {
  const el = document.createElement('canvas')
  el.width = el.height = 64
  const ctx = el.getContext('2d')
  const fill = ctx.createRadialGradient(32, 32, 0, 32, 32, 32)
  fill.addColorStop(0, '#182407bb')
  fill.addColorStop(0.62, '#18240750')
  fill.addColorStop(1, '#18240700')
  ctx.fillStyle = fill
  ctx.fillRect(0, 0, 64, 64)
  return new T.CanvasTexture(el)
}
const shadowMat = new T.MeshBasicMaterial({
  map: shadowTexture(),
  transparent: true,
  depthWrite: false,
})
function shadow(parent, x, z, r) {
  flat(parent, disk, shadowMat, x + 0.04, 0.008, z + 0.02, r, r * 0.83)
}
// Batch repeated geometry to keep the meadow inexpensive on mobile GPUs.
function batch(source, parent) {
  source.updateMatrixWorld(true)
  const sets = new Map()
  source.traverse((mesh) => {
    if (!mesh.isMesh) return
    const key = mesh.geometry.uuid + mesh.material.uuid
    if (!sets.has(key)) sets.set(key, [])
    sets.get(key).push(mesh)
  })
  for (const items of sets.values()) {
    const inst = new T.InstancedMesh(
      items[0].geometry,
      items[0].material,
      items.length,
    )
    inst.castShadow = items[0].material.isMeshStandardMaterial === true
    inst.receiveShadow = inst.castShadow
    items.forEach((item, i) => inst.setMatrixAt(i, item.matrixWorld))
    parent.add(inst)
  }
}
const xOf = (i) => (i % 7) - 3
const zOf = (i) => Math.floor(i / 7) - 3
const gold = material('#ffda45', false)
const cream = material('#ffffdc', false)
function flower(g, x, z, color, scale) {
  const f = group(g, x, 0, z)
  f.scale.setScalar(scale)
  stem(f, [0, 0, 0], [0, 0.22, 0], 0.016, '#73a737')
  for (let a = 0; a < 6; a++) {
    add(
      f,
      leafShape,
      color,
      Math.cos(a * 1.047) * 0.066,
      0.22,
      Math.sin(a * 1.047) * 0.066,
      0.056,
      0.04,
      0.056,
    )
  }
  add(f, sphere, gold, 0, 0.253, 0, 0.056)
}
function bush(g, x, z, r) {
  shadow(g, x, z, r * 1.55)
  add(g, stone, '#398842', x, r * 0.4, z, r, r * 0.86, r)
  add(g, stone, '#77b72f', x - r * 0.55, r * 0.62, z + 0.05, r * 0.7)
  add(g, stone, '#a3ce3d', x + r * 0.7, r * 0.45, z + 0.04, r * 0.56)
}
function pine(g, x, z, h) {
  shadow(g, x, z, 0.64)
  add(g, bar, '#824629', x, h * 0.25, z, 0.11, h * 0.5, 0.11)
  ;['#186848', '#239251', '#65b83f'].forEach((c, j) => {
    const w = (0.32 - j * 0.052) * h
    add(g, cone, c, x, h * (0.42 + 0.205 * j), z, w, h * 0.54, w).rotation.y =
      j * 0.4
  })
}
function rock(g, x, z) {
  shadow(g, x, z, 0.61)
  add(g, stone, '#757984', x - 0.045, 0.2, z, 0.42, 0.41, 0.375).rotation.set(
    0.2,
    0.4,
    -0.28,
  )
  add(g, stone, '#9998a1', x + 0.24, 0.1, z + 0.16, 0.205, 0.22, 0.21)
  add(g, stone, '#adb0ad', x - 0.22, 0.08, z + 0.25, 0.12)
  add(g, stone, '#9eb64e', x - 0.135, 0.522, z - 0.06, 0.19, 0.073, 0.16)
}
function plant(g) {
  const seed = group(g)
  add(seed, sphere, '#f4a646', 0, 0.34, 0, 0.35, 0.375, 0.29)
  add(seed, sphere, '#ffe397', 0, 0.32, 0.115, 0.328, 0.312, 0.23)
  for (const sign of [-1, 1]) {
    add(
      seed,
      sphere,
      material('#362016', false),
      0.123 * sign,
      0.374,
      0.325,
      0.036,
      0.055,
      0.026,
    )
    add(seed, sphere, cream, 0.123 * sign - 0.008, 0.395, 0.348, 0.01)
    add(
      seed,
      sphere,
      '#ff8360',
      0.185 * sign,
      0.308,
      0.302,
      0.056,
      0.028,
      0.017,
    )
    const leaf = add(
      seed,
      leafShape,
      sign === 1 ? '#5fc12b' : '#a2e126',
      sign * 0.209,
      0.865,
      0.006,
      0.319,
      0.118,
      0.176,
    )
    leaf.rotation.z = sign * 0.6
    leaf.rotation.x = 0.22
    stem(seed, [0, 0.74, 0.08], [sign * 0.33, 0.965, 0.118], 0.013, '#53992e')
  }
  const smile = new T.TorusGeometry(0.057, 0.012, 6, 12, Math.PI)
  add(seed, smile, material('#49221e', false), 0, 0.328, 0.349).rotation.z =
    Math.PI
  stem(seed, [0, 0.56, 0], [0, 0.88, 0], 0.042, '#458828')
  return seed
}
const dropShape = new T.LatheGeometry(
  [
    [0, -0.27],
    [0.12, -0.24],
    [0.207, -0.17],
    [0.246, -0.065],
    [0.237, 0.035],
    [0.187, 0.14],
    [0.09, 0.284],
    [0, 0.444],
  ].map(([x, y]) => new T.Vector2(x, y)),
  24,
)
const waterMat = new T.MeshStandardMaterial({
  color: '#009cff',
  roughness: 0.16,
  emissive: '#0052a2',
})
function drop(g, x, z) {
  shadow(g, x, z, 0.45)
  flat(g, disk, material('#119fd4', false), x, 0.015, z, 0.34)
  flat(g, ring, material('#96ffff', false), x, 0.021, z, 0.352)
  const obj = group(g, x, 0.58, z)
  add(obj, dropShape, waterMat, 0, 0, 0)
  add(obj, sphere, cream, -0.095, 0.075, 0.18, 0.042, 0.1, 0.027).rotation.z =
    -0.35
  add(obj, sphere, cream, -0.131, -0.05, 0.206, 0.023)
  for (const dir of [-1, 1]) {
    const spark = group(obj, dir * 0.29, dir * 0.18, 0)
    add(spark, stone, cream, 0, 0, 0, 0.02, 0.093, 0.02)
    add(spark, stone, cream, 0, 0, 0, 0.066, 0.02, 0.02)
  }
  return obj
}
function meadow(g, board) {
  let state = 217
  const random = () => (state = (state * 16807) % 2147483647) / 2147483647
  const greens = ['#90c945', '#a2d251', '#9bce45', '#93c64b']
  const points = [
    [-4, -2, 1.62],
    [-3, -4, 1.85],
    [-2, -4, 1.23],
    [2, -4, 1.46],
    [4, -3, 1.82],
    [4, -2, 1.2],
    [-4, 1, 1.28],
  ]
  for (let x = -4; x <= 4; x++)
    for (let z = -4; z <= 4; z++) {
      const edge = Math.abs(x) === 4 || Math.abs(z) === 4
      if (Math.abs(x) + Math.abs(z) === 8) continue
      const t = board[(z + 3) * 7 + x + 3]
      const deep = 0.68 + random() * 0.49
      const top = edge ? -0.09 - random() * 0.12 : 0
      const piece = group(g, x, top, z)
      add(piece, block, '#774331', 0, -0.61 - deep / 2, 0, 0.988, deep, 0.988)
      add(piece, block, '#ac6338', 0, -0.51, 0, 0.998, 0.55, 0.998)
      const color = edge
        ? '#63ab37'
        : t === '~'
          ? '#f6bc60'
          : greens[Math.floor(random() * 4)]
      add(piece, tile, color, 0, -0.175, 0)
      if (edge) {
        for (let j = 0; j < 4; j++) {
          const side = Math.abs(x) === 4
          const a = side ? Math.sign(x) * 0.467 : random() - 0.5
          const b = side ? random() - 0.5 : Math.sign(z) * 0.467
          add(
            piece,
            stone,
            j % 2 ? '#9c593c' : '#d68b50',
            a,
            -0.5 - random() * 0.64,
            b,
            0.078 + random() * 0.07,
            0.084,
            0.098,
          )
          if (j % 2)
            add(
              piece,
              stone,
              '#60a337',
              a,
              -0.21,
              b,
              0.135,
              0.23 + random() * 0.13,
              0.14,
            )
        }
        bush(
          piece,
          random() * 0.4 - 0.19,
          random() * 0.36 - 0.18,
          0.23 + random() * 0.245,
        )
        for (let j = 0; j < 3; j++)
          flower(
            piece,
            random() - 0.5,
            random() - 0.5,
            [cream, '#ff8457', gold][Math.floor(random() * 3)],
            0.55 + random() * 0.52,
          )
        if (random() < 0.32) {
          const mush = group(piece, 0.29, 0, 0.24)
          add(mush, bar, '#ffedc8', 0, 0.14, 0, 0.071, 0.28, 0.071)
          add(mush, sphere, '#eb4a23', 0, 0.28, 0, 0.176, 0.11, 0.176)
          add(mush, sphere, cream, 0.05, 0.37, 0, 0.04)
        }
      } else {
        if (t === '#') rock(piece, 0, 0)
        for (let j = 0; j < 3; j++) {
          const a = random() * 0.76 - 0.38,
            b = random() * 0.76 - 0.38
          add(
            piece,
            stone,
            t === '~' ? '#cd954b' : j % 2 ? '#7fb544' : '#c4e674',
            a,
            0.005,
            b,
            0.029 + random() * 0.035,
            0.012,
            0.032,
          )
        }
        if (random() < 0.65 && t !== '~')
          for (let j = -1; j <= 1; j++) {
            add(
              piece,
              cone,
              '#74ac32',
              0.3 + j * 0.045,
              0.055,
              -0.32,
              0.034,
              0.1 + random() * 0.09,
              0.026,
            ).rotation.z = -j * 0.38
          }
      }
    }
  for (const [x, z, h] of points) pine(g, x, z, h)
}
const outline = new T.Shape()
outline.moveTo(-0.31, -0.437)
outline.lineTo(0.31, -0.437)
outline.quadraticCurveTo(0.437, -0.437, 0.437, -0.31)
outline.lineTo(0.437, 0.31)
outline.quadraticCurveTo(0.437, 0.437, 0.31, 0.437)
outline.lineTo(-0.31, 0.437)
outline.quadraticCurveTo(-0.437, 0.437, -0.437, 0.31)
outline.lineTo(-0.437, -0.31)
outline.quadraticCurveTo(-0.437, -0.437, -0.31, -0.437)
const rim = new T.TubeGeometry(
  new T.CatmullRomCurve3(
    outline.getPoints(12).map((p) => new T.Vector3(p.x, 0, p.y)),
    true,
  ),
  80,
  0.021,
  6,
  true,
)

export function createScene(canvas, select, rotate) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance',
  })
  const scene = new T.Scene()
  const camera = new T.OrthographicCamera(-7, 7, 6, -6, 0.1, 90)
  const sun = new T.DirectionalLight('#fff0ca', 2.14)
  sun.position.set(-6, 10, 2)
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate = false
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  Object.assign(sun.shadow.camera, {
    left: -7,
    right: 7,
    top: 7,
    bottom: -7,
    near: 1,
    far: 24,
  })
  sun.shadow.normalBias = 0.025
  sun.shadow.bias = -0.0003
  sun.shadow.intensity = 0.6
  scene.add(new T.HemisphereLight('#fffff4', '#ffd0bb', 1.75), sun)
  const land = group(scene),
    objects = group(scene),
    route = group(scene)
  const seed = plant(scene)
  const ray = new T.Raycaster(),
    plane = new T.Plane(new T.Vector3(0, 1, 0), 0)
  const point = new T.Vector3()
  let drops,
    tip,
    options = [],
    angle = 0.49,
    target = angle,
    hover = -1,
    won = false
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
    renderer.setSize(w, h, false)
    const compact = w < 760 || w / h < 1.05
    const width = Math.max(
      compact ? 12.2 : 15.4,
      ((compact ? 11.7 : 12.55) * w) / h,
    )
    camera.left = -width / 2
    camera.right = width / 2
    camera.top = (width * h) / w / 2
    camera.bottom = -camera.top
    camera.updateProjectionMatrix()
  }
  resize()
  window.addEventListener('resize', resize)
  function pick(e) {
    const rect = canvas.getBoundingClientRect()
    ray.setFromCamera(
      new T.Vector2(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        1 - ((e.clientY - rect.top) / rect.height) * 2,
      ),
      camera,
    )
    // A floating drop can project above the footprint of its tile.
    for (const { i } of options) {
      const drop = drops.get(i)
      if (drop && ray.intersectObject(drop.water, true).length) return i
    }
    ray.ray.intersectPlane(plane, point)
    const x = Math.round(point.x),
      z = Math.round(point.z)
    return Math.max(Math.abs(x), Math.abs(z)) > 3 ? -1 : (z + 3) * 7 + x + 3
  }
  canvas.addEventListener('pointermove', (e) => {
    hover = pick(e)
    canvas.style.cursor = options.some((o) => o.i === hover)
      ? 'pointer'
      : 'default'
  })
  canvas.addEventListener('pointerleave', () => (hover = -1))
  canvas.addEventListener('click', (e) => select(pick(e)))
  function dispose(g) {
    g.traverse((m) => {
      if (m.isInstancedMesh) m.dispose()
    })
    g.clear()
  }
  function load(board) {
    dispose(land)
    objects.clear()
    const terrain = new T.Group()
    meadow(terrain, board)
    batch(terrain, land)
    renderer.shadowMap.needsUpdate = true
    drops = new Map()
    board.forEach((t, i) => {
      if (t === 'w') {
        const base = group(objects)
        drops.set(i, { base, water: drop(base, xOf(i), zOf(i)) })
      }
    })
    const start = board.indexOf('s')
    seed.position.set(xOf(start), 0.04, zOf(start))
    shadow(objects, xOf(start), zOf(start), 0.56)
  }
  const active = material('#ffffc6', false),
    hint = material('#ffb21f', false)
  function paint(path, allowed, suggestion, complete) {
    won = complete
    dispose(route)
    for (const [i, d] of drops) d.base.visible = !path.includes(i)
    const trail = new T.Group()
    path.forEach((i, j) => {
      const x = xOf(i),
        z = zOf(i)
      if (j) {
        const prev = path[j - 1]
        stem(
          trail,
          [xOf(prev), 0.105, zOf(prev)],
          [x, 0.105, z],
          0.108,
          '#ffdb85',
        )
        add(trail, sphere, '#ffdb85', x, 0.105, z, 0.109)
        if (j % 2 || won) {
          add(
            trail,
            leafShape,
            '#359832',
            x + 0.102,
            0.207,
            z,
            0.155,
            0.067,
            0.081,
          ).rotation.z = 0.48
          add(
            trail,
            leafShape,
            '#71bb28',
            x - 0.102,
            0.215,
            z,
            0.158,
            0.064,
            0.091,
          ).rotation.z = -0.54
        }
        if (won) flower(trail, x + 0.17, z + 0.1, cream, 1.18)
      }
    })
    batch(trail, route)
    tip = path.at(-1)
    if (path.length > 1 && !won)
      flat(route, ring, cream, xOf(tip), 0.024, zOf(tip), 0.27)
    options = allowed.map((i) => {
      const obj = group(route, xOf(i), 0.04, zOf(i))
      const color = i === suggestion ? hint : active
      add(obj, rim, color, 0, 0, 0)
      if (!drops.has(i)) {
        add(obj, block, color, 0, 0.008, 0, 0.23, 0.026, 0.06)
        add(obj, block, color, 0, 0.009, 0, 0.06, 0.026, 0.23)
      }
      return { obj, i }
    })
  }
  let prevTime = 0
  renderer.setAnimationLoop((ms) => {
    const dt = Math.min(0.1, (ms - prevTime) / 1000)
    prevTime = ms
    angle += (target - angle) * (reduce ? 1 : 1 - Math.exp(-dt * 9))
    const time = reduce ? 0 : ms / 1000
    const tilt = 0.84
    camera.position.set(
      17 * Math.sin(angle),
      17 * Math.tan(tilt),
      17 * Math.cos(angle),
    )
    camera.lookAt(0, -0.35, 0)
    seed.rotation.y = angle
    seed.rotation.x = -0.28
    seed.scale.setScalar((won ? 1.45 : 1.1) + 0.025 * Math.sin(time * 3))
    for (const [i, { water }] of drops || []) {
      water.rotation.y = angle
      water.position.y = 0.56 + 0.065 * Math.sin(time * 2.5 + i)
    }
    for (const { obj, i } of options) {
      obj.scale.setScalar(
        hover === i ? 0.88 : 0.97 + 0.025 * Math.sin(time * 4),
      )
    }
    renderer.render(scene, camera)
  })
  return {
    load,
    paint,
    turn(dir) {
      target += (dir * Math.PI) / 2
      rotate(dir)
    },
  }
}
