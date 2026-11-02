export type BackgroundPatternVariant =
  | "grid"
  | "dots"
  | "blueprint"
  | "isometric"
  | "hex"
  | "diagonal-hatch"
  | "topographic"
  | "waves"
  | "aurora-mesh"
  | "ripples"
  | "radial-beams"
  | "spotlight"
  | "halftone"
  | "grain"
  | "dotted-world-map"
  | "circuit-board"
  | "constellation"
  | "radar-hud"
  | "perspective-grid"
  | "wireframe-terrain"

export type BackgroundCategory =
  | "geometric"
  | "organic"
  | "texture"
  | "composed"

export type BackgroundTone = "neutral" | "primary" | "accent" | "muted"

export type BackgroundMask = "none" | "radial" | "top" | "bottom" | "edges"

export type BackgroundScale = "sm" | "md" | "lg"

export interface BackgroundPatternMeta {
  id: BackgroundPatternVariant
  name: string
  category: BackgroundCategory
  description: string
  defaultOpacity: number
  recommendedTone: BackgroundTone
  recommendedMask: BackgroundMask
}

export const BACKGROUND_CATALOG: BackgroundPatternMeta[] = [
  {
    id: "grid",
    name: "Architectural Grid",
    category: "geometric",
    description:
      "Crisp orthogonal coordinate grid suited for dashboards, empty states, and technical canvases.",
    defaultOpacity: 0.14,
    recommendedTone: "neutral",
    recommendedMask: "radial",
  },
  {
    id: "dots",
    name: "Dot Matrix",
    category: "geometric",
    description:
      "Precision micro-dot matrix that adds subtle depth to cards, sidebars, and interactive sandboxes.",
    defaultOpacity: 0.24,
    recommendedTone: "neutral",
    recommendedMask: "radial",
  },
  {
    id: "blueprint",
    name: "Engineering Blueprint",
    category: "geometric",
    description:
      "Dual-density major/minor grid with crosshair ticks at primary intersections.",
    defaultOpacity: 0.18,
    recommendedTone: "primary",
    recommendedMask: "edges",
  },
  {
    id: "isometric",
    name: "Isometric Lattice",
    category: "geometric",
    description:
      "Seamless 30-degree triangular isometric mesh for infrastructure, developer, and product heroes.",
    defaultOpacity: 0.14,
    recommendedTone: "neutral",
    recommendedMask: "radial",
  },
  {
    id: "hex",
    name: "Honeycomb Mesh",
    category: "geometric",
    description:
      "Interlocking flat-top hexagonal tiling for security, AI, and modular system sections.",
    defaultOpacity: 0.15,
    recommendedTone: "primary",
    recommendedMask: "radial",
  },
  {
    id: "diagonal-hatch",
    name: "Diagonal Hatch",
    category: "geometric",
    description:
      "Fine 45-degree architectural hatching for banners, split panels, and editorial callouts.",
    defaultOpacity: 0.12,
    recommendedTone: "muted",
    recommendedMask: "edges",
  },
  {
    id: "topographic",
    name: "Topographic Contours",
    category: "organic",
    description:
      "Layered cartographic elevation curves that bring organic structure to auth panels and heroes.",
    defaultOpacity: 0.16,
    recommendedTone: "neutral",
    recommendedMask: "edges",
  },
  {
    id: "waves",
    name: "Fluid Waves",
    category: "organic",
    description:
      "Multi-layered bezier wave ribbons with soft translucent fills and crisp crest lines.",
    defaultOpacity: 0.22,
    recommendedTone: "primary",
    recommendedMask: "bottom",
  },
  {
    id: "aurora-mesh",
    name: "Aurora Mesh",
    category: "organic",
    description:
      "Soft multi-focal atmospheric color orbs reading directly from primary and accent OKLCH tokens.",
    defaultOpacity: 0.28,
    recommendedTone: "primary",
    recommendedMask: "none",
  },
  {
    id: "ripples",
    name: "Concentric Ripples",
    category: "organic",
    description:
      "Expanding concentric rings with alternating dashed orbits for status pages and empty states.",
    defaultOpacity: 0.18,
    recommendedTone: "neutral",
    recommendedMask: "radial",
  },
  {
    id: "radial-beams",
    name: "Radial Light Beams",
    category: "texture",
    description:
      "Converging top-down light rays and ambient corona glow tailored for landing page heroes.",
    defaultOpacity: 0.24,
    recommendedTone: "primary",
    recommendedMask: "top",
  },
  {
    id: "spotlight",
    name: "Ambient Spotlight",
    category: "texture",
    description:
      "Directional stage illumination with a subtle horizon arc for focused cards and auth layouts.",
    defaultOpacity: 0.28,
    recommendedTone: "primary",
    recommendedMask: "none",
  },
  {
    id: "halftone",
    name: "Halftone Fade",
    category: "texture",
    description:
      "Progressive print-inspired dot matrix tapering smoothly from top edge to fine micro-dots.",
    defaultOpacity: 0.22,
    recommendedTone: "neutral",
    recommendedMask: "top",
  },
  {
    id: "grain",
    name: "Organic Film Grain",
    category: "texture",
    description:
      "Pure SVG fractalNoise micro-texture adding tactile matte paper warmth without raster assets.",
    defaultOpacity: 0.12,
    recommendedTone: "neutral",
    recommendedMask: "none",
  },
  {
    id: "dotted-world-map",
    name: "Dotted World Map",
    category: "composed",
    description:
      "Precision 64x26 continental dot matrix with global infrastructure hubs and curved great-circle arcs.",
    defaultOpacity: 0.34,
    recommendedTone: "primary",
    recommendedMask: "edges",
  },
  {
    id: "circuit-board",
    name: "Circuit Board Traces",
    category: "composed",
    description:
      "45-degree chamfered PCB bus traces, central IC footprint, solder pads, and terminal vias.",
    defaultOpacity: 0.22,
    recommendedTone: "primary",
    recommendedMask: "radial",
  },
  {
    id: "constellation",
    name: "Constellation Mesh",
    category: "composed",
    description:
      "Triangulated node graph with ringed hub anchors and subtle network telemetry edges.",
    defaultOpacity: 0.28,
    recommendedTone: "neutral",
    recommendedMask: "edges",
  },
  {
    id: "radar-hud",
    name: "Orbital Radar HUD",
    category: "composed",
    description:
      "Polar range rings, cardinal degree ticks, directional sweep sector, and target blips.",
    defaultOpacity: 0.26,
    recommendedTone: "primary",
    recommendedMask: "radial",
  },
  {
    id: "perspective-grid",
    name: "Horizon Perspective Grid",
    category: "composed",
    description:
      "3D vanishing-point floor grid converging toward a glowing atmospheric horizon line.",
    defaultOpacity: 0.24,
    recommendedTone: "primary",
    recommendedMask: "bottom",
  },
  {
    id: "wireframe-terrain",
    name: "3D Wireframe Terrain",
    category: "composed",
    description:
      "Stacked perspective elevation ridges forming a twin-peak 3D architectural landscape mesh.",
    defaultOpacity: 0.24,
    recommendedTone: "neutral",
    recommendedMask: "edges",
  },
]

