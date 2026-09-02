import type { RecipeImage } from '@/types/recipe'

export interface CoverPalette {
  bg: string
  bgAccent: string
  plate: string
  plateRing: string
  motif1: string
  motif2: string
  motif3: string
  ink: string
}

export type CoverMotif =
  | 'pancakes'
  | 'noodles'
  | 'tacos'
  | 'bowl'
  | 'cake'
  | 'potatoes'
  | 'loaf'
  | 'mug'

const PALETTES: Record<string, CoverPalette> = {
  amber: {
    bg: '#fef3c7',
    bgAccent: '#fde68a',
    plate: '#fff7ed',
    plateRing: '#fcd34d',
    motif1: '#b45309',
    motif2: '#d97706',
    motif3: '#f59e0b',
    ink: '#78350f',
  },
  emerald: {
    bg: '#d1fae5',
    bgAccent: '#a7f3d0',
    plate: '#f0fdf4',
    plateRing: '#34d399',
    motif1: '#047857',
    motif2: '#059669',
    motif3: '#10b981',
    ink: '#064e3b',
  },
  rose: {
    bg: '#ffe4e6',
    bgAccent: '#fecdd3',
    plate: '#fff1f2',
    plateRing: '#fb7185',
    motif1: '#be123c',
    motif2: '#e11d48',
    motif3: '#f43f5e',
    ink: '#881337',
  },
  stone: {
    bg: '#f5f5f4',
    bgAccent: '#e7e5e4',
    plate: '#fafaf9',
    plateRing: '#d6d3d1',
    motif1: '#57534e',
    motif2: '#78716c',
    motif3: '#a8a29e',
    ink: '#292524',
  },
  zinc: {
    bg: '#f4f4f5',
    bgAccent: '#e4e4e7',
    plate: '#fafafa',
    plateRing: '#a1a1aa',
    motif1: '#3f3f46',
    motif2: '#52525b',
    motif3: '#71717a',
    ink: '#18181b',
  },
}

const DARK_PALETTES: Record<string, CoverPalette> = {
  amber: {
    bg: '#292524',
    bgAccent: '#1c1917',
    plate: '#44403c',
    plateRing: '#b45309',
    motif1: '#f59e0b',
    motif2: '#fbbf24',
    motif3: '#fcd34d',
    ink: '#fef3c7',
  },
  emerald: {
    bg: '#0f1f1a',
    bgAccent: '#0c1a16',
    plate: '#1f3d2e',
    plateRing: '#34d399',
    motif1: '#6ee7b7',
    motif2: '#34d399',
    motif3: '#6ee7b7',
    ink: '#d1fae5',
  },
  rose: {
    bg: '#2a1116',
    bgAccent: '#1f0c10',
    plate: '#3b1a21',
    plateRing: '#fb7185',
    motif1: '#fda4af',
    motif2: '#fb7185',
    motif3: '#fda4af',
    ink: '#ffe4e6',
  },
  stone: {
    bg: '#1c1917',
    bgAccent: '#141210',
    plate: '#292524',
    plateRing: '#57534e',
    motif1: '#a8a29e',
    motif2: '#78716c',
    motif3: '#a8a29e',
    ink: '#f5f5f4',
  },
  zinc: {
    bg: '#18181b',
    bgAccent: '#101013',
    plate: '#27272a',
    plateRing: '#52525b',
    motif1: '#a1a1aa',
    motif2: '#71717a',
    motif3: '#a1a1aa',
    ink: '#f4f4f5',
  },
}

interface MotifSpec {
  paths: string
  plateLabel?: string
}

