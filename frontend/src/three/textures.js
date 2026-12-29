import { CanvasTexture, DataTexture, LinearFilter, LinearMipmapLinearFilter, RGBAFormat, RepeatWrapping, SRGBColorSpace } from 'three'
import { profile } from '../data/portfolio'

const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace'

function draw(width, height, paint) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  paint(canvas.getContext('2d'), width, height)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 8
  return texture
}

// Small waves for the sea. The pattern repeats without a visible edge.
export function waveNormals(size = 256) {
  const data = new Uint8Array(size * size * 4)
  const waves = Array.from({ length: 22 }, (_, i) => {
    const angle = i * 2.399
    const speed = 2 + (i % 11) * 1.7
    const a = Math.round(Math.cos(angle) * speed)
    const b = Math.round(Math.sin(angle) * speed)
    return { a, b, phase: i * 1.7, power: 1.15 / (1 + Math.hypot(a, b) * 0.35) }
  })
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let dx = 0
      let dy = 0
      for (const { a, b, phase, power } of waves) {
        const slope = Math.cos(((a * x + b * y) / size) * Math.PI * 2 + phase) * power
        const length = Math.hypot(a, b) || 1
        dx += (slope * a) / length
        dy += (slope * b) / length
      }
      const scale = 1 / Math.hypot(dx * 0.55, dy * 0.55, 1)
      const i = (y * size + x) * 4
      data[i] = (dx * 0.55 * scale * 0.5 + 0.5) * 255
      data[i + 1] = (dy * 0.55 * scale * 0.5 + 0.5) * 255
      data[i + 2] = (scale * 0.5 + 0.5) * 255
      data[i + 3] = 255
    }
  }
  const texture = new DataTexture(data, size, size, RGBAFormat)
  texture.wrapS = texture.wrapT = RepeatWrapping
  texture.magFilter = LinearFilter
  texture.minFilter = LinearMipmapLinearFilter
  texture.generateMipmaps = true
  texture.needsUpdate = true
  return texture
}

// A soft round glow, used for lamps, stars and the sun.
export const glowTexture = () =>
  draw(128, 128, (ctx, w) => {
    const fade = ctx.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2)
    fade.addColorStop(0, 'rgba(255,255,255,1)')
    fade.addColorStop(0.18, 'rgba(255,255,255,0.55)')
    fade.addColorStop(0.5, 'rgba(255,255,255,0.12)')
    fade.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = fade
    ctx.fillRect(0, 0, w, w)
  })

export const beamTexture = () =>
  draw(8, 256, (ctx, w, h) => {
    const fade = ctx.createLinearGradient(0, 0, 0, h)
    fade.addColorStop(0, '#ffffff')
    fade.addColorStop(0.25, '#666666')
    fade.addColorStop(1, '#000000')
    ctx.fillStyle = fade
    ctx.fillRect(0, 0, w, h)
  })

export const keyTexture = (label, color, width) =>
  draw(Math.round(256 * width), 256, (ctx, w, h) => {
    ctx.fillStyle = color
    ctx.fillRect(0, 0, w, h)
    let size = 78
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    do {
      size -= 4
      ctx.font = `600 ${size}px Poppins, sans-serif`
    } while (ctx.measureText(label).width > w * 0.86)
    ctx.fillStyle = '#0a1d35'
    ctx.fillText(label, w / 2, h / 2 + 4)
  })

function dots(ctx, x, y, size) {
  ;['#ff7f66', '#ffb95e', '#4fd1a5'].forEach((color, i) => {
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.arc(x + i * size * 3, y, size, 0, Math.PI * 2)
    ctx.fill()
  })
}

export const SCREEN = { width: 1372, height: 732, bar: 60 }

// A project screenshot inside a browser window.
export const screenTexture = (image, address) =>
  draw(SCREEN.width, SCREEN.height, (ctx, width, height) => {
    const { bar } = SCREEN
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, width, height)
    const scale = Math.max(width / image.width, (height - bar) / image.height)
    ctx.drawImage(image, (width - image.width * scale) / 2, bar, image.width * scale, image.height * scale)
    ctx.fillStyle = '#d8e4e8'
    ctx.fillRect(0, 0, width, bar)
    dots(ctx, 38, bar / 2, 9)
    ctx.font = '500 25px Poppins, sans-serif'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = '#24425c'
    ctx.fillText(address, 142, bar / 2 + 2)
  })

export const codeTexture = () =>
  draw(1280, 800, (ctx) => {
    ctx.fillStyle = '#0d2238'
    ctx.fillRect(0, 0, 1280, 800)
    dots(ctx, 50, 48, 12)
    const lines = [
      [['app', '#9fd8ff'], ['.post(', '#e9f3f5'], ["'/api/orders'", '#ffc98a'], [', async (req, res) => {', '#e9f3f5']],
      [['  const', '#ff9d8a'], [' order = ', '#e9f3f5'], ['await', '#ff9d8a'], [' Order.create(req.body)', '#e9f3f5']],
      [['  await', '#ff9d8a'], [' notify(order.seller)', '#e9f3f5']],
      [['  res', '#9fd8ff'], ['.status(', '#e9f3f5'], ['201', '#7fe3bf'], [').json(order)', '#e9f3f5']],
      [['})', '#e9f3f5']],
      [[' ', '#fff']],
      [[`// ${profile.firstName}, ${profile.company}`, '#7f9db3']],
    ]
    ctx.font = `600 42px ${MONO}`
    ctx.textBaseline = 'middle'
    lines.forEach((parts, row) => {
      let x = 50
      parts.forEach(([text, color]) => {
        ctx.fillStyle = color
        ctx.fillText(text, x, 150 + row * 86)
        x += ctx.measureText(text).width
      })
    })
  })

export const loadImage = (src) =>
  new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error(`Image not found: ${src}`))
    image.src = src
  })