export const BACKGROUND_META_MAP: Record<
  BackgroundPatternVariant,
  BackgroundPatternMeta
> = BACKGROUND_CATALOG.reduce(
  (acc, item) => {
    acc[item.id] = item
    return acc
  },
  {} as Record<BackgroundPatternVariant, BackgroundPatternMeta>
)

export const SCALE_MULTIPLIER: Record<BackgroundScale, number> = {
  sm: 0.75,
  md: 1,
  lg: 1.35,
}

export interface BackgroundToneColors {
  stroke: string
  secondaryStroke: string
  glow: string
}

const TONE_VAR_MAP: Record<BackgroundTone, BackgroundToneColors> = {
  neutral: {
    stroke: "var(--foreground)",
    secondaryStroke: "var(--muted-foreground)",
    glow: "var(--muted-foreground)",
  },
  primary: {
    stroke: "var(--primary)",
    secondaryStroke: "var(--foreground)",
    glow: "var(--primary)",
  },
  accent: {
    stroke: "var(--accent-foreground)",
    secondaryStroke: "var(--primary)",
    glow: "var(--ring)",
  },
  muted: {
    stroke: "var(--muted-foreground)",
    secondaryStroke: "var(--border)",
    glow: "var(--border)",
  },
}

export function resolveToneColors(
  tone: BackgroundTone = "neutral",
  resolved?: Partial<BackgroundToneColors>
): BackgroundToneColors {
  const base = TONE_VAR_MAP[tone]
  return {
    stroke: resolved?.stroke ?? base.stroke,
    secondaryStroke: resolved?.secondaryStroke ?? base.secondaryStroke,
    glow: resolved?.glow ?? base.glow,
  }
}

export function readComputedToneColors(
  tone: BackgroundTone = "neutral"
): BackgroundToneColors {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return {
      stroke: "#1f2937",
      secondaryStroke: "#6b7280",
      glow: "#3b82f6",
    }
  }

  const styles = window.getComputedStyle(document.documentElement)
  const readVar = (cssVar: string, fallback: string) => {
    const val = styles.getPropertyValue(cssVar).trim()
    return val || fallback
  }

  const fg = readVar("--foreground", "#1f2937")
  const mutedFg = readVar("--muted-foreground", "#6b7280")
  const primary = readVar("--primary", "#2563eb")
  const accentFg = readVar("--accent-foreground", "#1f2937")
  const ring = readVar("--ring", "#3b82f6")
  const border = readVar("--border", "#d1d5db")

  switch (tone) {
    case "primary":
      return { stroke: primary, secondaryStroke: fg, glow: primary }
    case "accent":
      return { stroke: accentFg, secondaryStroke: primary, glow: ring }
    case "muted":
      return { stroke: mutedFg, secondaryStroke: border, glow: border }
    case "neutral":
    default:
      return { stroke: fg, secondaryStroke: mutedFg, glow: mutedFg }
  }
}

export function getMaskStyle(mask: BackgroundMask = "none"): {
  maskImage?: string
  WebkitMaskImage?: string
} {
  switch (mask) {
    case "radial": {
      const value =
        "radial-gradient(ellipse 80% 75% at 50% 50%, black 35%, transparent 100%)"
      return { maskImage: value, WebkitMaskImage: value }
    }
    case "top": {
      const value =
        "linear-gradient(to bottom, black 0%, black 42%, transparent 100%)"
      return { maskImage: value, WebkitMaskImage: value }
    }
    case "bottom": {
      const value =
        "linear-gradient(to top, black 0%, black 45%, transparent 100%)"
      return { maskImage: value, WebkitMaskImage: value }
    }
    case "edges": {
      const value =
        "radial-gradient(ellipse 92% 90% at 50% 50%, black 58%, transparent 100%)"
      return { maskImage: value, WebkitMaskImage: value }
    }
    case "none":
    default:
      return {}
  }
}

export type SvgNodeSpec =
  | {
      tag: "path"
      d: string
      stroke?: "primary" | "secondary" | "none"
      fill?: "primary" | "secondary" | "glow" | "none" | string
      strokeWidth?: number
      strokeOpacity?: number
      fillOpacity?: number
      strokeDasharray?: string
    }
  | {
      tag: "circle"
      cx: number
      cy: number
      r: number
      stroke?: "primary" | "secondary" | "none"
      fill?: "primary" | "secondary" | "glow" | "none" | string
      strokeWidth?: number
      strokeOpacity?: number
      fillOpacity?: number
      strokeDasharray?: string
    }
  | {
      tag: "line"
      x1: number
      y1: number
      x2: number
      y2: number
      stroke?: "primary" | "secondary" | "none"
      strokeWidth?: number
      strokeOpacity?: number
    }
  | {
      tag: "ellipse"
      cx: number
      cy: number
      rx: number
      ry: number
      stroke?: "primary" | "secondary" | "none"
      fill?: "primary" | "secondary" | "glow" | "none" | string
      strokeWidth?: number
      strokeOpacity?: number
      fillOpacity?: number
    }
  | {
      tag: "rect"
      x?: number
      y?: number
      width: number | string
      height: number | string
      fill?: string
      fillOpacity?: number
      filterId?: string
    }

export interface PatternTileSpec {
  kind: "pattern"
  width: number
  height: number
  nodes: SvgNodeSpec[]
}

export interface SceneSvgSpec {
  kind: "scene"
  viewBox: string
  preserveAspectRatio: string
  gradients?: Array<
    | {
        type: "radial"
        idSuffix: string
        cx: string
        cy: string
        r: string
        stops: Array<{ offset: string; colorRole: "stroke" | "secondaryStroke" | "glow"; opacity: number }>
      }
    | {
        type: "linear"
        idSuffix: string
        x1: string
        y1: string
        x2: string
        y2: string
        stops: Array<{ offset: string; colorRole: "stroke" | "secondaryStroke" | "glow"; opacity: number }>
      }
  >
  filter?: {
    idSuffix: string
    baseFrequency: number
    numOctaves: number
  }
  nodes: SvgNodeSpec[]
}

export type BackgroundSvgSpec = PatternTileSpec | SceneSvgSpec

export const WORLD_MAP_ROWS = [
  "................................................................",
  ".....................####.......................................",
  "......####..#####..#####........####....#################.......",
  "....##############..####.......#####..#####################.....",
  ".....#############..###......#.############################.....",
  ".......###########...........##############################.....",
  "........##########..........###############################.....",
  "........###########.........########################..##........",
  ".........#########..........#.####.##################..#........",
  "..........########...........########.###############...........",
  "..........######............##########.##############...........",
  "...........####.............###########.############............",
  "............###.............##########..#####.#####.............",
  ".............##.............#########....###...###.#............",
  "..............##..##........########............##..............",
  "................######.......######.............#..##...........",
  "................#######......#####...............##.###.........",
  ".................#######.....#####..................#...........",
  ".................#######.....#####.#............#####...........",
  "..................######.....#####.#...........#######..........",
  "..................#####......####..............#######..........",
  "..................####.......####...............######..........",
  "..................###.........##...................#...#........",
  "..................##....................................#.......",
  "..................##............................................",
  "..................#.............................................",
] as const