// Simple flat-illustration silhouettes; coordinates tuned to a 100x100 grid.
const MOTIFS: Record<CoverMotif, MotifSpec> = {
  pancakes: {
    paths:
      '<ellipse cx="50" cy="58" rx="34" ry="9" fill="%MOTIF3"/><ellipse cx="50" cy="48" rx="34" ry="9" fill="%MOTIF2"/><ellipse cx="50" cy="38" rx="34" ry="9" fill="%MOTIF1"/><path d="M38 24h24" stroke="%INK" stroke-width="2" stroke-linecap="round"/>',
  },
  noodles: {
    paths:
      '<path d="M24 70h52M24 78h40" stroke="%MOTIF3" stroke-width="3" stroke-linecap="round"/><path d="M30 30l40 34M66 26L28 62" stroke="%MOTIF2" stroke-width="3" stroke-linecap="round"/><circle cx="36" cy="34" r="3" fill="%MOTIF1"/>',
  },
  tacos: {
    paths:
      '<path d="M22 42a28 20 0 0 0 56 0z" fill="%MOTIF1"/><path d="M28 44c0-12 10-20 22-20s22 8 22 20z" fill="%MOTIF2"/><path d="M34 34h32" stroke="%MOTIF3" stroke-width="3" stroke-linecap="round"/>',
  },
  bowl: {
    paths:
      '<path d="M20 48a30 22 0 0 0 60 0z" fill="%MOTIF2"/><path d="M26 40c0-12 11-20 24-20s24 8 24 20z" fill="%MOTIF1"/><circle cx="50" cy="22" r="4" fill="%MOTIF3"/><circle cx="38" cy="30" r="3" fill="%MOTIF3"/>',
  },
  cake: {
    paths:
      '<rect x="26" y="30" width="48" height="34" rx="4" fill="%MOTIF2"/><rect x="32" y="22" width="36" height="12" rx="3" fill="%MOTIF1"/><circle cx="46" cy="44" r="3" fill="%MOTIF3"/><circle cx="58" cy="52" r="3" fill="%MOTIF3"/>',
  },
  potatoes: {
    paths:
      '<ellipse cx="38" cy="60" rx="14" ry="20" fill="%MOTIF1"/><ellipse cx="64" cy="52" rx="12" ry="18" fill="%MOTIF2"/><ellipse cx="52" cy="44" rx="9" ry="13" fill="%MOTIF3"/>',
  },
  loaf: {
    paths:
      '<path d="M24 50a8 8 0 0 1 8-8h36a8 8 0 0 1 8 8v12a6 6 0 0 1-6 6H30a6 6 0 0 1-6-6z" fill="%MOTIF1"/><path d="M26 46h48" stroke="%MOTIF3" stroke-width="2" stroke-linecap="round"/>',
  },
  mug: {
    paths:
      '<rect x="28" y="34" width="36" height="32" rx="4" fill="%MOTIF1"/><path d="M64 40h6a8 8 0 0 1 0 16h-6" fill="none" stroke="%MOTIF2" stroke-width="5"/><path d="M34 38l3 24M44 38l-3 24" stroke="%MOTIF3" stroke-width="2" opacity="0.6"/>',
  },
}

function dotGrain(): string {
  return '<pattern id="grain" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="var(--c-grain)" opacity="0.08"/></pattern>'
}

/**
 * Builds a flat-illustration cover as an encoded SVG data URI.
 * Warm food palettes only; aspect variety via width/height.
 * Colors are driven by CSS custom properties so the cover adapts to the
 * OS color scheme (prefers-color-scheme) and blends with dark cards.
 */
export function makeCover(options: {
  width: number
  height: number
  palette: keyof typeof PALETTES | string
  motif: CoverMotif
}): RecipeImage {
  const light = PALETTES[options.palette] ?? PALETTES.amber
  const dark = DARK_PALETTES[options.palette] ?? DARK_PALETTES.amber
  const spec = MOTIFS[options.motif]
  const cx = options.width / 2
  const cy = options.height / 2
  const discR = Math.min(options.width, options.height) * 0.36

  const style = `<style>
    :root{--c-bg:${light.bg};--c-bgAccent:${light.bgAccent};--c-plate:${light.plate};--c-ring:${light.plateRing};--c-m1:${light.motif1};--c-m2:${light.motif2};--c-m3:${light.motif3};--c-ink:${light.ink};--c-grain:#000000}
    @media (prefers-color-scheme: dark){:root{--c-bg:${dark.bg};--c-bgAccent:${dark.bgAccent};--c-plate:${dark.plate};--c-ring:${dark.plateRing};--c-m1:${dark.motif1};--c-m2:${dark.motif2};--c-m3:${dark.motif3};--c-ink:${dark.ink};--c-grain:#ffffff}}
  </style>`

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${options.width}" height="${options.height}" viewBox="0 0 ${options.width} ${options.height}">
    <defs>${dotGrain()}</defs>
    ${style}
    <rect width="100%" height="100%" fill="var(--c-bg)"/>
    <rect width="100%" height="60%" fill="var(--c-bgAccent)" opacity="0.5"/>
    <circle cx="${cx}" cy="${cy}" r="${discR}" fill="var(--c-plate)" stroke="var(--c-ring)" stroke-width="${Math.max(2, options.width / 160)}"/>
    <g transform="translate(${cx - 50} ${cy - 50}) scale(${(discR * 2) / 100})">${spec.paths.replace(/%MOTIF1/g, 'var(--c-m1)').replace(/%MOTIF2/g, 'var(--c-m2)').replace(/%MOTIF3/g, 'var(--c-m3)').replace(/%INK/g, 'var(--c-ink)')}</g>
    <rect width="100%" height="100%" fill="url(#grain)"/>
  </svg>`

  return {
    kind: 'inline',
    dataUrl: `data:image/svg+xml,${encodeURIComponent(svg)}`,
    width: options.width,
    height: options.height,
  }
}
