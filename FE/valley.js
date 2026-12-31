// Paint the distant valley once per resize, independently of the 3D board.
export function valley(canvas) {
  const ctx = canvas.getContext('2d')
  function draw() {
    const w = (canvas.width = innerWidth * 1.25),
      h = (canvas.height = innerHeight * 1.25)
    let seed = 180
    const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647
    const sky = ctx.createLinearGradient(0, 0, 0, h)
    sky.addColorStop(0, '#64c9d9')
    sky.addColorStop(0.34, '#d4f4cc')
    sky.addColorStop(0.71, '#75c7ab')
    sky.addColorStop(1, '#327d69')
    ctx.fillStyle = sky
    ctx.fillRect(0, 0, w, h)
    function oval(x, y, a, b, color, rotation = 0) {
      ctx.fillStyle = color
      ctx.beginPath()
      ctx.ellipse(x, y, a, b, rotation, 0, 2 * Math.PI)
      ctx.fill()
    }
    for (let i = 0; i < 11; i++) {
      const x = r() * w,
        y = (0.06 + r() * 0.26) * h
      const a = h * (0.06 + r() * 0.105)
      for (let j = 0; j < 9; j++)
        oval(
          x + r() * a * 1.8,
          y - r() * a * 0.2,
          a * (0.26 + r() * 0.61),
          a * r() * 0.38,
          '#fffde953',
        )
    }
    function pine(x, y, size, c) {
      ctx.fillStyle = c
      for (let i = 0; i < 3; i++) {
        const width = size * (0.25 - i * 0.046),
          base = y - size * i * 0.225
        ctx.beginPath()
        ctx.moveTo(x - width, base)
        ctx.lineTo(x, base - size * 0.55)
        ctx.lineTo(x + width, base)
        ctx.fill()
      }
    }
    const layers = [
      '#96d5b4',
      '#72c5ae',
      '#54b3a0',
      '#389785',
      '#237668',
      '#13574f',
      '#103e40',
    ]
    layers.forEach((color, i) => {
      const ridge = (x) =>
        h *
        (0.38 +
          i * 0.103 +
          Math.sin((x / w) * 8 + i * 3) * 0.046 +
          Math.sin((x / w) * 14 + i) * 0.022 -
          Math.pow((x / w) * 2 - 1, 2) * (0.18 + i * 0.022))
      ctx.fillStyle = color
      ctx.beginPath()
      ctx.moveTo(0, h)
      for (let x = 0; x < w + 5; x += 4) ctx.lineTo(x, ridge(x))
      ctx.lineTo(w, h)
      ctx.fill()
      for (let x = 0; x < w; x += h * 0.009) {
        const size = h * (0.018 + i * 0.018) * (0.52 + r())
        if (i > 1) pine(x, ridge(x) + size * 0.12, size, color)
        else oval(x, ridge(x), size * 0.72, size, color)
      }
    })
    const fog = ctx.createRadialGradient(
      w * 0.5,
      h * 0.52,
      0,
      w * 0.5,
      h * 0.52,
      w * 0.68,
    )
    fog.addColorStop(0, '#ecffdccc')
    fog.addColorStop(0.6, '#bbffdd52')
    fog.addColorStop(1, '#bbffdd00')
    ctx.fillStyle = fog
    ctx.fillRect(0, 0, w, h)
    for (const side of [0, w]) {
      for (let i = 0; i < 130; i++) {
        const t = r(),
          a = h * (0.018 + r() * 0.071)
        const x = side + (side ? -1 : 1) * w * 0.27 * t
        const y = h * (0.74 + t * 0.39 + r() * 0.18)
        oval(
          x,
          y,
          a * 0.35,
          a,
          ['#225f44', '#124f43', '#367351', '#104640'][i % 4],
          r() * 2 - 1,
        )
      }
    }
    for (let j = 0; j < 90; j++)
      oval(r() * w, r() * h, 1 + r() * 3, 1 + r() * 3, '#fffdbf99')
  }
  draw()
  window.addEventListener('resize', draw)
}
