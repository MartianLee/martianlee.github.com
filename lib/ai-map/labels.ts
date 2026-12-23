import { Y0, Y1, radius } from './layout.ts'
import type { Point } from './types.ts'

export type Box = [x0: number, y0: number, x1: number, y1: number]
export interface LabelItem {
  id: string
  /** centre of the dot, in screen px */
  x: number
  y: number
  r: number
  weight: 1 | 2 | 3
  width: number
  rank: number
  /** may sit farther away, on a leader line */
  must: boolean
}
export interface LabelPlace {
  anchor: 'start' | 'end' | 'middle'
  /** the text anchor, relative to the dot */
  dx: number
  dy: number
  box: Box
  /** end of the leader line, relative to the dot */
  lead?: Point
}

/** who gets a place first */
export function labelRank(n: {
  weight: number
  posts: number
  children: number
  lit?: boolean
  selected?: boolean
}): number {
  return (n.lit ? 100 : 0) + (n.selected ? 100 : 0) + n.weight * 10 + (n.posts ? 3 : 0) + n.children
}

/** room taken by the lane names around the rim and by the year marks */
export function orbitObstacles(
  lanes: { a0: number; a1: number; name: string }[],
  charWidth: number,
  centre: Point,
  k: number
): Box[] {
  const [tx, ty] = centre
  const boxes: Box[] = []
  const R = radius(Y1) * k + 16
  for (const l of lanes) {
    const mid = (l.a0 + l.a1) / 2
    const half = (l.name.length * charWidth) / 2 / R
    for (let a = mid - half; a <= mid + half; a += 12 / R) {
      const x = tx + R * Math.cos(a)
      const y = ty + R * Math.sin(a)
      boxes.push([x - 10, y - 10, x + 10, y + 10])
    }
  }
  for (let y = Y0; y < Y1; y++) {
    const yy = ty - radius(y + 0.5) * k
    boxes.push([tx - 19, yy - 8, tx + 19, yy + 8])
  }
  return boxes
}

const TAU = Math.PI * 2

/** greedy: important first, keep only labels with clear space. A missing id is hidden. */
export function placeLabels(
  items: LabelItem[],
  dots: { id: string; box: Box }[],
  obstacles: Box[],
  opts: { width: number; height: number; centre?: Point }
): Map<string, LabelPlace> {
  const { width, height, centre } = opts
  const taken: { id?: string; box: Box }[] = [...dots, ...obstacles.map((box) => ({ box }))]
  const hit = (b: Box, me: string) =>
    taken.some(
      ({ id, box: c }) => id !== me && b[0] < c[2] && b[2] > c[0] && b[1] < c[3] && b[3] > c[1]
    )
  const outside = (b: Box) => b[0] < 2 || b[2] > width - 2
  const places = new Map<string, LabelPlace>()

  for (const n of items.slice().sort((a, b) => b.rank - a.rank)) {
    const { x, y, width: w } = n
    const h = n.weight === 3 ? 17 : 14
    const g = n.r + 6
    const right: LabelPlace = {
      anchor: 'start',
      dx: g,
      dy: 0,
      box: [x + g, y - h / 2, x + g + w, y + h / 2],
    }
    const left: LabelPlace = {
      anchor: 'end',
      dx: -g,
      dy: 0,
      box: [x - g - w, y - h / 2, x - g, y + h / 2],
    }
    const up: LabelPlace = {
      anchor: 'middle',
      dx: 0,
      dy: -g - h / 2,
      box: [x - w / 2, y - g - h, x + w / 2, y - g],
    }
    const down: LabelPlace = {
      anchor: 'middle',
      dx: 0,
      dy: g + h / 2,
      box: [x - w / 2, y + g, x + w / 2, y + g + h],
    }
    const prefer = centre && x < centre[0] ? [left, right, down, up] : [right, left, down, up]
    let place = prefer.find((c) => !outside(c.box) && !hit(c.box, n.id))
    if (!place && n.must) {
      const base = centre ? Math.atan2(y - centre[1], x - centre[0]) : 0
      search: for (const R of [22, 34, 48, 64, 82, 102, 126])
        for (let i = 0; i < 16; i++) {
          const a = (i / 16) * TAU + base
          const cx = x + Math.cos(a) * R
          const cy = y + Math.sin(a) * R
          const flip = Math.cos(a) < 0
          const box: Box = flip
            ? [cx - w, cy - h / 2, cx, cy + h / 2]
            : [cx, cy - h / 2, cx + w, cy + h / 2]
          if (box[1] > 2 && box[3] < height - 2 && !outside(box) && !hit(box, n.id)) {
            place = {
              anchor: flip ? 'end' : 'start',
              dx: cx - x,
              dy: cy - y,
              box,
              lead: [cx - x + (flip ? 2 : -2), cy - y],
            }
            break search
          }
        }
    }
    if (!place) continue
    taken.push({ box: place.box })
    places.set(n.id, place)
  }
  return places
}
