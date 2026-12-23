import fontUrl from '@fontsource-variable/gabarito/files/gabarito-latin-wght-normal.woff2?url'
import { NECK_WIDTH } from '../neck/geometry'
import neckCss from '../neck/neck.css?raw'
import tokensCss from '../styles/tokens.css?raw'

export interface Caption {
  title: string
  /** Shape and tuning. */
  detail: string
  notes: string
}

const SVG = 'http://www.w3.org/2000/svg'
const MARGIN = 48
const NECK_TOP = 136
const IMAGE_WIDTH = NECK_WIDTH + MARGIN * 2
const BELOW_NECK = 72

/** Grows with the number of strings. */
const neckHeight = (neck: SVGSVGElement): number => Number(neck.getAttribute('viewBox')!.split(' ')[3])
const imageHeight = (neck: SVGSVGElement): number => NECK_TOP + neckHeight(neck) + BELOW_NECK

/** Sharp when printed or zoomed. */
const PIXEL_RATIO = 2

/** A self-contained copy of the neck with a caption. An image can't see the page's styles or font, so it carries its own. */
export function composeImage(neck: SVGSVGElement, caption: Caption, theme: 'light' | 'dark', fontData: string | null): string {
  const element = (name: string, attributes: Record<string, string | number>, text?: string) => {
    const node = document.createElementNS(SVG, name)
    for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, String(value))
    if (text !== undefined) node.textContent = text
    return node
  }

  const height = imageHeight(neck)
  const copy = neck.cloneNode(true) as SVGSVGElement
  copy.removeAttribute('class')
  for (const [key, value] of Object.entries({ x: MARGIN, y: NECK_TOP, width: NECK_WIDTH, height: neckHeight(neck) })) {
    copy.setAttribute(key, String(value))
  }
  for (const target of copy.querySelectorAll('.note-target')) target.remove()
  for (const note of copy.querySelectorAll('.sounding')) note.classList.remove('sounding')

  const image = element('svg', {
    width: IMAGE_WIDTH,
    height,
    viewBox: `0 0 ${IMAGE_WIDTH} ${height}`,
    'data-theme': theme,
  })
  const font = fontData && `@font-face{font-family:'Gabarito Variable';font-weight:400 900;src:url(${fontData}) format('woff2')}`
  const own = `:root{font-family:var(--font)}.title{fill:var(--text);font-size:44px;font-weight:500}.line{fill:var(--text-2);font-size:18px}`
  const bottom = height - 40
  image.append(
    element('style', {}, (font ?? '') + tokensCss + neckCss + own),
    element('rect', { width: '100%', height: '100%', fill: 'var(--page)' }),
    element('text', { class: 'title', x: MARGIN, y: 80 }, caption.title),
    element('text', { class: 'line', x: MARGIN, y: 112 }, caption.detail),
    copy,
    element('text', { class: 'line', x: MARGIN, y: bottom }, caption.notes),
    element('text', { class: 'line', x: IMAGE_WIDTH - MARGIN, y: bottom, 'text-anchor': 'end' }, 'Groove Tools'),
  )
  return new XMLSerializer().serializeToString(image)
}

export const fileName = ({ title, detail }: Caption): string =>
  `${title} ${detail.split(',')[0]}`
    .replaceAll('♯', '-sharp')
    .replaceAll('♭', '-flat')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-') + '.png'

/** Saves what the neck shows, in the current theme, as a PNG. False if the player changed their mind. */
export async function saveImage(caption: Caption): Promise<boolean> {
  const neck = document.querySelector<SVGSVGElement>('svg.neck')
  if (!neck) throw new Error('There is no neck on the page to save')

  const chosen = document.documentElement.dataset.theme
  const dark = chosen ? chosen === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches
  const theme = dark ? 'dark' : 'light'
  const canvas = document.createElement('canvas')
  canvas.width = IMAGE_WIDTH * PIXEL_RATIO
  canvas.height = imageHeight(neck) * PIXEL_RATIO

  const withFont = await draw(composeImage(neck, caption, theme, await readAsDataUrl(fontUrl)), canvas)
  // An ordinary font is better than no words at all.
  if (!withFont) await draw(composeImage(neck, caption, theme, null), canvas)

  const png = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'))
  if (!png) throw new Error('The browser could not create the image')
  return deliver(new File([png], fileName(caption), { type: 'image/png' }))
}

/** Phones get their share sheet, which can save to Photos or send the picture on. Computers get a download. */
async function deliver(file: File): Promise<boolean> {
  const isPhone = window.matchMedia('(hover: none) and (pointer: coarse)').matches
  if (isPhone && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] })
      return true
    } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') return false
      // Sharing can be refused, for example inside another app's browser. Downloading still works there.
    }
  }
  download(file)
  return true
}

const TRIES = 20
const RETRY_MS = 50

/**
 * Draws the picture and says whether its text came out. Safari 18 reports an
 * image as ready while its font is still loading, and draws it without a single
 * letter, so this looks at the title and tries again.
 */
async function draw(svg: string, canvas: HTMLCanvasElement): Promise<boolean> {
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }))
  try {
    const image = new Image()
    image.src = url
    await image.decode()
    const context = canvas.getContext('2d', { willReadFrequently: true })!
    for (let i = 0; i < TRIES; i++) {
      context.drawImage(image, 0, 0, canvas.width, canvas.height)
      if (hasTitle(context)) return true
      await new Promise((resolve) => setTimeout(resolve, RETRY_MS))
    }
    return false
  } finally {
    URL.revokeObjectURL(url)
  }
}

/** Looks for anything but plain background where the title begins. */
function hasTitle(context: CanvasRenderingContext2D): boolean {
  const [x, y, width, height] = [MARGIN, 44, 120, 44].map((n) => n * PIXEL_RATIO) as [number, number, number, number]
  const { data } = context.getImageData(x, y, width, height)
  return data.some((value, i) => Math.abs(value - data[i % 4]!) > 40)
}

function download(file: File) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(file)
  link.download = file.name
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 10_000)
}

async function readAsDataUrl(url: string): Promise<string> {
  const file = await (await fetch(url)).blob()
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })
}
