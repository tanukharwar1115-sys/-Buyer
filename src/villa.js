import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'

/* A villa built like an architect's model. Everything is in metres.
   Four layers (grounds, living floor, bedroom floor, roof) can lift apart. */

const clamp = (n, lo = 0, hi = 1) => Math.min(Math.max(n, lo), hi)
const smooth = (n) => n * n * (3 - 2 * n)
const between = (p, a, b) => smooth(clamp((p - a) / (b - a)))

function build(scene) {
  const mat = (color, roughness = 0.85, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness, ...extra })
  const m = {
    plaster: mat('#efe8da', 0.9),
    stone: mat('#b9ae9b', 0.95),
    darkStone: mat('#57514a', 0.95),
    deck: mat('#cfc5b2', 0.9),
    timber: mat('#a8743f', 0.65),
    bronze: mat('#2a2622', 0.45, { metalness: 0.6 }),
    plinth: mat('#1d1e20', 0.6),
    gold: mat('#d8b06a', 0.28, { metalness: 1 }),
    lawn: mat('#454f36', 1),
    leaf: mat('#4f6b3c', 0.8, { side: THREE.DoubleSide }),
    trunk: mat('#8a7358', 0.95),
    fabric: mat('#f6f1e6', 1),
    linen: mat('#c9a47a', 1),
    glass: new THREE.MeshPhysicalMaterial({ color: '#b9d3d6', roughness: 0.04, metalness: 0.1, transparent: true, opacity: 0.2, envMapIntensity: 2.2, depthWrite: false }),
    glow: new THREE.MeshStandardMaterial({ color: '#ffe2b0', emissive: '#ffb85c', emissiveIntensity: 0 }),
    inside: new THREE.MeshStandardMaterial({ color: '#efe4d0', roughness: 1, emissive: '#ff9d3c', emissiveIntensity: 0 }),
    water: new THREE.MeshPhysicalMaterial({ color: '#1f9aa3', roughness: 0.08, emissive: '#0d7f8c', emissiveIntensity: 0.12, clearcoat: 1, envMapIntensity: 1.6 }),
  }
  const layers = Array.from({ length: 4 }, () => new THREE.Group())
  layers.forEach((g) => scene.add(g))
  const box = (g, material, w, h, d, x, y, z, cast = true) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material)
    mesh.position.set(x, y, z)
    mesh.castShadow = cast && !material.transparent
    mesh.receiveShadow = !material.transparent
    g.add(mesh)
    return mesh
  }
  const lights = []
  const lamp = (g, x, y, z, power, reach = 11) => {
    const light = new THREE.PointLight('#ffb066', 0, reach, 1.6)
    light.position.set(x, y, z)
    light.userData.power = power
    g.add(light)
    lights.push(light)
  }

  // Grounds
  const [grounds, living, bedrooms, roof] = layers
  box(grounds, m.plinth, 28, 0.9, 23, 0, -0.5, 0.6)
  box(grounds, m.gold, 28.12, 0.07, 23.12, 0, -0.14, 0.6, false)
  box(grounds, m.lawn, 27.4, 0.12, 22.4, 0, 0, 0.6)
  // Pool terrace, laid around the water
  const pool = { x: -1.4, z: 7.2, w: 13, d: 4 }
  box(grounds, m.deck, 21, 0.26, 3.6, -0.2, 0.12, 3.4)
  box(grounds, m.deck, 21, 0.26, 1.2, -0.2, 0.12, 9.8)
  box(grounds, m.deck, 2.8, 0.26, 4, -9.3, 0.12, 7.2)
  box(grounds, m.deck, 5.2, 0.26, 4, 7.7, 0.12, 7.2)
  const water = new THREE.Mesh(new THREE.PlaneGeometry(pool.w, pool.d, 52, 16), m.water)
  water.rotation.x = -Math.PI / 2
  water.position.set(pool.x, 0.16, pool.z)
  water.receiveShadow = true
  grounds.add(water)
  for (let i = 0; i < 3; i++) box(grounds, m.stone, 1.5, 0.07, 0.8, 4.2 - i * 1.15 + 5.6, 0.16, 11 - i * 0.02, false)
  for (const x of [6.4, 8, 9.6]) {
    box(grounds, m.timber, 0.75, 0.16, 2, x, 0.42, 7.4)
    box(grounds, m.fabric, 0.7, 0.14, 1.9, x, 0.56, 7.4)
    const back = box(grounds, m.fabric, 0.7, 0.14, 0.8, x, 0.82, 6.3)
    back.rotation.x = 0.85
  }
  const shade = new THREE.Mesh(new THREE.ConeGeometry(1.7, 0.55, 8), m.fabric)
  shade.position.set(8.8, 3, 6.7)
  shade.castShadow = true
  grounds.add(shade)
  box(grounds, m.bronze, 0.07, 2.9, 0.07, 8.8, 1.5, 6.7)
  // Entrance path and drive
  for (let i = 0; i < 4; i++) box(grounds, m.stone, 1.5, 0.08, 0.7, 11.9, 0.1, 8.6 - i * 1.15, false)
  box(grounds, m.stone, 4.6, 0.09, 4.2, 9.2, 0.07, 3.4, false)

  const frond = new THREE.Shape()
  frond.moveTo(0, 0)
  frond.quadraticCurveTo(0.9, 0.34, 2.3, 0)
  frond.quadraticCurveTo(0.9, -0.34, 0, 0)
  const leaf = new THREE.ShapeGeometry(frond, 8)
  const position = leaf.attributes.position
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i)
    position.setZ(i, 0.42 * Math.sin((x / 2.3) * 1.9) - 0.3 * x - Math.abs(position.getY(i)) * 0.5)
  }
  leaf.computeVertexNormals()
  const palms = []
  const palm = (x, z, height, turn) => {
    const tree = new THREE.Group()
    const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(), new THREE.Vector3(0.1, height * 0.6, 0), new THREE.Vector3(height * 0.13, height, 0))
    const trunk = new THREE.Mesh(new THREE.TubeGeometry(curve, 10, 0.11, 7), m.trunk)
    trunk.castShadow = true
    tree.add(trunk)
    const crown = new THREE.Group()
    crown.position.set(height * 0.13, height, 0)
    for (let i = 0; i < 11; i++) {
      const blade = new THREE.Mesh(leaf, m.leaf)
      blade.rotation.set(-Math.PI / 2, 0, 0)
      const arm = new THREE.Group()
      arm.rotation.set(0, (i / 11) * Math.PI * 2, i % 2 ? 0.28 : -0.12)
      arm.add(blade)
      blade.castShadow = true
      crown.add(arm)
    }
    tree.add(crown)
    tree.position.set(x, 0, z)
    tree.rotation.y = turn
    grounds.add(tree)
    palms.push(crown)
  }
  palm(-11.6, 3.2, 6.6, 0.4)
  palm(-12.3, 8.8, 5.2, 2.4)
  palm(-10.8, -5.6, 7.6, 3.5)
  palm(12.2, 10.6, 5.8, 1.2)
  palm(12.6, -2.6, 7, 5)
  palm(9.8, -9, 6.4, 2)
  const bush = new THREE.IcosahedronGeometry(0.6, 1)
  for (const [x, z, s] of [[-9.8, 0.6, 1.2], [-9.2, -1.6, 1], [-9.9, -3.4, 1.35], [-12.4, 5.8, 1.1], [12.6, 1.4, 1.2], [12.2, 5.6, 0.9], [-8.6, 11, 0.8], [-4, 11.2, 0.65], [0.4, 11.2, 0.75], [4, 11.1, 0.6], [-6, -9, 1.3], [-1, -9.3, 1.1], [4, -9.1, 1.3]]) {
    const shrub = new THREE.Mesh(bush, m.leaf)
    shrub.position.set(x, 0.3 * s, z)
    shrub.scale.set(s, s * 0.8, s)
    shrub.castShadow = shrub.receiveShadow = true
    grounds.add(shrub)
  }

  // Living floor
  box(living, m.deck, 14, 0.3, 8.6, 0, 0.22, -2.6)
  box(living, m.plaster, 13.6, 3, 0.25, 0, 1.85, -6.7)
  box(living, m.inside, 13.2, 2.9, 0.04, 0, 1.85, -6.54, false)
  box(living, m.darkStone, 0.45, 3, 8.4, -6.8, 1.85, -2.6)
  box(living, m.plaster, 0.25, 3, 5, 6.6, 1.85, -4.2)
  box(living, m.darkStone, 2.4, 3, 0.4, 1.9, 1.85, -3.6)
  for (let i = 0; i < 7; i++) {
    const x = -5.6 + i * 1.95
    box(living, m.glass, 1.9, 2.85, 0.05, x, 1.82, 0.5)
    box(living, m.bronze, 0.07, 2.95, 0.12, x - 0.97, 1.83, 0.5)
  }
  box(living, m.bronze, 0.07, 2.95, 0.12, 7, 1.83, 0.5)
  for (const x of [-6.2, 4.2]) box(living, m.plaster, 0.28, 3, 0.28, x, 1.85, 1.5)
  box(living, m.linen, 3.6, 0.5, 1.1, -3.6, 0.65, -2.2)
  box(living, m.linen, 3.6, 0.6, 0.3, -3.6, 1.1, -2.75)
  box(living, m.linen, 1.1, 0.5, 2, -5.1, 0.65, -0.9)
  box(living, m.timber, 1.6, 0.25, 0.9, -3.2, 0.55, -0.7)
  box(living, m.timber, 2.8, 0.1, 1.1, 4.4, 1.1, -1.6)
  for (const x of [3.5, 4.4, 5.3]) for (const z of [-2.5, -0.7]) box(living, m.fabric, 0.5, 0.75, 0.5, x, 0.75, z)
  box(living, m.plaster, 3, 1, 0.9, 4.2, 0.87, -4.6)
  for (const x of [3.6, 4.4, 5.2]) {
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 12), m.glow)
    bulb.position.set(x, 2.35, -1.6)
    living.add(bulb)
  }
  // Garage wing, clad in timber, with a terrace on top
  box(living, m.plaster, 4.4, 2.6, 6, 9, 1.5, -3.6)
  box(living, m.stone, 4.8, 0.22, 6.5, 9, 2.9, -3.5)
  for (let i = 0; i < 17; i++) box(living, m.timber, 0.14, 2.5, 0.12, 6.98 + i * 0.253, 1.45, -0.5)
  lamp(living, -3.4, 2.4, -1.6, 34)
  lamp(living, 4.2, 2.4, -2, 30)
  lamp(living, 9, 1.6, 1.2, 9, 6)

  // Bedroom floor, pushed forward over the terrace
  const bx = -1.3
  box(bedrooms, m.plaster, 12.8, 0.34, 9.6, bx, 3.52, -1.8)
  box(bedrooms, m.plaster, 0.34, 2.9, 9.4, bx - 6.23, 5.1, -1.8)
  box(bedrooms, m.plaster, 0.34, 2.9, 9.4, bx + 6.23, 5.1, -1.8)
  box(bedrooms, m.plaster, 12.2, 2.9, 0.25, bx, 5.1, -6.4)
  box(bedrooms, m.inside, 12, 2.8, 0.04, bx, 5.1, -6.25, false)
  for (const x of [-1.9, 2.1]) box(bedrooms, m.plaster, 0.18, 2.85, 6.6, bx + x, 5.1, -3)
  for (let i = 0; i < 4; i++) {
    box(bedrooms, m.glass, 2, 2.8, 0.05, bx - 5 + i * 2.05, 5.08, 0.7)
    box(bedrooms, m.bronze, 0.07, 2.85, 0.1, bx - 6 + i * 2.05, 5.08, 0.7)
  }
  for (let i = 0; i < 15; i++) box(bedrooms, m.timber, 0.13, 2.8, 0.2, bx + 2.3 + i * 0.262, 5.08, 0.85)
  box(bedrooms, m.glass, 12, 0.95, 0.05, bx, 4.18, 2.85)
  box(bedrooms, m.bronze, 12, 0.05, 0.09, bx, 4.67, 2.85)
  for (const x of [-4.1, 0.1, 4.1]) {
    box(bedrooms, m.timber, 2.1, 0.35, 2.4, bx + x, 3.9, -4.6)
    box(bedrooms, m.fabric, 2, 0.28, 2.2, bx + x, 4.2, -4.5)
    box(bedrooms, m.linen, 2.02, 0.1, 1, bx + x, 4.36, -3.9)
    box(bedrooms, m.timber, 2.3, 1.1, 0.14, bx + x, 4.4, -5.9)
  }
  for (const x of [-5.4, -2.6, 1.6, 5.4]) {
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 12), m.glow)
    bulb.position.set(bx + x, 4.75, -5.5)
    bedrooms.add(bulb)
  }
  lamp(bedrooms, bx - 4, 5.9, -2, 26, 8)
  lamp(bedrooms, bx + 0.1, 5.9, -2, 24, 8)
  lamp(bedrooms, bx + 4, 5.9, -2, 24, 8)

  // Roof terrace
  box(roof, m.plaster, 13.6, 0.36, 10.4, bx, 6.74, -1.7)
  box(roof, m.deck, 12.4, 0.06, 9.2, bx, 6.95, -1.7, false)
  for (const [w, d, x, z] of [[13.6, 0.16, 0, 3.4], [13.6, 0.16, 0, -6.8], [0.16, 10.4, -6.72, -1.7], [0.16, 10.4, 6.72, -1.7]]) box(roof, m.plaster, w, 0.3, d, bx + x, 7.04, z)
  box(roof, m.plaster, 3, 2.2, 2.6, bx + 4, 8, -4.6)
  box(roof, m.plaster, 3.6, 0.2, 3.2, bx + 4, 9.2, -4.6)
  box(roof, m.glass, 1.6, 1.9, 0.05, bx + 4, 7.95, -3.27)
  for (const x of [-5.6, -0.8]) for (const z of [-4.6, 0.4]) box(roof, m.bronze, 0.14, 2.5, 0.14, bx + x, 8.2, z)
  for (const z of [-4.6, 0.4]) box(roof, m.bronze, 5, 0.14, 0.14, bx - 3.2, 9.5, z)
  for (let i = 0; i < 17; i++) box(roof, m.timber, 0.1, 0.18, 5.4, bx - 5.6 + i * 0.3, 9.66, -2.1)
  box(roof, m.fabric, 3.2, 0.45, 0.95, bx - 3.2, 7.25, -3.7)
  box(roof, m.fabric, 0.95, 0.45, 2.4, bx - 4.9, 7.25, -2)
  box(roof, m.timber, 1.3, 0.28, 0.8, bx - 3, 7.15, -1.9)
  for (const [x, z] of [[0.9, 2.4], [5.9, 2.4], [5.9, -0.4]]) {
    box(roof, m.darkStone, 0.6, 0.5, 0.6, bx + x, 7.2, z)
    const shrub = new THREE.Mesh(bush, m.leaf)
    shrub.position.set(bx + x, 7.75, z)
    shrub.scale.setScalar(0.75)
    shrub.castShadow = true
    roof.add(shrub)
  }
  lamp(roof, bx - 3.2, 8.9, -2, 12, 7)

  const poolLight = new THREE.PointLight('#39d6de', 0, 12, 1.5)
  poolLight.position.set(pool.x, 0.9, pool.z)
  grounds.add(poolLight)
  return { layers, lights, materials: m, water, palms, poolLight }
}