function buildWorldMapNodes(): SvgNodeSpec[] {
  const nodes: SvgNodeSpec[] = []
  const stepX = 14.5
  const stepY = 14.5
  const offsetX = 24
  const offsetY = 34

  WORLD_MAP_ROWS.forEach((row, r) => {
    for (let c = 0; c < row.length; c++) {
      if (row[c] !== "#") continue
      nodes.push({
        tag: "circle",
        cx: Number((offsetX + c * stepX).toFixed(1)),
        cy: Number((offsetY + r * stepY).toFixed(1)),
        r: 3.1,
        fill: "primary",
        fillOpacity: (r + c) % 3 === 0 ? 0.92 : 0.68,
        stroke: "none",
      })
    }
  })

  // Global infrastructure hub anchors (US East, Europe, East Asia, LatAm, Australia)
  const hubs = [
    { col: 15, row: 7 },
    { col: 31, row: 5 },
    { col: 51, row: 9 },
    { col: 21, row: 17 },
    { col: 56, row: 21 },
  ].map(({ col, row }) => ({
    x: Number((offsetX + col * stepX).toFixed(1)),
    y: Number((offsetY + row * stepY).toFixed(1)),
  }))

  // Curved great-circle telemetry links between hubs
  const arcs: Array<[number, number, number]> = [
    [0, 1, -55],
    [1, 2, -62],
    [0, 3, -38],
    [2, 4, -36],
  ]
  for (const [fromIdx, toIdx, lift] of arcs) {
    const a = hubs[fromIdx]
    const b = hubs[toIdx]
    const mx = Number(((a.x + b.x) / 2).toFixed(1))
    const my = Number(((a.y + b.y) / 2 + lift).toFixed(1))
    nodes.push({
      tag: "path",
      d: `M ${a.x} ${a.y} Q ${mx} ${my} ${b.x} ${b.y}`,
      fill: "none",
      stroke: "primary",
      strokeWidth: 1.5,
      strokeOpacity: 0.72,
      strokeDasharray: "4 5",
    })
  }

  for (const hub of hubs) {
    nodes.push({
      tag: "circle",
      cx: hub.x,
      cy: hub.y,
      r: 12,
      fill: "glow",
      fillOpacity: 0.22,
      stroke: "primary",
      strokeWidth: 1.25,
      strokeOpacity: 0.85,
    })
    nodes.push({
      tag: "circle",
      cx: hub.x,
      cy: hub.y,
      r: 4.5,
      fill: "primary",
      fillOpacity: 1,
      stroke: "none",
    })
  }

  return nodes
}

function buildCircuitBoardNodes(): SvgNodeSpec[] {
  const traces: Array<{ d: string; primary?: boolean }> = [
    { d: "M 0 90 H 150 L 195 135 H 330", primary: true },
    { d: "M 0 120 H 130 L 175 165 H 330" },
    { d: "M 0 250 H 190 L 235 205 H 330", primary: true },
    { d: "M 0 360 H 140 L 195 305 H 330" },
    { d: "M 470 135 H 605 L 650 90 H 800", primary: true },
    { d: "M 470 190 H 635 L 685 240 H 800" },
    { d: "M 470 280 H 590 L 645 335 H 800", primary: true },
    { d: "M 470 340 H 620 L 675 395 H 800" },
    { d: "M 360 0 V 95 L 385 120 V 180", primary: true },
    { d: "M 415 0 V 85 L 440 110 V 180" },
    { d: "M 365 320 V 405 L 330 440 V 500" },
    { d: "M 430 320 V 395 L 465 430 V 500", primary: true },
    { d: "M 95 0 V 55 L 130 90", primary: false },
    { d: "M 705 500 V 440 L 665 400", primary: false },
  ]

  const nodes: SvgNodeSpec[] = traces.map((trace) => ({
    tag: "path",
    d: trace.d,
    fill: "none",
    stroke: trace.primary ? "primary" : "secondary",
    strokeWidth: trace.primary ? 1.75 : 1.25,
    strokeOpacity: trace.primary ? 0.9 : 0.6,
  }))

  // Central IC chip silhouette + pins
  nodes.push({
    tag: "path",
    d: "M 344 180 H 456 L 470 194 V 306 L 456 320 H 344 L 330 306 V 194 Z",
    fill: "glow",
    fillOpacity: 0.14,
    stroke: "primary",
    strokeWidth: 1.8,
    strokeOpacity: 0.95,
  })
  nodes.push({
    tag: "path",
    d: "M 362 204 H 438 V 296 H 362 Z",
    fill: "none",
    stroke: "secondary",
    strokeWidth: 1.1,
    strokeOpacity: 0.65,
  })

  // Solder vias and pad endpoints
  const vias: Array<[number, number, boolean]> = [
    [150, 90, false],
    [195, 135, true],
    [130, 120, false],
    [190, 250, true],
    [140, 360, false],
    [605, 135, true],
    [635, 190, false],
    [590, 280, true],
    [620, 340, false],
    [360, 95, true],
    [415, 85, false],
    [365, 405, false],
    [430, 395, true],
    [95, 55, false],
    [705, 440, false],
  ]

  for (const [cx, cy, major] of vias) {
    nodes.push({
      tag: "circle",
      cx,
      cy,
      r: major ? 5.5 : 4,
      fill: "none",
      stroke: "primary",
      strokeWidth: 1.5,
      strokeOpacity: major ? 0.95 : 0.7,
    })
    if (major) {
      nodes.push({
        tag: "circle",
        cx,
        cy,
        r: 2,
        fill: "primary",
        fillOpacity: 1,
        stroke: "none",
      })
    }
  }

  return nodes
}

