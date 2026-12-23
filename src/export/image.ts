import fontUrl from '@fontsource-variable/gabarito/files/gabarito-latin-wght-normal.woff2?url'
import { NECK_HEIGHT, NECK_WIDTH } from '../neck/geometry'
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
export const IMAGE_WIDTH = NECK_WIDTH + MARGIN * 2
export const IMAGE_HEIGHT = NECK_TOP + NECK_HEIGHT + 72
/** Sharp when printed or zoomed. */
const PIXEL_RATIO = 2

/** A self-contained copy of the neck with a caption. An image can't see the page's styles or font, so it carries its own. */
export function composeImage(neck: SVGSVGElement, caption: Caption, theme: 'light' | 'dark', fontData: string): string {
  const element = (name: string, attributes: Record<string, string | number>, text?: string) => {
    const node = document.createElementNS(SVG, name)
    for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, String(value))
    if (text !== undefined) node.textContent = text
    return node
  }

  const copy = neck.cloneNode(true) as SVGSVGElement
  copy.removeAttribute('class')
  for (const [key, value] of Object.entries({ x: MARGIN, y: NECK_TOP, width: NECK_WIDTH, height: NECK_HEIGHT })) {
    copy.setAttribute(key, String(value))
  }
  for (const target of copy.querySelectorAll('.note-target')) target.remove()
  for (const note of copy.querySelectorAll('.sounding')) note.classList.remove('sounding')

  const image = element('svg', {
    width: IMAGE_WIDTH,
    height: IMAGE_HEIGHT,
    viewBox: `0 0 ${IMAGE_WIDTH} ${IMAGE_HEIGHT}`,
    'data-theme': theme,
  })
  const font = `@font-face{font-family:'Gabarito Variable';font-weight:400 900;src:url(${fontData}) format('woff2')}`
  const own = `:root{font-family:var(--font)}.title{fill:var(--text);font-size:44px;font-weight:500}.line{fill:var(--text-2);font-size:18px}`
  const bottom = IMAGE_HEIGHT - 40
  image.append(
    element('style', {}, font + tokensCss + neckCss + own),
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

/** Saves what the neck shows, in the current theme, as a PNG. */
export async function saveImage(caption: Caption): Promise<void> {
  const neck = document.querySelector<SVGSVGElement>('svg.neck')
  if (!neck) throw new Error('There is no neck on the page to save')

  const chosen = document.documentElement.dataset.theme
  const dark = chosen ? chosen === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches
  const svg = composeImage(neck, caption, dark ? 'dark' : 'light', await readAsDataUrl(fontUrl))

  const svgUrl = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }))
  try {
    const image = new Image()
    image.src = svgUrl
    await image.decode()
    const canvas = document.createElement('canvas')
    canvas.width = IMAGE_WIDTH * PIXEL_RATIO
    canvas.height = IMAGE_HEIGHT * PIXEL_RATIO
    canvas.getContext('2d')!.drawImage(image, 0, 0, canvas.width, canvas.height)
    const png = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'))
    if (!png) throw new Error('The browser could not create the image')
    download(png, fileName(caption))
  } finally {
    URL.revokeObjectURL(svgUrl)
  }
}

function download(file: Blob, name: string) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(file)
  link.download = name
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