/* Camera positions along the scroll: yaw and pitch in degrees. */
const shots = [
  { p: 0, yaw: -34, pitch: 15, dist: 47, y: 3.9 },
  { p: 0.4, yaw: 24, pitch: 19, dist: 55, y: 9.4 },
  { p: 0.6, yaw: 44, pitch: 21, dist: 55, y: 9.4 },
  { p: 1, yaw: -16, pitch: 7.5, dist: 36, y: 4 },
]

// Points that the floor labels attach to, one per layer.
const anchors = [new THREE.Vector3(0, 0.4, 5.6), new THREE.Vector3(6.9, 1.8, 0.5), new THREE.Vector3(5, 5, 0.8), new THREE.Vector3(5.4, 7, 3.2)]
const LIFT = [0, 2.2, 5.6, 9.2]

export function createVilla(canvas, { still = false, onLabels } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 768 ? 1.5 : 1.75))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFShadowMap
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  const scene = new THREE.Scene()
  const pmrem = new THREE.PMREMGenerator(renderer)
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
  const camera = new THREE.PerspectiveCamera(28, 1, 1, 160)
  const parts = build(scene)

  const sky = new THREE.HemisphereLight('#fff3df', '#4b4236', 1)
  const sun = new THREE.DirectionalLight('#ffe3bd', 3)
  sun.castShadow = true
  sun.shadow.mapSize.setScalar(2048)
  sun.shadow.bias = -0.0004
  sun.shadow.normalBias = 0.04
  Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 24, bottom: -18, near: 5, far: 80 })
  scene.add(sky, sun)

  const state = { target: 0, progress: 0, assembled: still ? 1 : 0, assembling: still, spin: 0, spinTarget: 0, time: 0 }
  const day = new THREE.Color('#ffe3bd')
  const dusk = new THREE.Color('#6f86c9')
  const look = new THREE.Vector3()
  const point = new THREE.Vector3()
  let width = 0
  let height = 0

  function resize() {
    width = canvas.clientWidth
    height = canvas.clientHeight
    if (!width || !height) return
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    camera.updateProjectionMatrix()
  }

  function pose(dt) {
    const p = state.progress
    const i = Math.max(shots.findIndex((s) => s.p >= p), 1)
    const [a, b] = [shots[i - 1], shots[i]]
    const k = smooth(clamp((p - a.p) / (b.p - a.p)))
    const mix = (key) => a[key] + (b[key] - a[key]) * k
    const tall = width < height
    const yaw = THREE.MathUtils.degToRad(mix('yaw') + state.spin + Math.sin(state.time * 0.22) * 3)
    const pitch = THREE.MathUtils.degToRad(mix('pitch'))
    // Narrow screens need more distance to fit the plot; wide ones seat it right of the text.
    const dist = mix('dist') * (tall ? clamp(1.05 / camera.aspect, 1, 2.1) : clamp(1.62 / camera.aspect, 0.92, 1.5))
    look.set(0, mix('y'), 0.6)
    camera.position.set(look.x + Math.sin(yaw) * Math.cos(pitch) * dist, look.y + Math.sin(pitch) * dist, look.z + Math.cos(yaw) * Math.cos(pitch) * dist)
    camera.lookAt(look)
    if (tall) camera.setViewOffset(width, height, 0, height * 0.17, width, height)
    else camera.setViewOffset(width, height, -width * 0.2, 0, width, height)

    // Layers lift apart in the middle of the scroll
    const apart = between(p, 0.14, 0.38) * (1 - between(p, 0.62, 0.84))
    parts.layers.forEach((g, n) => {
      const land = 1 - (1 - clamp(state.assembled * 1.9 - n * 0.3)) ** 4
      g.position.y = LIFT[n] * apart + (1 - land) * (n ? 9 + n * 3 : -3)
      g.visible = land > 0.01
      g.scale.setScalar(n ? 1 : 0.9 + 0.1 * land)
    })

    // Afternoon to evening
    const night = between(p, 0.6, 0.92)
    const warm = 0.22 + night * 0.78
    sun.color.copy(day).lerp(dusk, night)
    sun.intensity = 3.1 - night * 2.45
    sun.position.set(-17 + night * 8, 26 - night * 6, 19)
    sky.intensity = 0.62 - night * 0.42
    scene.environmentIntensity = 0.42 - night * 0.27
    renderer.toneMappingExposure = 0.94 + night * 0.2
    parts.lights.forEach((l) => (l.intensity = l.userData.power * warm))
    parts.materials.glow.emissiveIntensity = 0.6 + night * 3.4
    parts.materials.inside.emissiveIntensity = 0.05 + night * 0.42
    parts.materials.water.emissiveIntensity = 0.12 + night * 0.95
    parts.poolLight.intensity = night * 9

    if (dt) {
      const v = parts.water.geometry.attributes.position
      for (let n = 0; n < v.count; n++) {
        const x = v.getX(n)
        const y = v.getY(n)
        v.setZ(n, Math.sin(x * 1.7 + state.time * 1.3) * 0.018 + Math.sin(y * 3.1 - state.time * 1.7 + x * 0.6) * 0.016)
      }
      v.needsUpdate = true
      parts.water.geometry.computeVertexNormals()
      parts.palms.forEach((c, n) => {
        c.rotation.z = Math.sin(state.time * 0.9 + n) * 0.035
        c.rotation.x = Math.cos(state.time * 0.7 + n * 2) * 0.03
      })
    }

    if (onLabels) {
      camera.updateMatrixWorld()
      onLabels(
        anchors.map((anchor, n) => {
          point.copy(anchor)
          point.y += parts.layers[n].position.y
          point.project(camera)
          return [((point.x + 1) / 2) * width, ((1 - point.y) / 2) * height]
        }),
        between(p, 0.3, 0.38) * (1 - between(p, 0.6, 0.66)),
      )
    }
  }

  let frame = 0
  let last = 0
  function tick(now) {
    frame = requestAnimationFrame(tick)
    const dt = Math.min((now - last) / 1000, 0.05)
    last = now
    state.time += dt
    if (state.assembling) state.assembled = Math.min(state.assembled + dt / 2.6, 1)
    state.progress += (state.target - state.progress) * Math.min(dt * 5, 1)
    state.spin += (state.spinTarget - state.spin) * Math.min(dt * 6, 1)
    pose(dt)
    renderer.render(scene, camera)
  }

  resize()
  const observer = new ResizeObserver(() => {
    resize()
    pose(0)
    renderer.render(scene, camera)
  })
  observer.observe(canvas)

  return {
    assemble: () => (state.assembling = true),
    scrub: (p) => (state.target = p),
    turn: (degrees) => (state.spinTarget += degrees),
    play() {
      cancelAnimationFrame(frame)
      last = performance.now()
      frame = requestAnimationFrame(tick)
    },
    pause: () => cancelAnimationFrame(frame),
    dispose() {
      cancelAnimationFrame(frame)
      observer.disconnect()
      scene.traverse((o) => o.geometry?.dispose())
      Object.values(parts.materials).forEach((x) => x.dispose())
      scene.environment.dispose()
      pmrem.dispose()
      renderer.dispose()
    },
  }
}