function buildConstellationNodes(): SvgNodeSpec[] {
  const pts: Array<{ x: number; y: number; hub?: boolean }> = [
    { x: 70, y: 95 },
    { x: 165, y: 65 },
    { x: 245, y: 155, hub: true },
    { x: 115, y: 225 },
    { x: 55, y: 365 },
    { x: 195, y: 340 },
    { x: 295, y: 280 },
    { x: 350, y: 90 },
    { x: 430, y: 195, hub: true },
    { x: 385, y: 395 },
    { x: 515, y: 85 },
    { x: 585, y: 165 },
    { x: 545, y: 315, hub: true },
    { x: 495, y: 440 },
    { x: 675, y: 75 },
    { x: 735, y: 215 },
    { x: 690, y: 375, hub: true },
    { x: 760, y: 445 },
  ]

  const edges: Array<[number, number]> = [
    [0, 1],
    [0, 3],
    [1, 2],
    [1, 7],
    [2, 3],
    [2, 6],
    [2, 7],
    [2, 8],
    [3, 4],
    [3, 5],
    [4, 5],
    [5, 6],
    [5, 9],
    [6, 8],
    [6, 9],
    [7, 8],
    [7, 10],
    [8, 10],
    [8, 11],
    [8, 12],
    [9, 12],
    [9, 13],
    [10, 11],
    [10, 14],
    [11, 12],
    [11, 14],
    [11, 15],
    [12, 13],
    [12, 15],
    [12, 16],
    [13, 16],
    [14, 15],
    [15, 16],
    [15, 17],
    [16, 17],
  ]

  const nodes: SvgNodeSpec[] = edges.map(([a, b], idx) => ({
    tag: "line",
    x1: pts[a].x,
    y1: pts[a].y,
    x2: pts[b].x,
    y2: pts[b].y,
    stroke: idx % 3 === 0 ? "primary" : "secondary",
    strokeWidth: idx % 3 === 0 ? 1.15 : 0.9,
    strokeOpacity: idx % 3 === 0 ? 0.65 : 0.42,
  }))

  for (const pt of pts) {
    if (pt.hub) {
      nodes.push({
        tag: "circle",
        cx: pt.x,
        cy: pt.y,
        r: 11,
        fill: "glow",
        fillOpacity: 0.2,
        stroke: "primary",
        strokeWidth: 1.25,
        strokeOpacity: 0.8,
      })
      nodes.push({
        tag: "circle",
        cx: pt.x,
        cy: pt.y,
        r: 4,
        fill: "primary",
        fillOpacity: 0.95,
        stroke: "none",
      })
    } else {
      nodes.push({
        tag: "circle",
        cx: pt.x,
        cy: pt.y,
        r: 2.6,
        fill: "secondary",
        fillOpacity: 0.85,
        stroke: "none",
      })
    }
  }

  return nodes
}

function buildRadarHudNodes(): SvgNodeSpec[] {
  const cx = 400
  const cy = 300
  const nodes: SvgNodeSpec[] = [
    {
      tag: "path",
      d: `M ${cx} ${cy} L 595 105 A 275 275 0 0 1 675 300 Z`,
      fill: "url(#radar-sweep)",
      stroke: "none",
    },
  ]

  const radii = [60, 120, 180, 240, 295]
  radii.forEach((r, idx) => {
    nodes.push({
      tag: "circle",
      cx,
      cy,
      r,
      fill: "none",
      stroke: idx % 2 === 0 ? "primary" : "secondary",
      strokeWidth: idx === 4 ? 1.4 : 1,
      strokeOpacity: idx === 4 ? 0.85 : 0.55,
      strokeDasharray: idx === 1 || idx === 3 ? "4 6" : undefined,
    })
  })

  // Crosshairs & 30-degree radial spokes
  for (let deg = 0; deg < 360; deg += 30) {
    const rad = (deg * Math.PI) / 180
    const isCardinal = deg % 90 === 0
    const innerR = isCardinal ? 24 : 270
    const outerR = 302
    nodes.push({
      tag: "line",
      x1: Number((cx + Math.cos(rad) * innerR).toFixed(1)),
      y1: Number((cy + Math.sin(rad) * innerR).toFixed(1)),
      x2: Number((cx + Math.cos(rad) * outerR).toFixed(1)),
      y2: Number((cy + Math.sin(rad) * outerR).toFixed(1)),
      stroke: isCardinal ? "primary" : "secondary",
      strokeWidth: isCardinal ? 1.1 : 0.9,
      strokeOpacity: isCardinal ? 0.65 : 0.55,
    })
  }

  // Target blips
  const targets: Array<[number, number]> = [
    [525, 190],
    [255, 220],
    [475, 445],
  ]
  for (const [tx, ty] of targets) {
    nodes.push({
      tag: "circle",
      cx: tx,
      cy: ty,
      r: 10,
      fill: "glow",
      fillOpacity: 0.25,
      stroke: "primary",
      strokeWidth: 1.25,
      strokeOpacity: 0.9,
    })
    nodes.push({
      tag: "circle",
      cx: tx,
      cy: ty,
      r: 3.5,
      fill: "primary",
      fillOpacity: 1,
      stroke: "none",
    })
  }

  return nodes
}

function buildPerspectiveGridNodes(): SvgNodeSpec[] {
  const nodes: SvgNodeSpec[] = [
    {
      tag: "ellipse",
      cx: 600,
      cy: 250,
      rx: 560,
      ry: 150,
      fill: "url(#horizon-glow)",
      stroke: "none",
    },
    {
      tag: "line",
      x1: 0,
      y1: 250,
      x2: 1200,
      y2: 250,
      stroke: "primary",
      strokeWidth: 1.6,
      strokeOpacity: 0.9,
    },
  ]

  // Horizontal receding grid lines (quadratic spacing)
  const yRows = [262, 278, 300, 329, 367, 416, 478, 554, 646]
  yRows.forEach((y, idx) => {
    nodes.push({
      tag: "line",
      x1: 0,
      y1: y,
      x2: 1200,
      y2: y,
      stroke: idx % 2 === 0 ? "primary" : "secondary",
      strokeWidth: 1 + idx * 0.08,
      strokeOpacity: Number((0.45 + idx * 0.06).toFixed(2)),
    })
  })

  // Radiating vanishing-point lines clipped cleanly at horizon y=250
  const vx = 600
  const vy = 165
  const bottomCount = 16
  for (let i = -bottomCount; i <= bottomCount; i++) {
    const bx = vx + i * 115
    const t = (250 - vy) / (700 - vy)
    const hx = Number((vx + (bx - vx) * t).toFixed(1))
    nodes.push({
      tag: "line",
      x1: hx,
      y1: 250,
      x2: bx,
      y2: 700,
      stroke: i === 0 ? "primary" : "secondary",
      strokeWidth: i === 0 ? 1.5 : 1.05,
      strokeOpacity: i === 0 ? 0.85 : 0.65,
    })
  }

  return nodes
}

function buildWireframeTerrainNodes(): SvgNodeSpec[] {
  const nodes: SvgNodeSpec[] = []
  const rows = 13
  const cols = 28

  for (let r = 0; r < rows; r++) {
    const progress = r / (rows - 1)
    const baseY = 120 + progress * 420
    const amp = 32 + progress * 48
    let d = ""

    for (let c = 0; c <= cols; c++) {
      const u = c / cols
      const x = Number((u * 1000).toFixed(1))
      // Twin-peak Gaussian ridge profile modulated by subtle harmonic wave
      const peakA = Math.exp(-Math.pow((u - 0.32) / 0.14, 2))
      const peakB = Math.exp(-Math.pow((u - 0.68) / 0.16, 2)) * 0.85
      const ridge =
        (peakA + peakB) * amp * Math.sin(progress * Math.PI * 0.9 + 0.2) +
        Math.sin(u * Math.PI * 5 + r * 0.65) * 8
      const y = Number((baseY - ridge).toFixed(1))
      d += c === 0 ? `M ${x} ${y}` : ` L ${x} ${y}`
    }

    nodes.push({
      tag: "path",
      d,
      fill: "none",
      stroke: r % 2 === 0 ? "primary" : "secondary",
      strokeWidth: Number((0.95 + progress * 0.7).toFixed(2)),
      strokeOpacity: Number((0.35 + progress * 0.58).toFixed(2)),
    })
  }

  return nodes
}

