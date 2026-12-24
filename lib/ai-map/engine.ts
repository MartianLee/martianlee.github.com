// Draws the map into an <svg> and owns pan, zoom, pointer and keyboard. It never changes the
// selection itself: picks are reported through onPick and come back through select().
import { buildGraph, edgeKey, litFor } from './graph.ts'
import { labelRank, orbitObstacles, placeLabels } from './labels.ts'
import type { Box, LabelItem, LabelPlace } from './labels.ts'
import { Y0, Y1, lineX, radius } from './layout.ts'
import type { AiMapLane, AiMapLang, AiMapNode, LaneId, MapLayout, MapView, Point } from './types.ts'

export interface MapEngine {
  setView(v: MapView, animate?: boolean): void
  setLang(l: AiMapLang): void
  select(id: string | null): void
  setHidden(lanes: Set<LaneId>): void
  setUntil(t: number, playing?: boolean): void
  setRoute(route: { ids: string[]; step: number } | null): void
  zoom(factor: number): void
  fit(): void
  destroy(): void
}

type Route = { ids: string[]; step: number } | null

const NS = 'http://www.w3.org/2000/svg'
const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x))
/** every instance needs its own text path ids */
let instances = 0

function make<K extends keyof SVGElementTagNameMap>(
  tag: K,
  attrs: Record<string, string | number>,
  parent: Element
): SVGElementTagNameMap[K] {
  const el = document.createElementNS(NS, tag)
  for (const key in attrs) el.setAttribute(key, String(attrs[key]))
  parent.appendChild(el)
  return el
}

const escape = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)

