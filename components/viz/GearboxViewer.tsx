// components/viz/GearboxViewer.tsx
'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type * as ThreeNS from 'three'

type Lang = 'ko' | 'en'

const MODEL_URL = '/static/models/forma-gearbox.glb'
const FALLBACK_IMG = '/static/images/forma/gearbox-iso.webp'
const SUN_SPEED = 0.6 // rad/s
const RATIO = 5 // 입력:출력
// 분해 시 부품별 수직 이동량(m)
const EXPLODE = { carrier: 0.032, planet: 0.016, sun: -0.03, bolts: 0.02 }

const T = {
  ko: {
    play: '재생',
    pause: '정지',
    cutaway: '단면',
    explode: '분해',
    readout: (i: string, o: string) => `입력 ${i}회전 → 출력 ${o}회전`,
    caption: 'Forma로 만든 유성기어 감속기(5:1). 드래그해서 돌려 보세요.',
    alt: 'Forma로 만든 5:1 유성기어 감속기의 등각 투영 이미지',
  },
  en: {
    play: 'Play',
    pause: 'Pause',
    cutaway: 'Cutaway',
    explode: 'Explode',
    readout: (i: string, o: string) =>
      `input ${i} turn${i === '1.00' ? '' : 's'} → output ${o} turn${o === '1.00' ? '' : 's'}`,
    caption: 'A 5:1 planetary gearbox modelled in Forma. Drag to rotate.',
    alt: 'Isometric view of a 5:1 planetary gearbox modelled in Forma',
  },
} as const

interface Api {
  wake: () => void
}

interface State {
  playing: boolean
  cutaway: boolean
  explode: boolean
}