function buildHalftoneNodes(): SvgNodeSpec[] {
  const nodes: SvgNodeSpec[] = []
  const rows = 14
  const stepY = 22
  for (let row = 0; row < rows; row++) {
    const progress = row / (rows - 1)
    const radius = Number((3.4 - progress * 2.75).toFixed(2))
    const opacity = Number((0.92 - progress * 0.62).toFixed(2))
    const y = 12 + row * stepY
    const xOffset = row % 2 === 1 ? 12 : 0
    nodes.push({
      tag: "circle",
      cx: 6 + xOffset,
      cy: y,
      r: radius,
      fill: "primary",
      fillOpacity: opacity,
      stroke: "none",
    })
    if (xOffset === 12) {
      nodes.push({
        tag: "circle",
        cx: -6,
        cy: y,
        r: radius,
        fill: "primary",
        fillOpacity: opacity,
        stroke: "none",
      })
      nodes.push({
        tag: "circle",
        cx: 30,
        cy: y,
        r: radius,
        fill: "primary",
        fillOpacity: opacity,
        stroke: "none",
      })
    }
  }
  return nodes
}

export function getBackgroundSvgSpec(
  variant: BackgroundPatternVariant
): BackgroundSvgSpec {
  switch (variant) {
    case "grid":
      return {
        kind: "pattern",
        width: 32,
        height: 32,
        nodes: [
          {
            tag: "path",
            d: "M 32 0 L 0 0 0 32",
            fill: "none",
            stroke: "primary",
            strokeWidth: 1,
            strokeOpacity: 0.9,
          },
        ],
      }

    case "dots":
      return {
        kind: "pattern",
        width: 20,
        height: 20,
        nodes: [
          {
            tag: "circle",
            cx: 10,
            cy: 10,
            r: 1.25,
            fill: "primary",
            fillOpacity: 0.9,
            stroke: "none",
          },
        ],
      }

    case "blueprint":
      return {
        kind: "pattern",
        width: 64,
        height: 64,
        nodes: [
          {
            tag: "path",
            d: "M 16 0 V 64 M 32 0 V 64 M 48 0 V 64 M 0 16 H 64 M 0 32 H 64 M 0 48 H 64",
            fill: "none",
            stroke: "secondary",
            strokeWidth: 0.75,
            strokeOpacity: 0.4,
          },
          {
            tag: "path",
            d: "M 64 0 L 0 0 0 64",
            fill: "none",
            stroke: "primary",
            strokeWidth: 1.1,
            strokeOpacity: 0.95,
          },
          {
            tag: "path",
            d: "M 0 4 V -4 M -4 0 H 4 M 64 4 V -4 M 60 0 H 68 M 0 68 V 60 M -4 64 H 4",
            fill: "none",
            stroke: "primary",
            strokeWidth: 1.4,
            strokeOpacity: 1,
          },
        ],
      }

    case "isometric":
      return {
        kind: "pattern",
        width: 48,
        height: 27.713,
        nodes: [
          {
            tag: "line",
            x1: 0,
            y1: 0,
            x2: 48,
            y2: 27.713,
            stroke: "primary",
            strokeWidth: 0.9,
            strokeOpacity: 0.85,
          },
          {
            tag: "line",
            x1: 0,
            y1: 27.713,
            x2: 48,
            y2: 0,
            stroke: "primary",
            strokeWidth: 0.9,
            strokeOpacity: 0.85,
          },
          {
            tag: "line",
            x1: 24,
            y1: 0,
            x2: 24,
            y2: 27.713,
            stroke: "secondary",
            strokeWidth: 0.8,
            strokeOpacity: 0.55,
          },
          {
            tag: "line",
            x1: 0,
            y1: 0,
            x2: 0,
            y2: 27.713,
            stroke: "secondary",
            strokeWidth: 0.8,
            strokeOpacity: 0.55,
          },
        ],
      }

    case "hex":
      return {
        kind: "pattern",
        width: 54,
        height: 31.177,
        nodes: [
          {
            tag: "path",
            d: "M 18 0 H 36 M 0 15.588 H 9 M 45 15.588 H 54 M 9 15.588 L 18 0 M 9 15.588 L 18 31.177 M 36 0 L 45 15.588 M 36 31.177 L 45 15.588",
            fill: "none",
            stroke: "primary",
            strokeWidth: 1,
            strokeOpacity: 0.9,
          },
        ],
      }

    case "diagonal-hatch":
      return {
        kind: "pattern",
        width: 16,
        height: 16,
        nodes: [
          {
            tag: "path",
            d: "M -4 4 L 4 -4 M 0 16 L 16 0 M 12 20 L 20 12",
            fill: "none",
            stroke: "primary",
            strokeWidth: 1,
            strokeOpacity: 0.85,
          },
        ],
      }

    case "topographic":
      return {
        kind: "scene",
        viewBox: "0 0 800 600",
        preserveAspectRatio: "xMidYMid slice",
        nodes: [
          {
            tag: "path",
            d: "M -60 140 C 70 70, 180 210, 320 150 C 460 90, 560 10, 740 70 C 820 96, 860 150, 880 180",
            fill: "none",
            stroke: "primary",
            strokeWidth: 1.25,
            strokeOpacity: 0.75,
          },
          {
            tag: "path",
            d: "M -60 220 C 90 140, 200 280, 345 215 C 490 150, 585 65, 760 130 C 830 156, 865 210, 885 245",
            fill: "none",
            stroke: "primary",
            strokeWidth: 1.15,
            strokeOpacity: 0.65,
          },
          {
            tag: "path",
            d: "M -50 315 C 110 230, 230 375, 385 295 C 530 220, 615 145, 795 215 C 850 238, 875 280, 895 310",
            fill: "none",
            stroke: "secondary",
            strokeWidth: 1.1,
            strokeOpacity: 0.55,
          },
          {
            tag: "path",
            d: "M -40 420 C 140 340, 250 470, 415 395 C 570 325, 650 260, 845 335",
            fill: "none",
            stroke: "primary",
            strokeWidth: 1.2,
            strokeOpacity: 0.7,
          },
          {
            tag: "path",
            d: "M -30 520 C 165 445, 290 565, 455 495 C 615 425, 695 385, 860 455",
            fill: "none",
            stroke: "secondary",
            strokeWidth: 1.1,
            strokeOpacity: 0.5,
          },
          {
            tag: "path",
            d: "M 135 160 C 185 115, 275 130, 295 190 C 315 250, 225 300, 155 270 C 85 240, 85 205, 135 160 Z",
            fill: "none",
            stroke: "primary",
            strokeWidth: 1.35,
            strokeOpacity: 0.85,
          },
          {
            tag: "path",
            d: "M 170 180 C 202 152, 252 162, 262 198 C 272 232, 222 258, 180 240 C 140 222, 138 208, 170 180 Z",
            fill: "none",
            stroke: "primary",
            strokeWidth: 1.2,
            strokeOpacity: 0.65,
          },
          {
            tag: "path",
            d: "M 515 310 C 585 255, 700 280, 725 360 C 750 440, 645 505, 550 465 C 455 425, 445 365, 515 310 Z",
            fill: "none",
            stroke: "primary",
            strokeWidth: 1.35,
            strokeOpacity: 0.85,
          },
          {
            tag: "path",
            d: "M 555 340 C 602 302, 675 320, 688 370 C 701 420, 635 458, 575 432 C 515 406, 508 378, 555 340 Z",
            fill: "none",
            stroke: "secondary",
            strokeWidth: 1.15,
            strokeOpacity: 0.65,
          },
        ],
      }

    case "waves":
      return {
        kind: "scene",
        viewBox: "0 0 1200 600",
        preserveAspectRatio: "none",
        gradients: [
          {
            type: "linear",
            idSuffix: "wave-grad",
            x1: "0%",
            y1: "0%",
            x2: "0%",
            y2: "100%",
            stops: [
              { offset: "0%", colorRole: "stroke", opacity: 0.35 },
              { offset: "100%", colorRole: "glow", opacity: 0.02 },
            ],
          },
        ],
        nodes: [
          {
            tag: "path",
            d: "M 0 310 C 240 230, 420 390, 660 300 C 890 215, 1040 350, 1200 280 L 1200 600 L 0 600 Z",
            fill: "url(#wave-grad)",
            fillOpacity: 0.55,
            stroke: "primary",
            strokeWidth: 1.25,
            strokeOpacity: 0.6,
          },
          {
            tag: "path",
            d: "M 0 385 C 210 315, 430 455, 690 365 C 920 285, 1055 415, 1200 355 L 1200 600 L 0 600 Z",
            fill: "url(#wave-grad)",
            fillOpacity: 0.7,
            stroke: "primary",
            strokeWidth: 1.35,
            strokeOpacity: 0.75,
          },
          {
            tag: "path",
            d: "M 0 460 C 260 400, 480 520, 740 445 C 960 385, 1070 480, 1200 435 L 1200 600 L 0 600 Z",
            fill: "url(#wave-grad)",
            fillOpacity: 0.85,
            stroke: "secondary",
            strokeWidth: 1.2,
            strokeOpacity: 0.7,
          },
        ],
      }

    case "aurora-mesh":
      return {
        kind: "scene",
        viewBox: "0 0 800 600",
        preserveAspectRatio: "xMidYMid slice",
        gradients: [
          {
            type: "radial",
            idSuffix: "orb-1",
            cx: "50%",
            cy: "50%",
            r: "50%",
            stops: [
              { offset: "0%", colorRole: "stroke", opacity: 0.85 },
              { offset: "55%", colorRole: "stroke", opacity: 0.32 },
              { offset: "100%", colorRole: "stroke", opacity: 0 },
            ],
          },
          {
            type: "radial",
            idSuffix: "orb-2",
            cx: "50%",
            cy: "50%",
            r: "50%",
            stops: [
              { offset: "0%", colorRole: "glow", opacity: 0.78 },
              { offset: "58%", colorRole: "glow", opacity: 0.25 },
              { offset: "100%", colorRole: "glow", opacity: 0 },
            ],
          },
          {
            type: "radial",
            idSuffix: "orb-3",
            cx: "50%",
            cy: "50%",
            r: "50%",
            stops: [
              { offset: "0%", colorRole: "secondaryStroke", opacity: 0.6 },
              { offset: "62%", colorRole: "secondaryStroke", opacity: 0.16 },
              { offset: "100%", colorRole: "secondaryStroke", opacity: 0 },
            ],
          },
        ],
        nodes: [
          {
            tag: "ellipse",
            cx: 210,
            cy: 160,
            rx: 320,
            ry: 240,
            fill: "url(#orb-1)",
            stroke: "none",
          },
          {
            tag: "ellipse",
            cx: 610,
            cy: 210,
            rx: 310,
            ry: 250,
            fill: "url(#orb-2)",
            stroke: "none",
          },
          {
            tag: "ellipse",
            cx: 410,
            cy: 470,
            rx: 360,
            ry: 220,
            fill: "url(#orb-3)",
            stroke: "none",
          },
        ],
      }

    case "ripples":
      return {
        kind: "scene",
        viewBox: "0 0 800 600",
        preserveAspectRatio: "xMidYMid slice",
        gradients: [
          {
            type: "radial",
            idSuffix: "ripple-glow",
            cx: "50%",
            cy: "50%",
            r: "50%",
            stops: [
              { offset: "0%", colorRole: "glow", opacity: 0.3 },
              { offset: "100%", colorRole: "glow", opacity: 0 },
            ],
          },
        ],
        nodes: [
          {
            tag: "circle",
            cx: 400,
            cy: 300,
            r: 220,
            fill: "url(#ripple-glow)",
            stroke: "none",
          },
          {
            tag: "circle",
            cx: 400,
            cy: 300,
            r: 68,
            fill: "none",
            stroke: "primary",
            strokeWidth: 1.2,
            strokeOpacity: 0.9,
          },
          {
            tag: "circle",
            cx: 400,
            cy: 300,
            r: 122,
            fill: "none",
            stroke: "secondary",
            strokeWidth: 1,
            strokeOpacity: 0.75,
            strokeDasharray: "4 6",
          },
          {
            tag: "circle",
            cx: 400,
            cy: 300,
            r: 180,
            fill: "none",
            stroke: "primary",
            strokeWidth: 1.1,
            strokeOpacity: 0.72,
          },
          {
            tag: "circle",
            cx: 400,
            cy: 300,
            r: 244,
            fill: "none",
            stroke: "secondary",
            strokeWidth: 1,
            strokeOpacity: 0.58,
            strokeDasharray: "6 8",
          },
          {
            tag: "circle",
            cx: 400,
            cy: 300,
            r: 312,
            fill: "none",
            stroke: "primary",
            strokeWidth: 1,
            strokeOpacity: 0.48,
          },
          {
            tag: "circle",
            cx: 400,
            cy: 300,
            r: 388,
            fill: "none",
            stroke: "secondary",
            strokeWidth: 1,
            strokeOpacity: 0.34,
          },
        ],
      }

    case "radial-beams":
      return {
        kind: "scene",
        viewBox: "0 0 1200 700",
        preserveAspectRatio: "xMidYMid slice",
        gradients: [
          {
            type: "linear",
            idSuffix: "beam-fade",
            x1: "50%",
            y1: "0%",
            x2: "50%",
            y2: "100%",
            stops: [
              { offset: "0%", colorRole: "stroke", opacity: 0.7 },
              { offset: "55%", colorRole: "stroke", opacity: 0.2 },
              { offset: "100%", colorRole: "stroke", opacity: 0 },
            ],
          },
          {
            type: "radial",
            idSuffix: "corona",
            cx: "50%",
            cy: "0%",
            r: "55%",
            stops: [
              { offset: "0%", colorRole: "glow", opacity: 0.85 },
              { offset: "60%", colorRole: "glow", opacity: 0.22 },
              { offset: "100%", colorRole: "glow", opacity: 0 },
            ],
          },
        ],
        nodes: [
          {
            tag: "ellipse",
            cx: 600,
            cy: 0,
            rx: 560,
            ry: 320,
            fill: "url(#corona)",
            stroke: "none",
          },
          {
            tag: "path",
            d: "M 600 -30 L 140 700 L 260 700 Z",
            fill: "url(#beam-fade)",
            fillOpacity: 0.45,
            stroke: "none",
          },
          {
            tag: "path",
            d: "M 600 -30 L 340 700 L 470 700 Z",
            fill: "url(#beam-fade)",
            fillOpacity: 0.65,
            stroke: "none",
          },
          {
            tag: "path",
            d: "M 600 -30 L 535 700 L 665 700 Z",
            fill: "url(#beam-fade)",
            fillOpacity: 0.85,
            stroke: "none",
          },
          {
            tag: "path",
            d: "M 600 -30 L 730 700 L 860 700 Z",
            fill: "url(#beam-fade)",
            fillOpacity: 0.65,
            stroke: "none",
          },
          {
            tag: "path",
            d: "M 600 -30 L 940 700 L 1060 700 Z",
            fill: "url(#beam-fade)",
            fillOpacity: 0.45,
            stroke: "none",
          },
        ],
      }

    case "spotlight":
      return {
        kind: "scene",
        viewBox: "0 0 1200 700",
        preserveAspectRatio: "xMidYMid slice",
        gradients: [
          {
            type: "radial",
            idSuffix: "spot-core",
            cx: "50%",
            cy: "18%",
            r: "65%",
            stops: [
              { offset: "0%", colorRole: "stroke", opacity: 0.72 },
              { offset: "45%", colorRole: "glow", opacity: 0.28 },
              { offset: "100%", colorRole: "glow", opacity: 0 },
            ],
          },
          {
            type: "linear",
            idSuffix: "spot-sweep",
            x1: "15%",
            y1: "0%",
            x2: "85%",
            y2: "100%",
            stops: [
              { offset: "0%", colorRole: "stroke", opacity: 0.34 },
              { offset: "60%", colorRole: "secondaryStroke", opacity: 0.1 },
              { offset: "100%", colorRole: "secondaryStroke", opacity: 0 },
            ],
          },
        ],
        nodes: [
          {
            tag: "rect",
            x: 0,
            y: 0,
            width: 1200,
            height: 700,
            fill: "url(#spot-sweep)",
          },
          {
            tag: "ellipse",
            cx: 600,
            cy: 120,
            rx: 560,
            ry: 360,
            fill: "url(#spot-core)",
            stroke: "none",
          },
          {
            tag: "path",
            d: "M -40 580 Q 600 410 1240 580",
            fill: "none",
            stroke: "primary",
            strokeWidth: 1.5,
            strokeOpacity: 0.55,
          },
        ],
      }

    case "halftone":
      return {
        kind: "pattern",
        width: 24,
        height: 320,
        nodes: buildHalftoneNodes(),
      }

    case "grain":
      return {
        kind: "scene",
        viewBox: "0 0 400 400",
        preserveAspectRatio: "none",
        filter: {
          idSuffix: "grain-noise",
          baseFrequency: 0.78,
          numOctaves: 3,
        },
        nodes: [
          {
            tag: "rect",
            x: 0,
            y: 0,
            width: "100%",
            height: "100%",
            fillOpacity: 1,
            filterId: "grain-noise",
          },
        ],
      }

    case "dotted-world-map":
      return {
        kind: "scene",
        viewBox: "0 0 960 440",
        preserveAspectRatio: "xMidYMid meet",
        nodes: buildWorldMapNodes(),
      }

    case "circuit-board":
      return {
        kind: "scene",
        viewBox: "0 0 800 500",
        preserveAspectRatio: "xMidYMid slice",
        nodes: buildCircuitBoardNodes(),
      }

    case "constellation":
      return {
        kind: "scene",
        viewBox: "0 0 800 500",
        preserveAspectRatio: "xMidYMid slice",
        nodes: buildConstellationNodes(),
      }

    case "radar-hud":
      return {
        kind: "scene",
        viewBox: "0 0 800 600",
        preserveAspectRatio: "xMidYMid slice",
        gradients: [
          {
            type: "linear",
            idSuffix: "radar-sweep",
            x1: "0%",
            y1: "0%",
            x2: "100%",
            y2: "100%",
            stops: [
              { offset: "0%", colorRole: "glow", opacity: 0.45 },
              { offset: "100%", colorRole: "glow", opacity: 0.04 },
            ],
          },
        ],
        nodes: buildRadarHudNodes(),
      }

    case "perspective-grid":
      return {
        kind: "scene",
        viewBox: "0 0 1200 700",
        preserveAspectRatio: "xMidYMid slice",
        gradients: [
          {
            type: "radial",
            idSuffix: "horizon-glow",
            cx: "50%",
            cy: "50%",
            r: "50%",
            stops: [
              { offset: "0%", colorRole: "glow", opacity: 0.65 },
              { offset: "55%", colorRole: "glow", opacity: 0.16 },
              { offset: "100%", colorRole: "glow", opacity: 0 },
            ],
          },
        ],
        nodes: buildPerspectiveGridNodes(),
      }

    case "wireframe-terrain":
      return {
        kind: "scene",
        viewBox: "0 0 1000 600",
        preserveAspectRatio: "xMidYMid slice",
        nodes: buildWireframeTerrainNodes(),
      }
  }
}