export function createMap(
  svg: SVGSVGElement,
  init: {
    lanes: AiMapLane[]
    nodes: AiMapNode[]
    layout: MapLayout
    view: MapView
    lang: AiMapLang
    onPick(id: string | null): void
  }
): MapEngine {
  const { lanes, layout, onPick } = init
  const sorted = init.nodes.slice().sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0))
  const graph = buildGraph(sorted)
  const laneById = new Map(lanes.map((l) => [l.id, l]))
  const bandById = new Map(layout.lanes.map((b) => [b.id, b]))
  const uid = `aim-${++instances}`
  const phone = matchMedia('(max-width: 639.98px)')
  const calm = matchMedia('(prefers-reduced-motion: reduce)')

  let view = init.view
  let lang = init.lang
  let selected: string | null = null
  let hidden = new Set<LaneId>()
  let until = Y1
  let route: Route = null
  let lit = { nodes: new Set<string>(), edges: new Set<string>() }
  let k = 1
  let k0 = 1
  let tx = 0
  let ty = 0
  let vw = 0
  let vh = 0
  let mix = view === 'line' ? 1 : 0 // 0 orbit, 1 timeline
  let dead = false

  /* ---------- elements ---------- */
  const gridLayer = make('g', { class: 'aim-grid', 'aria-hidden': 'true' }, svg)
  const edgeLayer = make('g', { class: 'aim-edges', fill: 'none' }, svg)
  const routeLayer = make('g', { class: 'aim-routes', fill: 'none', 'aria-hidden': 'true' }, svg)
  const nodeLayer = make('g', { class: 'aim-nodes' }, svg)
  const markLayer = make('g', { class: 'aim-marks', 'aria-hidden': 'true' }, svg)

  const items = sorted.map((node) => {
    const at = layout.nodes[node.id]
    const el = make(
      'g',
      {
        class: `aim-n w${node.weight}`,
        tabindex: -1,
        role: 'button',
        'aria-label': `${node.name}, ${node.date}`,
        'aria-pressed': 'false',
        'data-id': node.id,
      },
      nodeLayer
    )
    el.style.setProperty('--c', laneById.get(node.lane)!.color)
    const lead = make('path', { class: 'aim-lead' }, el)
    make('circle', { class: 'aim-hit', r: at.r + 7 }, el)
    if (node.posts.length) make('circle', { class: 'aim-mine', r: at.r + 3.5 }, el)
    make('circle', { class: 'aim-dot', r: at.r }, el)
    const text = make('text', {}, el)
    text.textContent = node.name
    return {
      node,
      id: node.id,
      t: at.t,
      r: at.r,
      orbit: at.orbit,
      line: at.line,
      p: [...(mix ? at.line : at.orbit)] as Point,
      el,
      lead,
      text,
      box: undefined as Box | undefined,
      width: 0,
      late: false,
    }
  })
  type Item = (typeof items)[number]
  const byId = new Map(items.map((n) => [n.id, n]))

  const edges = items.flatMap((b) =>
    b.node.from
      .filter((e) => byId.has(e.id))
      .map((e) => {
        const a = byId.get(e.id)!
        const response = e.relation === 'response'
        const el = make(
          'path',
          {
            class: `aim-e${e.evidence === 'inferred' ? ' is-inferred' : ''}${response ? ' is-response' : ''}`,
            'vector-effect': 'non-scaling-stroke',
          },
          edgeLayer
        )
        el.style.setProperty('--c', laneById.get(a.node.lane)!.color)
        return { a, b, key: edgeKey(a.id, b.id), response, el }
      })
  )

  const shown = (n: Item) => n.t <= until && !hidden.has(n.node.lane)

  /* ---------- drawing ---------- */
  const sx = (p: Point) => p[0] * k + tx
  const sy = (p: Point) => p[1] * k + ty

  function edgePath(p: Point, q: Point) {
    const ax = sx(p)
    const ay = sy(p)
    const bx = sx(q)
    const by = sy(q)
    if (mix > 0.5) {
      const m = (bx - ax) * 0.5
      return `M${ax} ${ay}C${ax + m} ${ay} ${bx - m} ${by} ${bx} ${by}`
    }
    // in orbit the control point leans toward the centre, so long links sweep like trajectories
    const mx = (ax + bx) / 2
    const my = (ay + by) / 2
    return `M${ax} ${ay}Q${mx + (tx - mx) * 0.22} ${my + (ty - my) * 0.22} ${bx} ${by}`
  }

  /** small orbits draw their dots and names smaller */
  const shrink = () => (mix ? 1 : clamp(k / 0.5, 0.78, 1))

  /** a lane name that is longer than its part of the rim is left to the colour key */
  const charWidth = () => (lang === 'ko' ? 13 : 9)
  const onRim = (l: AiMapLane) => {
    const { a0, a1 } = bandById.get(l.id)!
    return l.name[lang].length * charWidth() < (a1 - a0) * (radius(Y1) * k + 11)
  }

  /** text path along a sector, flipped in the lower half so it stays upright */
  function arc(id: string, r: number, a: number, b: number) {
    const flip = Math.sin((a + b) / 2) > 0
    const [s, e] = flip ? [b, a] : [a, b]
    const pt = (t: number) => `${tx + r * Math.cos(t)} ${ty + r * Math.sin(t)}`
    return `<path id="${id}" fill="none" d="M${pt(s)}A${r} ${r} 0 0 ${flip ? 0 : 1} ${pt(e)}"/>`
  }

  function drawGrid() {
    let h = ''
    if (mix === 0) {
      const R = radius(Y1) * k
      lanes.forEach((l, i) => {
        if (i % 2) return
        const { a0, a1 } = bandById.get(l.id)!
        h += `<path class="aim-lband" d="M${tx} ${ty}L${tx + R * Math.cos(a0)} ${ty + R * Math.sin(a0)}A${R} ${R} 0 0 1 ${tx + R * Math.cos(a1)} ${ty + R * Math.sin(a1)}Z"/>`
      })
      for (let y = Y0; y <= Y1; y += 0.5)
        h += `<circle class="aim-ring${y % 1 ? '' : ' is-year'}" fill="none" cx="${tx}" cy="${ty}" r="${radius(y) * k}"${y % 1 ? ' stroke-dasharray="1 7"' : ''}/>`
      for (let y = Y0; y < Y1; y++)
        h += `<text class="aim-tick" text-anchor="middle" x="${tx}" y="${ty - radius(y + 0.5) * k + 5}">${y}</text>`
      lanes.forEach((l, i) => {
        if (!onRim(l)) return
        const { a0, a1 } = bandById.get(l.id)!
        const r = R + (Math.sin((a0 + a1) / 2) > 0 ? 22 : 11)
        h +=
          arc(`${uid}-arc${i}`, r, a0, a1) +
          `<text class="aim-lname"><textPath href="#${uid}-arc${i}" startOffset="50%" text-anchor="middle">${escape(l.name[lang])}</textPath></text>`
      })
    } else if (mix === 1) {
      lanes.forEach((l, i) => {
        if (i % 2) return
        const { t0, t1 } = bandById.get(l.id)!
        h += `<rect class="aim-lband" x="0" width="${vw}" y="${t0 * k + ty}" height="${(t1 - t0) * k}"/>`
      })
      for (let y = Y0; y <= Y1; y++) {
        h += `<path class="aim-ring is-year" fill="none" d="M${lineX(y) * k + tx} 0V${vh}"/>`
        if (y < Y1)
          h += `<text class="aim-tick" text-anchor="middle" x="${lineX(y + 0.5) * k + tx}" y="22">${y}</text>`
      }
      for (const l of lanes)
        h += `<text class="aim-lname" x="10" y="${bandById.get(l.id)!.t0 * k + ty + 17}" style="paint-order:stroke;stroke:var(--rh-port,#0e0c0d);stroke-width:4px">${escape(l.name[lang])}</text>`
    }
    gridLayer.innerHTML = h
  }

  const pen = document.createElement('canvas').getContext('2d')!
  function textWidth(n: Item) {
    if (!n.width) {
      const cs = getComputedStyle(n.text)
      pen.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`
      n.width = pen.measureText(n.node.name).width + 5
    }
    return n.width
  }

  function labels() {
    const focused = !!(selected || route)
    const inPlay = items.filter((n) => shown(n) && (!focused || lit.nodes.has(n.id)))
    // names are placed in the dots' own, shrunken units, because that is how they are drawn
    const s = shrink()
    const units = (b: Box, f: number) => b.map((v) => v * f) as Box
    const centre: Point | undefined = mix === 0 ? [tx / s, ty / s] : undefined
    let obstacles: Box[]
    if (mix === 0) {
      const rim = lanes.filter(onRim).map((l) => ({ ...bandById.get(l.id)!, name: l.name[lang] }))
      obstacles = orbitObstacles(rim, charWidth(), [tx, ty], k)
    } else
      obstacles = lanes.map((l) => {
        const y = bandById.get(l.id)!.t0 * k + ty
        return [8, y + 4, 14 + l.name[lang].length * charWidth(), y + 20]
      })
    const wanted: LabelItem[] = inPlay.map((n) => ({
      id: n.id,
      x: sx(n.p) / s,
      y: sy(n.p) / s,
      r: n.r,
      weight: n.node.weight,
      width: textWidth(n),
      rank: labelRank({
        weight: n.node.weight,
        posts: n.node.posts.length,
        children: graph.children.get(n.id)?.length ?? 0,
        lit: lit.nodes.has(n.id),
        selected: n.id === selected,
      }),
      must: n.node.weight === 3 || lit.nodes.has(n.id),
    }))
    const dots = inPlay.map((n) => {
      const x = sx(n.p) / s
      const y = sy(n.p) / s
      const r = n.r + 2
      return { id: n.id, box: [x - r, y - r, x + r, y + r] as Box }
    })
    const places = placeLabels(
      wanted,
      dots,
      obstacles.map((b) => units(b, 1 / s)),
      { width: vw / s, height: vh / s, centre }
    )
    for (const n of items) {
      const found = places.get(n.id)
      n.box = found && units(found.box, s)
      n.el.classList.toggle('is-nolabel', !found)
      // a hidden name still gets a side, so that hover and focus can show it
      const left = !!centre && sx(n.p) < tx
      const place: Pick<LabelPlace, 'anchor' | 'dx' | 'dy' | 'lead'> = found ?? {
        anchor: left ? 'end' : 'start',
        dx: (left ? -1 : 1) * (n.r + 6),
        dy: 0,
      }
      let d = ''
      if (place.lead) {
        const u = n.r / Math.hypot(place.dx, place.dy)
        d = `M${place.dx * u} ${place.dy * u}L${place.lead[0]} ${place.lead[1]}`
      }
      n.lead.setAttribute('d', d)
      n.text.setAttribute('text-anchor', place.anchor)
      n.text.setAttribute('x', String(place.dx))
      n.text.setAttribute('y', String(place.dy + (n.node.weight === 3 ? 5.5 : 4.5)))
    }
  }

  function drawEdges() {
    // response edges are drawn only when lit
    for (const e of edges)
      e.el.setAttribute('d', !e.response || lit.edges.has(e.key) ? edgePath(e.a.p, e.b.p) : '')
  }

  /** the guided path, drawn in step order */
  function drawRoute() {
    routeLayer.textContent = ''
    markLayer.textContent = ''
    if (!route) return
    const { ids, step } = route
    const stops = ids.map((id) => byId.get(id))
    stops.forEach((n, i) => {
      if (!n) return
      const prev = stops[i - 1]
      if (prev)
        make(
          'path',
          { class: `aim-route${i <= step ? ' is-on' : ''}`, d: edgePath(prev.p, n.p) },
          routeLayer
        )
      const mark = make(
        'g',
        {
          class: `aim-mark${i <= step ? ' is-on' : ''}`,
          transform: `translate(${sx(n.p) - n.r - 5} ${sy(n.p) - n.r - 5})`,
        },
        markLayer
      )
      make('circle', { r: 8.5 }, mark)
      make('text', { y: 4, 'text-anchor': 'middle' }, mark).textContent = String(i + 1)
    })
  }

  function paint(withLabels = true) {
    const scale = mix ? '' : ` scale(${shrink()})`
    for (const n of items)
      n.el.setAttribute('transform', `translate(${sx(n.p)} ${sy(n.p)})${scale}`)
    drawEdges()
    drawRoute()
    drawGrid()
    if (withLabels) labels()
  }

  /* ---------- state on the elements ---------- */
  let current: Item | null = null // one tab stop for the whole map
  function rove(n: Item | null) {
    current?.el.setAttribute('tabindex', '-1')
    current = n
    n?.el.setAttribute('tabindex', '0')
  }

  const timers = new Set<ReturnType<typeof setTimeout>>()
  function visible(playing = false) {
    for (const n of items) {
      const was = n.late
      n.late = n.t > until
      n.el.classList.toggle('is-late', n.late)
      n.el.classList.toggle('is-off', hidden.has(n.node.lane))
      if (shown(n)) n.el.removeAttribute('aria-hidden')
      else n.el.setAttribute('aria-hidden', 'true')
      if (was && !n.late && playing) {
        n.el.classList.add('is-new')
        const timer = setTimeout(() => {
          n.el.classList.remove('is-new')
          timers.delete(timer)
        }, 600)
        timers.add(timer)
      }
    }
    for (const e of edges) e.el.classList.toggle('is-off', !shown(e.a) || !shown(e.b))
    if (!current || !shown(current)) rove(items.find(shown) ?? null)
  }

  function light() {
    if (route) {
      const on = new Set(route.ids)
      lit = {
        nodes: on,
        edges: new Set(
          edges.filter((e) => !e.response && on.has(e.a.id) && on.has(e.b.id)).map((e) => e.key)
        ),
      }
    } else if (selected) lit = litFor(graph, selected)
    else lit = { nodes: new Set(), edges: new Set() }
    svg.classList.toggle('has-lit', lit.nodes.size > 0)
    for (const n of items) {
      n.el.classList.toggle('is-on', lit.nodes.has(n.id))
      n.el.classList.toggle('is-sel', n.id === selected)
      n.el.setAttribute('aria-pressed', String(n.id === selected))
    }
    for (const e of edges) e.el.classList.toggle('is-on', lit.edges.has(e.key))
    drawEdges()
  }

  /* ---------- camera ---------- */
  function measure() {
    const rect = svg.getBoundingClientRect()
    vw = rect.width
    vh = rect.height
    svg.classList.toggle('is-flat', phone.matches && view === 'line')
  }

  function fit() {
    svg.classList.remove('is-zoomed')
    if (!vw || !vh) return
    const pad = phone.matches ? 26 : 40
    if (view === 'orbit') {
      k = Math.max(0.05, Math.min(vw, vh) / 2 - pad) / radius(Y1)
      tx = vw / 2
      ty = vh / 2
    } else {
      const { width, height } = layout
      k = Math.max((vw - 40) / width, phone.matches ? 0.55 : 0.05)
      const tall = (vh - 50) / height
      if (tall < k && !phone.matches) k = Math.max(0.05, tall)
      // phones start at the recent end
      tx = phone.matches ? vw - 24 - width * k : Math.max(12, (vw - width * k) / 2)
      ty = Math.max(32, (vh - height * k) / 2 + 12)
    }
    k0 = k
  }

  let frame = 0
  let finish: (() => void) | null = null
  /** a new action never leaves the map half way between two layouts */
  function settle() {
    if (!finish) return
    cancelAnimationFrame(frame)
    const f = finish
    finish = null
    f()
  }
  function tween(ms: number, f: (e: number) => void, linear = false) {
    settle()
    if (calm.matches || document.hidden) {
      f(1)
      return
    }
    finish = () => f(1)
    const t0 = performance.now()
    const go = (t: number) => {
      const u = clamp((t - t0) / ms, 0, 1)
      const e = linear ? u : u < 0.5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2
      if (u < 1) {
        f(e)
        frame = requestAnimationFrame(go)
      } else settle()
    }
    frame = requestAnimationFrame(go)
  }

  /** the middle of the window always stays over the map */
  function bound(x: number, y: number): Point {
    if (view === 'orbit') {
      const R = radius(Y1) * k * 0.9
      return [clamp(x, vw / 2 - R, vw / 2 + R), clamp(y, vh / 2 - R, vh / 2 + R)]
    }
    return [
      clamp(x, vw / 2 - layout.width * k, vw / 2),
      phone.matches ? ty : clamp(y, vh / 2 - layout.height * k, vh / 2),
    ]
  }

  function jump() {
    mix = view === 'line' ? 1 : 0
    for (const n of items) n.p = [...(mix ? n.line : n.orbit)]
    fit()
    paint()
  }

  function zoom(factor: number, cx = vw / 2, cy = vh / 2) {
    if (phone.matches && view === 'line') return
    settle()
    const next = clamp(k * factor, k0 * 0.8, k0 * 7)
    const x = cx - ((cx - tx) * next) / k
    const y = cy - ((cy - ty) * next) / k
    k = next
    ;[tx, ty] = bound(x, y)
    svg.classList.toggle('is-zoomed', k > k0 * 1.05)
    paint()
  }

  /** bring a dot into view only when it is cut off: moving the map for a visible one would push others out on a phone */
  function centre(n: Item) {
    settle()
    const x = sx(n.p)
    const y = sy(n.p)
    const flat = phone.matches && view === 'line'
    if (x > 16 && x < vw - 16 && (flat || (y > 16 && y < vh - 16))) return
    const from: Point = [tx, ty]
    const to = bound(tx + vw / 2 - x, flat ? ty : ty + vh / 2 - y)
    tween(450, (e) => {
      tx = from[0] + (to[0] - from[0]) * e
      ty = from[1] + (to[1] - from[1]) * e
      paint(e === 1)
    })
  }

  /** the pan of the previous tick while it is still the running tween */
  let pan: (() => void) | null = null

  /** the phone timeline is wider than the screen: keep the point in time at about 70% of it */
  function follow(playing = false) {
    // a finger on the map wins over the playback
    if (pointers.size) return
    const recent = vw - 24 - layout.width * k // where fit() puts the recent end
    const [to] = bound(Math.max(vw * 0.7 - lineX(until) * k, recent), ty)
    const from = tx
    if (to === from) return
    if (!playing) {
      settle()
      tx = to
      paint(false)
      return
    }
    tween(
      260,
      (e) => {
        tx = from + (to - from) * e
        paint(e === 1)
      },
      true
    )
    pan = finish
  }

  /* ---------- pointer and keyboard ---------- */
  const listeners = new AbortController()
  const listen = <E extends Event>(
    target: EventTarget,
    type: string,
    handler: (e: E) => void,
    options: AddEventListenerOptions = {}
  ) =>
    target.addEventListener(type, handler as EventListener, {
      ...options,
      signal: listeners.signal,
    })

  const itemOf = (target: EventTarget | null) =>
    byId.get((target as Element | null)?.closest?.('.aim-n')?.getAttribute('data-id') ?? '')

  listen<KeyboardEvent>(nodeLayer, 'keydown', (e) => {
    const n = itemOf(e.target)
    if (!n) return
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      onPick(n.id)
      return
    }
    const list = items.filter(shown)
    const i = list.indexOf(n)
    const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: list.length - 1 }[e.key]
    if (to === undefined || !list.length) return
    e.preventDefault()
    const next = list[clamp(to, 0, list.length - 1)]
    rove(next)
    next.el.focus({ preventScroll: true })
    centre(next)
  })
  // assistive technology clicks without a pointer
  listen<MouseEvent>(nodeLayer, 'click', (e) => {
    const n = itemOf(e.target)
    if (n && e.detail === 0 && shown(n)) onPick(n.id)
  })

  listen<WheelEvent>(
    svg,
    'wheel',
    (e) => {
      if (!e.ctrlKey && !e.metaKey) return
      e.preventDefault()
      const r = svg.getBoundingClientRect()
      zoom(Math.exp(-e.deltaY * 0.004), e.clientX - r.left, e.clientY - r.top)
    },
    { passive: false }
  )

  /** the closest dot wins; a visible name also counts as its dot */
  function near(e: PointerEvent): Item | null {
    const rect = svg.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    const reach = e.pointerType === 'touch' ? 24 : 16
    let best: Item | null = null
    let bd = Infinity
    for (const n of items) {
      if (!shown(n)) continue
      const d = Math.hypot(sx(n.p) - x, sy(n.p) - y) - n.r * 0.5
      if (d < bd) {
        bd = d
        best = n
      }
    }
    const named = items.find(
      (n) => shown(n) && n.box && x > n.box[0] && x < n.box[2] && y > n.box[1] && y < n.box[3]
    )
    if (best && bd <= reach) return named && bd > 6 ? named : best
    return named ?? null
  }

  const pointers = new Map<number, Point>()
  let moved = 0
  let downId: string | null = null
  let hover: Item | null = null
  function setHover(n: Item | null) {
    if (n === hover) return
    hover?.el.classList.remove('is-hover')
    hover = n
    n?.el.classList.add('is-hover')
    svg.style.cursor = n ? 'pointer' : ''
  }

  listen<PointerEvent>(svg, 'pointerdown', (e) => {
    if (e.button > 0) return
    pointers.set(e.pointerId, [e.clientX, e.clientY])
    if (pointers.size === 1) {
      settle()
      moved = 0
      downId = near(e)?.id ?? null
    }
  })
  listen<PointerEvent>(svg, 'pointermove', (e) => {
    if (e.pointerType === 'mouse' && !pointers.size) setHover(near(e))
  })
  listen(svg, 'pointerleave', () => setHover(null))
  listen<PointerEvent>(window, 'pointermove', (e) => {
    const old = pointers.get(e.pointerId)
    if (!old) return
    const dx = e.clientX - old[0]
    const dy = e.clientY - old[1]
    if (pointers.size === 2) {
      const other = [...pointers].find(([id]) => id !== e.pointerId)![1]
      const rect = svg.getBoundingClientRect()
      const d0 = Math.hypot(old[0] - other[0], old[1] - other[1])
      const d1 = Math.hypot(e.clientX - other[0], e.clientY - other[1])
      pointers.set(e.pointerId, [e.clientX, e.clientY])
      moved = 99
      if (d0)
        zoom(d1 / d0, (e.clientX + other[0]) / 2 - rect.left, (e.clientY + other[1]) / 2 - rect.top)
      return
    }
    moved += Math.hypot(dx, dy)
    if (moved < 5) return
    settle()
    pointers.set(e.pointerId, [e.clientX, e.clientY])
    svg.classList.add('is-dragging')
    ;[tx, ty] = bound(tx + dx, ty + dy)
    paint(false)
  })
  const release = (e: PointerEvent) => {
    if (!pointers.delete(e.pointerId)) return
    svg.classList.remove('is-dragging')
    if (e.type === 'pointerup' && moved < 5) {
      // a blank click keeps a guided path open
      if (downId) onPick(downId)
      else if (!route) onPick(null)
    } else if (moved >= 5) labels()
  }
  listen<PointerEvent>(window, 'pointerup', release)
  listen<PointerEvent>(window, 'pointercancel', release)

  /* ---------- size and fonts ---------- */
  function refit() {
    settle()
    measure()
    fit()
    paint()
  }
  const observer = new ResizeObserver(() => {
    // the observer also reports once on start: keep the reader's pan and zoom then
    const rect = svg.getBoundingClientRect()
    if (rect.width !== vw || rect.height !== vh) refit()
  })
  observer.observe(svg.parentElement ?? svg)
  listen(phone, 'change', () => {
    for (const n of items) n.width = 0
    refit()
  })
  document.fonts?.ready.then(() => {
    if (dead) return
    for (const n of items) n.width = 0
    if (!finish) labels()
  })

  measure()
  fit()
  visible()
  paint()

  const same = <T>(a: Iterable<T>, b: Iterable<T>) => [...a].join() === [...b].join()

  return {
    setView(v, animate = true) {
      if (v === view) return
      settle()
      view = v
      measure()
      // phones: the timeline takes its full height, so there is nothing to morph in place
      if (phone.matches || !animate) {
        jump()
        return
      }
      const camera = [k, tx, ty]
      const from = items.map((n) => [...n.p])
      fit()
      const target = [k, tx, ty]
      const goal = v === 'orbit' ? 0 : 1
      const start = mix
      tween(950, (e) => {
        ;[k, tx, ty] = camera.map((x, i) => x + (target[i] - x) * e)
        mix = e === 1 ? goal : start + (goal - start) * e * 0.999 || 0.001
        items.forEach((n, i) => {
          const to = goal ? n.line : n.orbit
          n.p = [from[i][0] + (to[0] - from[i][0]) * e, from[i][1] + (to[1] - from[i][1]) * e]
        })
        paint(e === 1)
      })
    },
    setLang(l) {
      if (l === lang) return
      settle()
      lang = l
      drawGrid()
      labels()
    },
    select(id) {
      const n = id ? byId.get(id) : undefined
      const next = n?.id ?? null
      if (next === selected) return
      settle()
      selected = next
      if (n && shown(n)) rove(n)
      light()
      drawRoute()
      labels()
      if (n) centre(n)
    },
    setHidden(next) {
      if (same([...next].sort(), [...hidden].sort())) return
      settle()
      hidden = new Set(next)
      visible()
      labels()
    },
    setUntil(t, playing) {
      if (t === until) return
      if (finish && finish === pan) settle()
      until = t
      visible(playing)
      if (phone.matches && view === 'line') follow(playing)
      // any other tween places the names itself when it ends, and playback must not cut it short
      if (!finish) labels()
    },
    setRoute(next) {
      if (next === route) return
      if (next && route && next.step === route.step && same(next.ids, route.ids)) return
      settle()
      route = next && { ids: [...next.ids], step: next.step }
      light()
      drawRoute()
      labels()
    },
    zoom: (factor) => zoom(factor),
    fit() {
      settle()
      fit()
      paint()
    },
    destroy() {
      dead = true
      finish = null
      cancelAnimationFrame(frame)
      timers.forEach(clearTimeout)
      listeners.abort()
      observer.disconnect()
      for (const layer of [gridLayer, edgeLayer, routeLayer, nodeLayer, markLayer]) layer.remove()
      svg.classList.remove('has-lit', 'is-zoomed', 'is-dragging', 'is-flat')
      svg.style.cursor = ''
    },
  }
}