export default function GearboxViewer({ lang = 'ko' }: { lang?: Lang }) {
  const L = T[lang]
  const figRef = useRef<HTMLElement>(null)
  const boxRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const readoutRef = useRef<HTMLSpanElement>(null)
  const apiRef = useRef<Api | null>(null)
  const stRef = useRef<State>({ playing: true, cutaway: false, explode: false })
  const [playing, setPlaying] = useState(true)
  const [cutaway, setCutaway] = useState(false)
  const [explode, setExplode] = useState(false)
  const [ready, setReady] = useState(false)

  // reduced-motion이면 정지 상태로 시작
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) setPlaying(false)
  }, [])

  useEffect(() => {
    stRef.current = { playing, cutaway, explode }
    apiRef.current?.wake()
  }, [playing, cutaway, explode])

  const setReadout = useCallback(
    (s: number) => {
      const el = readoutRef.current
      if (!el) return
      const turns = Math.abs(s) / (2 * Math.PI)
      el.textContent = T[lang].readout(turns.toFixed(2), (turns / RATIO).toFixed(2))
    },
    [lang]
  )
  const setReadoutRef = useRef(setReadout)
  setReadoutRef.current = setReadout

  useEffect(() => {
    const fig = figRef.current
    const box = boxRef.current
    const canvas = canvasRef.current
    if (!fig || !box || !canvas) return

    let disposed = false
    let started = false
    let cleanup: (() => void) | undefined

    const init = async () => {
      let renderer: ThreeNS.WebGLRenderer | undefined
      let controls: { dispose: () => void } | undefined
      let ro: ResizeObserver | undefined
      let vio: IntersectionObserver | undefined
      let raf = 0
      let scene: ThreeNS.Scene | undefined
      const extras: { dispose: () => void }[] = []
      const disposeAll = () => {
        vio?.disconnect()
        ro?.disconnect()
        if (raf) cancelAnimationFrame(raf)
        raf = 0
        apiRef.current = null
        controls?.dispose()
        scene?.traverse((o) => {
          const m = o as ThreeNS.Mesh
          m.geometry?.dispose()
          const mats = Array.isArray(m.material) ? m.material : m.material ? [m.material] : []
          for (const mat of mats) {
            for (const v of Object.values(mat)) {
              if (v && (v as ThreeNS.Texture).isTexture) (v as ThreeNS.Texture).dispose()
            }
            mat.dispose()
          }
        })
        extras.forEach((e) => e.dispose())
        renderer?.dispose()
      }
      cleanup = disposeAll

      try {
        const THREE = await import('three')
        const [{ GLTFLoader }, { OrbitControls }, { RoomEnvironment }] = await Promise.all([
          import('three/addons/loaders/GLTFLoader.js'),
          import('three/addons/controls/OrbitControls.js'),
          import('three/addons/environments/RoomEnvironment.js'),
        ])
        if (disposed) return
        renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
        renderer.outputColorSpace = THREE.SRGBColorSpace
        renderer.localClippingEnabled = true
        renderer.setClearColor(0x000000, 0)

        scene = new THREE.Scene()
        const pmrem = new THREE.PMREMGenerator(renderer)
        const room = new RoomEnvironment()
        const envRT = pmrem.fromScene(room, 0.04)
        scene.environment = envRT.texture
        extras.push(envRT, pmrem, {
          dispose: () => {
            room.traverse((o) => {
              const m = o as ThreeNS.Mesh
              m.geometry?.dispose()
              const mat = m.material as ThreeNS.Material | undefined
              mat?.dispose()
            })
          },
        })
        const key = new THREE.DirectionalLight(0xffffff, 1.2)
        key.position.set(0.5, 1, 0.6)
        scene.add(key)

        const gltf = await new GLTFLoader().loadAsync(MODEL_URL)
        if (disposed) return
        const root = gltf.scene
        scene.add(root)

        const byName = (n: string) => root.getObjectByName(n) as ThreeNS.Object3D
        const housing = byName('housing')
        const ring = byName('ring')
        const bolts = byName('bolts')
        const sun = byName('sun')
        const carrier = byName('carrier')
        const planets = [0, 1, 2].map((i) => byName(`planet_${i}`))
        if ([housing, ring, bolts, sun, carrier, ...planets].some((o) => !o)) {
          throw new Error('gearbox GLB is missing expected nodes')
        }

        // 컷어웨이: 하우징·링·볼트만 재질을 복제해 클리핑 평면을 건다
        const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0)
        const cutMats: ThreeNS.Material[] = []
        for (const part of [housing, ring, bolts]) {
          part.traverse((o) => {
            const m = o as ThreeNS.Mesh
            if (!m.isMesh) return
            const src = Array.isArray(m.material) ? m.material : [m.material]
            const cloned = src.map((mt) => mt.clone())
            cutMats.push(...cloned)
            m.material = Array.isArray(m.material) ? cloned : cloned[0]
          })
        }
        const origSide = cutMats.map((m) => m.side)
        let cutApplied = false
        const applyCut = (on: boolean) => {
          cutMats.forEach((m, i) => {
            m.clippingPlanes = on ? [plane] : null
            m.side = on ? THREE.DoubleSide : origSide[i]
            m.needsUpdate = true
          })
          cutApplied = on
        }

        // 행성: 월드 좌표에 박혀 있는 메시를 자기 중심 피벗 아래로 옮긴다
        root.updateMatrixWorld(true)
        const carrierFrame = new THREE.Group()
        root.add(carrierFrame)
        const pivots = planets.map((p) => {
          const c = new THREE.Box3().setFromObject(p).getCenter(new THREE.Vector3())
          const pivot = new THREE.Group()
          carrierFrame.add(pivot)
          pivot.position.copy(c)
          pivot.updateMatrixWorld(true)
          pivot.attach(p)
          return { pivot, y: c.y }
        })
        const base = { sun: sun.position.y, carrier: carrier.position.y, bolts: bolts.position.y }

        // 카메라: 모델 크기에 맞춰 3/4 뷰
        const bounds = new THREE.Box3().setFromObject(root)
        const center = bounds.getCenter(new THREE.Vector3())
        const radius = bounds.getSize(new THREE.Vector3()).length()
        const camera = new THREE.PerspectiveCamera(35, 16 / 10, radius * 0.02, radius * 20)
        const dist = radius * 1.32
        // 앞쪽 플랜지 모서리가 잘리지 않도록 조금 아래를 본다
        const look = center.clone()
        look.y -= radius * 0.05
        camera.position
          .copy(look)
          .addScaledVector(new THREE.Vector3(0.75, 0.9, 1.1).normalize(), dist)
        const oc = new OrbitControls(camera, canvas)
        controls = oc
        oc.target.copy(look)
        oc.enableDamping = true
        oc.enablePan = false
        oc.minDistance = dist * 0.3
        oc.maxDistance = dist * 2
        oc.update()

        let s = 0
        let ex = 0
        let dirty = true
        let visible = false
        let last = 0
        const camDir = new THREE.Vector3()

        const resize = () => {
          const w = box.clientWidth
          const h = box.clientHeight
          if (!w || !h || !renderer) return
          renderer.setSize(w, h, false)
          camera.aspect = w / h
          camera.updateProjectionMatrix()
          dirty = true
          wake()
        }

        const tick = (ts: number) => {
          raf = 0
          if (disposed || !renderer || !scene) return
          const dt = last ? Math.min((ts - last) / 1000, 0.1) : 0
          last = ts
          const st = stRef.current
          let again = false
          if (st.playing) {
            s += SUN_SPEED * dt
            dirty = true
            again = true
          }
          const target = st.explode ? 1 : 0
          if (Math.abs(target - ex) > 0.001) {
            ex += (target - ex) * (1 - Math.exp(-dt * 7))
            dirty = true
            again = true
          } else if (ex !== target) {
            ex = target
            dirty = true
          }
          if (oc.update()) again = true
          if (cutApplied !== st.cutaway) {
            applyCut(st.cutaway)
            dirty = true
          }
          if (dirty) {
            const c = s / RATIO
            const p = -s / 3
            sun.rotation.y = s
            sun.position.y = base.sun + EXPLODE.sun * ex
            carrier.rotation.y = c
            carrier.position.y = base.carrier + EXPLODE.carrier * ex
            bolts.position.y = base.bolts + EXPLODE.bolts * ex
            carrierFrame.rotation.y = c
            for (const { pivot, y } of pivots) {
              pivot.rotation.y = p - c
              pivot.position.y = y + EXPLODE.planet * ex
            }
            if (cutApplied) {
              camera.getWorldDirection(camDir)
              camDir.y = 0
              if (camDir.lengthSq() > 1e-6) {
                camDir.normalize()
                // 카메라에서 먼 쪽 반쪽만 남긴다
                plane.setFromNormalAndCoplanarPoint(camDir, center)
              }
            }
            setReadoutRef.current(s)
            renderer.render(scene, camera)
            dirty = false
          }
          if (again && !raf && visible) raf = requestAnimationFrame(tick)
          if (!again) last = 0
        }
        const wake = () => {
          if (!raf && visible && !disposed) raf = requestAnimationFrame(tick)
        }
        oc.addEventListener('change', () => {
          dirty = true
          wake()
        })
        apiRef.current = {
          wake: () => {
            dirty = true
            wake()
          },
        }

        ro = new ResizeObserver(resize)
        ro.observe(box)
        vio = new IntersectionObserver(
          (entries) => {
            visible = entries[0]?.isIntersecting ?? false
            if (visible) {
              last = 0
              dirty = true
              wake()
            }
          },
          { threshold: 0.05 }
        )
        vio.observe(box)

        const w = box.clientWidth
        const h = box.clientHeight
        if (w && h) {
          renderer.setSize(w, h, false)
          camera.aspect = w / h
          camera.updateProjectionMatrix()
        }
        renderer.render(scene, camera)
        setReadoutRef.current(0)
        setReady(true)
      } catch (err) {
        console.warn('[GearboxViewer] 3D viewer unavailable, showing fallback image', err)
        if (!disposed) setReady(false)
      }
    }

    const io = new IntersectionObserver(
      (entries) => {
        if (started || !entries[0]?.isIntersecting) return
        started = true
        io.disconnect()
        void init()
      },
      { rootMargin: '200px' }
    )
    io.observe(fig)

    return () => {
      disposed = true
      io.disconnect()
      cleanup?.()
    }
  }, [])

  const btn =
    'border-line text-ink hover:bg-ink/5 disabled:opacity-40 aria-pressed:bg-ink aria-pressed:text-paper rounded-full border px-3 py-1 text-xs font-medium transition-colors'

  return (
    <figure ref={figRef} className="my-8 grid grid-cols-[minmax(0,1fr)]">
      <div
        ref={boxRef}
        className="relative w-full overflow-hidden"
        style={{ aspectRatio: '16 / 10' }}
      >
        <img
          src={FALLBACK_IMG}
          alt={L.alt}
          width={1080}
          height={860}
          loading="lazy"
          className={`absolute inset-0 h-full w-full object-contain transition-opacity duration-500 ${ready ? 'opacity-0' : 'opacity-100'}`}
        />
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className={`absolute inset-0 h-full w-full cursor-grab touch-none transition-opacity duration-500 active:cursor-grabbing ${ready ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
        />
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button
          type="button"
          disabled={!ready}
          className={btn}
          onClick={() => setPlaying((v) => !v)}
        >
          {playing ? L.pause : L.play}
        </button>
        <button
          type="button"
          disabled={!ready}
          className={btn}
          aria-pressed={cutaway}
          onClick={() => setCutaway((v) => !v)}
        >
          {L.cutaway}
        </button>
        <button
          type="button"
          disabled={!ready}
          className={btn}
          aria-pressed={explode}
          onClick={() => setExplode((v) => !v)}
        >
          {L.explode}
        </button>
        <span ref={readoutRef} className="text-muted ml-auto font-mono text-xs tabular-nums" />
      </div>
      <figcaption className="text-ink/75 mt-3 text-[13.5px] leading-relaxed">
        {L.caption}
      </figcaption>
    </figure>
  )
}
