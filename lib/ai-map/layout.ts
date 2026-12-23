import type { AiMapLane, AiMapNode, MapLayout, Point } from './types.ts'

export const Y0 = 2023
export const Y1 = 2027

const TAU = Math.PI * 2
const R0 = 138 // radius of Y0; everything earlier is packed inside
const RY = 125 // width of one year's ring
const XY = 330 // width of one year on the timeline
const LANE_GAP = 0.02
const TOP = 0.2 // the angle left open at the top for the year marks
const DOT = [0, 4.5, 6.5, 10]

/** decimal year; a month without a day stands for its middle */
export function yearOf(date: string): number {
  const [y, m = 7, d = 15] = date.split('-').map(Number)
  return y + (m - 1 + (d - 1) / 31) / 12
}

export function radius(t: number): number {
  return t < Y0 ? 40 + (Math.max(0, t - 2017) / 6) * (R0 - 50) : R0 + (t - Y0) * RY
}

export function lineX(t: number): number {
  return t < Y0 ? (Math.max(0, t - 2017) / 6) * 230 : 260 + (t - Y0) * XY
}

const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x))

export function layoutMap(lanes: AiMapLane[], nodes: AiMapNode[]): MapLayout {
  const sorted = nodes.slice().sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0))

  // sectors and rows, as wide as the lane is crowded
  const count = lanes.map((l) => sorted.filter((n) => n.lane === l.id).length + 3)
  const sum = count.reduce((a, b) => a + b, 0)
  let angle = -Math.PI / 2 + TOP / 2
  let height = 0
  const bands = lanes.map((l, i) => {
    const a0 = angle
    const t0 = height
    angle += ((TAU - TOP) * count[i]) / sum
    height += 30 + count[i] * 11
    return { id: l.id, a0, a1: angle, t0, t1: height }
  })

  // a: angle in orbit, v: height on the timeline
  const dots = sorted.map((n) => {
    const t = yearOf(n.date)
    return { id: n.id, lane: n.lane, t, r: DOT[n.weight], a: 0, v: 0 }
  })
  const band = new Map(bands.map((b) => [b.id, b]))
  for (const b of bands)
    dots
      .filter((d) => d.lane === b.id)
      .forEach((d, k) => {
        const f = (0.31 + k * 0.618) % 1
        d.a = b.a0 + (b.a1 - b.a0) * (0.1 + 0.8 * f)
        d.v = b.t0 + (b.t1 - b.t0) * (0.12 + 0.76 * f)
      })

  const byId = new Map(dots.map((d) => [d.id, d]))
  const kin = new Map(dots.map((d) => [d.id, [] as typeof dots]))
  for (const n of sorted)
    for (const e of n.from) {
      const parent = byId.get(e.id)
      const child = byId.get(n.id)!
      if (!parent || parent.lane !== child.lane) continue
      kin.get(child.id)!.push(parent)
      kin.get(parent.id)!.push(child)
    }

  // relaxation: push crowded dots apart without changing their time, pull relatives together
  for (let it = 0; it < 500; it++) {
    const cool = 1 - it / 500
    for (let i = 0; i < dots.length; i++)
      for (let j = i + 1; j < dots.length; j++) {
        const p = dots[i]
        const q = dots[j]
        const rp = radius(p.t)
        const rq = radius(q.t)
        const dx = rp * Math.cos(p.a) - rq * Math.cos(q.a)
        const dy = rp * Math.sin(p.a) - rq * Math.sin(q.a)
        const d = Math.hypot(dx / 105, dy / 40)
        if (d < 1) {
          const s = (Math.sin(p.a - q.a) >= 0 ? 1 : -1) * (1 - d) * 9 * cool
          p.a += s / Math.max(rp, 60)
          q.a -= s / Math.max(rq, 60)
        }
        if (p.lane === q.lane) {
          const e = Math.hypot((lineX(p.t) - lineX(q.t)) / 215, (p.v - q.v) / 46)
          if (e < 1) {
            const s = (p.v >= q.v ? 1 : -1) * (1 - e) * 9 * cool
            p.v += s
            q.v -= s
          }
        }
      }
    for (const d of dots) {
      const b = band.get(d.lane)!
      const near = kin.get(d.id)!
      if (near.length) d.a += (near.reduce((s, m) => s + m.a, 0) / near.length - d.a) * 0.012 * cool
      const pad = Math.min(LANE_GAP + 13 / radius(d.t), (b.a1 - b.a0) / 2)
      d.a = clamp(d.a, b.a0 + pad, b.a1 - pad)
      // the top of a row holds the lane name
      d.v = clamp(d.v, b.t0 + 42, b.t1 - 12)
    }
  }

  // last pass: at the smallest laptop scale (0.4) no two dots may touch
  for (let it = 0; it < 400; it++) {
    let hits = 0
    for (let i = 0; i < dots.length; i++)
      for (let j = i + 1; j < dots.length; j++) {
        const p = dots[i]
        const q = dots[j]
        const need = (p.r + q.r + 3) / 0.39
        const rp = radius(p.t)
        const rq = radius(q.t)
        const d = Math.hypot(
          rp * Math.cos(p.a) - rq * Math.cos(q.a),
          rp * Math.sin(p.a) - rq * Math.sin(q.a)
        )
        if (d < need) {
          hits++
          const s = (Math.sin(p.a - q.a) >= 0 ? 1 : -1) * Math.max(1, (need - d) * 0.3)
          p.a += s / rp
          q.a -= s / rq
        }
      }
    for (const d of dots) {
      const b = band.get(d.lane)!
      const pad = Math.min(LANE_GAP + 11 / radius(d.t), (b.a1 - b.a0) / 2)
      d.a = clamp(d.a, b.a0 + pad, b.a1 - pad)
    }
    if (!hits) break
  }

  // Pushing cannot carry one dot past another, so a few crowded clusters stay stuck. Shuffle only
  // those: a random walk over the dots around a touching one, keeping every move that is no worse.
  // The seed is fixed, so the result is the same on every run.
  const depth = (d: (typeof dots)[number]) => {
    const x = radius(d.t) * Math.cos(d.a)
    const y = radius(d.t) * Math.sin(d.a)
    let sum = 0
    for (const o of dots) {
      if (o === d) continue
      const gap = Math.hypot(x - radius(o.t) * Math.cos(o.a), y - radius(o.t) * Math.sin(o.a))
      sum += Math.max(0, (d.r + o.r + 0.2) / 0.4 - gap)
    }
    return sum
  }
  let seed = 1
  const random = () => (seed = (seed * 48271) % 2147483647) / 2147483647
  let touching = dots.filter((d) => depth(d) > 0)
  for (let it = 0; it < 20000 && touching.length; it++) {
    const at = touching[Math.floor(random() * touching.length)]
    const around = dots.filter(
      (d) => d.lane === at.lane && Math.abs(radius(d.t) - radius(at.t)) < 80
    )
    const d = around[Math.floor(random() * around.length)]
    const b = band.get(d.lane)!
    const min = b.a0 + Math.min(LANE_GAP, (b.a1 - b.a0) / 2)
    const max = b.a1 - Math.min(LANE_GAP, (b.a1 - b.a0) / 2)
    const was = d.a
    const before = depth(d)
    // mostly small steps, sometimes a jump across the lane to get past a neighbour
    d.a =
      random() < 0.3 ? min + random() * (max - min) : clamp(d.a + (random() - 0.5) * 0.15, min, max)
    // early on a slightly worse place is accepted too, which is how a deadlock opens
    if (depth(d) > before + random() * 12 * Math.max(0, 1 - it / 10000)) d.a = was
    else touching = dots.filter((o) => depth(o) > 0)
  }

  const placed: MapLayout['nodes'] = {}
  for (const d of dots) {
    const orbit: Point = [radius(d.t) * Math.cos(d.a), radius(d.t) * Math.sin(d.a)]
    placed[d.id] = { t: d.t, r: d.r, orbit, line: [lineX(d.t), d.v] }
  }
  return { nodes: placed, lanes: bands, width: lineX(Y1), height }
}