function resolveColorRef(
  ref: "primary" | "secondary" | "glow" | "none" | string | undefined,
  colors: BackgroundToneColors,
  idPrefix: string
): string | undefined {
  if (!ref) return undefined
  if (ref === "none") return "none"
  if (ref === "primary") return colors.stroke
  if (ref === "secondary") return colors.secondaryStroke
  if (ref === "glow") return colors.glow
  if (ref.startsWith("url(#")) {
    const suffix = ref.slice(5, -1)
    return `url(#${idPrefix}-${suffix})`
  }
  return ref
}

export interface StandaloneSvgOptions {
  tone?: BackgroundTone
  opacity?: number
  scale?: BackgroundScale
  width?: number
  height?: number
  resolvedColors?: Partial<BackgroundToneColors>
  backgroundFill?: string
}

export function buildStandaloneSvg(
  variant: BackgroundPatternVariant,
  options: StandaloneSvgOptions = {}
): string {
  const meta = BACKGROUND_META_MAP[variant]
  const tone = options.tone ?? meta.recommendedTone
  const opacity = options.opacity ?? meta.defaultOpacity
  const scale = SCALE_MULTIPLIER[options.scale ?? "md"]
  const width = options.width ?? 1200
  const height = options.height ?? 700
  const colors = resolveToneColors(
    tone,
    options.resolvedColors ?? readComputedToneColors(tone)
  )
  const spec = getBackgroundSvgSpec(variant)
  const idPrefix = `kanna-bg-${variant}`

  const renderNodeXml = (node: SvgNodeSpec): string => {
    switch (node.tag) {
      case "path": {
        const fill = resolveColorRef(node.fill, colors, idPrefix) ?? "none"
        const stroke = resolveColorRef(node.stroke, colors, idPrefix) ?? "none"
        const attrs = [
          `d="${node.d}"`,
          `fill="${fill}"`,
          `stroke="${stroke}"`,
          node.strokeWidth !== undefined ? `stroke-width="${node.strokeWidth}"` : "",
          node.strokeOpacity !== undefined
            ? `stroke-opacity="${node.strokeOpacity}"`
            : "",
          node.fillOpacity !== undefined ? `fill-opacity="${node.fillOpacity}"` : "",
          node.strokeDasharray ? `stroke-dasharray="${node.strokeDasharray}"` : "",
        ]
          .filter(Boolean)
          .join(" ")
        return `<path ${attrs} />`
      }
      case "circle": {
        const fill = resolveColorRef(node.fill, colors, idPrefix) ?? "none"
        const stroke = resolveColorRef(node.stroke, colors, idPrefix) ?? "none"
        const attrs = [
          `cx="${node.cx}"`,
          `cy="${node.cy}"`,
          `r="${node.r}"`,
          `fill="${fill}"`,
          `stroke="${stroke}"`,
          node.strokeWidth !== undefined ? `stroke-width="${node.strokeWidth}"` : "",
          node.strokeOpacity !== undefined
            ? `stroke-opacity="${node.strokeOpacity}"`
            : "",
          node.fillOpacity !== undefined ? `fill-opacity="${node.fillOpacity}"` : "",
          node.strokeDasharray ? `stroke-dasharray="${node.strokeDasharray}"` : "",
        ]
          .filter(Boolean)
          .join(" ")
        return `<circle ${attrs} />`
      }
      case "line": {
        const stroke = resolveColorRef(node.stroke, colors, idPrefix) ?? "none"
        const attrs = [
          `x1="${node.x1}"`,
          `y1="${node.y1}"`,
          `x2="${node.x2}"`,
          `y2="${node.y2}"`,
          `stroke="${stroke}"`,
          node.strokeWidth !== undefined ? `stroke-width="${node.strokeWidth}"` : "",
          node.strokeOpacity !== undefined
            ? `stroke-opacity="${node.strokeOpacity}"`
            : "",
        ]
          .filter(Boolean)
          .join(" ")
        return `<line ${attrs} />`
      }
      case "ellipse": {
        const fill = resolveColorRef(node.fill, colors, idPrefix) ?? "none"
        const stroke = resolveColorRef(node.stroke, colors, idPrefix) ?? "none"
        const attrs = [
          `cx="${node.cx}"`,
          `cy="${node.cy}"`,
          `rx="${node.rx}"`,
          `ry="${node.ry}"`,
          `fill="${fill}"`,
          `stroke="${stroke}"`,
          node.strokeWidth !== undefined ? `stroke-width="${node.strokeWidth}"` : "",
          node.strokeOpacity !== undefined
            ? `stroke-opacity="${node.strokeOpacity}"`
            : "",
          node.fillOpacity !== undefined ? `fill-opacity="${node.fillOpacity}"` : "",
        ]
          .filter(Boolean)
          .join(" ")
        return `<ellipse ${attrs} />`
      }
      case "rect": {
        const fill = resolveColorRef(node.fill, colors, idPrefix)
        const attrs = [
          node.x !== undefined ? `x="${node.x}"` : "",
          node.y !== undefined ? `y="${node.y}"` : "",
          `width="${node.width}"`,
          `height="${node.height}"`,
          fill ? `fill="${fill}"` : "",
          node.fillOpacity !== undefined ? `fill-opacity="${node.fillOpacity}"` : "",
          node.filterId ? `filter="url(#${idPrefix}-${node.filterId})"` : "",
        ]
          .filter(Boolean)
          .join(" ")
        return `<rect ${attrs} />`
      }
    }
  }

  const backdropRect = options.backgroundFill
    ? `<rect width="100%" height="100%" fill="${options.backgroundFill}" />`
    : ""

  if (spec.kind === "pattern") {
    const patternW = Number((spec.width * scale).toFixed(3))
    const patternH = Number((spec.height * scale).toFixed(3))
    const patternId = `${idPrefix}-pattern`
    const inner = spec.nodes.map(renderNodeXml).join("")
    const transformAttr =
      scale !== 1 ? ` patternTransform="scale(${scale})"` : ""

    return [
      `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`,
      backdropRect,
      `<defs><pattern id="${patternId}" width="${spec.width}" height="${spec.height}" patternUnits="userSpaceOnUse"${transformAttr}>${inner}</pattern></defs>`,
      `<rect width="${width}" height="${height}" fill="url(#${patternId})" opacity="${opacity}" data-tile-size="${patternW}x${patternH}" />`,
      `</svg>`,
    ]
      .filter(Boolean)
      .join("")
  }

  const gradientDefs = (spec.gradients ?? [])
    .map((grad) => {
      const gradId = `${idPrefix}-${grad.idSuffix}`
      const stops = grad.stops
        .map((stop) => {
          const stopColor = colors[stop.colorRole]
          return `<stop offset="${stop.offset}" stop-color="${stopColor}" stop-opacity="${stop.opacity}" />`
        })
        .join("")
      if (grad.type === "radial") {
        return `<radialGradient id="${gradId}" cx="${grad.cx}" cy="${grad.cy}" r="${grad.r}">${stops}</radialGradient>`
      }
      return `<linearGradient id="${gradId}" x1="${grad.x1}" y1="${grad.y1}" x2="${grad.x2}" y2="${grad.y2}">${stops}</linearGradient>`
    })
    .join("")

  const filterDef = spec.filter
    ? `<filter id="${idPrefix}-${spec.filter.idSuffix}" x="0%" y="0%" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="${spec.filter.baseFrequency}" numOctaves="${spec.filter.numOctaves}" stitchTiles="stitch" /><feColorMatrix type="saturate" values="0" /></filter>`
    : ""

  const defs =
    gradientDefs || filterDef ? `<defs>${gradientDefs}${filterDef}</defs>` : ""
  const inner = spec.nodes.map(renderNodeXml).join("")

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${spec.viewBox}" preserveAspectRatio="${spec.preserveAspectRatio}">`,
    backdropRect,
    defs,
    `<g opacity="${opacity}">${inner}</g>`,
    `</svg>`,
  ]
    .filter(Boolean)
    .join("")
}

export function toSvgDataUri(svgMarkup: string): string {
  const encoded = encodeURIComponent(svgMarkup)
    .replace(/'/g, "%27")
    .replace(/"/g, "%22")
  return `url("data:image/svg+xml,${encoded}")`
}

export function buildJsxSnippet(options: {
  variant: BackgroundPatternVariant
  tone?: BackgroundTone
  mask?: BackgroundMask
  scale?: BackgroundScale
  opacity?: number
}): string {
  const props: string[] = [`variant="${options.variant}"`]
  if (options.tone && options.tone !== "neutral") {
    props.push(`tone="${options.tone}"`)
  }
  if (options.mask && options.mask !== "radial") {
    props.push(`mask="${options.mask}"`)
  }
  if (options.scale && options.scale !== "md") {
    props.push(`scale="${options.scale}"`)
  }
  if (options.opacity !== undefined) {
    props.push(`opacity={${options.opacity}}`)
  }

  return `<BackgroundSurface ${props.join(" ")}>\n  {/* Your content */}\n</BackgroundSurface>`
}
