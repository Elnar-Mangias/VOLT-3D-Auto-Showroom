import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { OBJLoader } from 'three/addons/loaders/OBJLoader.js'
import { MTLLoader } from 'three/addons/loaders/MTLLoader.js'

type ColorOption = { name: string; hex: string }
const colors: ColorOption[] = [
  { name: 'Electric Blue', hex: '#1677ff' },
  { name: 'Graphite', hex: '#5b6472' },
  { name: 'Pearl White', hex: '#e8edf5' },
  { name: 'Crimson', hex: '#d52d42' },
]

export default function App() {
  const mountRef = useRef<HTMLDivElement>(null)
  const modelRef = useRef<THREE.Group | null>(null)
  const [selectedColor, setSelectedColor] = useState(colors[0])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    const host = mountRef.current
    if (!host) return

    const scene = new THREE.Scene()
    scene.background = new THREE.Color('#101827')

    const camera = new THREE.PerspectiveCamera(38, host.clientWidth / host.clientHeight, 0.1, 100)
    camera.position.set(6.2, 3.6, 7.2)

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setSize(host.clientWidth, host.clientHeight)
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.25
    host.appendChild(renderer.domElement)

    scene.add(new THREE.HemisphereLight(0xdceaff, 0x263044, 2.2))
    const keyLight = new THREE.DirectionalLight(0xffffff, 3.2)
    keyLight.position.set(5, 8, 6)
    scene.add(keyLight)
    const fillLight = new THREE.DirectionalLight(0x7aaeff, 1.8)
    fillLight.position.set(-6, 3, -4)
    scene.add(fillLight)

    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(7, 80),
      new THREE.MeshStandardMaterial({ color: 0x172235, roughness: 0.78, metalness: 0.12 })
    )
    floor.rotation.x = -Math.PI / 2
    floor.position.y = -0.02
    scene.add(floor)

    const grid = new THREE.GridHelper(14, 28, 0x34465f, 0x25344a)
    grid.position.y = 0.005
    scene.add(grid)

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.06
    controls.target.set(0, 0.85, 0)
    controls.minDistance = 4
    controls.maxDistance = 13
    controls.maxPolarAngle = Math.PI * 0.48

    const manager = new THREE.LoadingManager()
    manager.onError = () => setError('Не удалось загрузить 3D-модель. Проверьте файлы в public/models/car.')
    const mtlLoader = new MTLLoader(manager)
    mtlLoader.load( import.meta.env.BASE_URL + 'models/car/sportscar.mtl', (materials) => {
      materials.preload()
      const objLoader = new OBJLoader(manager)
      objLoader.setMaterials(materials)
      objLoader.load( import.meta.env.BASE_URL + '/models/car/sportscar.obj', (object) => {
        object.position.set(0, 0, 0)
        object.scale.setScalar(1)
        scene.add(object)
        modelRef.current = object
        setLoading(false)
      }, undefined, () => {
        setLoading(false)
        setError('Ошибка OBJ. Убедитесь, что sportscar.obj находится в public/models/car.')
      })
    }, undefined, () => {
      setLoading(false)
      setError('Ошибка MTL. Убедитесь, что sportscar.mtl находится в public/models/car.')
    })

    let frame = 0
    const animate = () => {
      frame = requestAnimationFrame(animate)
      controls.update()
      renderer.render(scene, camera)
    }
    animate()

    const onResize = () => {
      if (!host) return
      camera.aspect = host.clientWidth / host.clientHeight
      camera.updateProjectionMatrix()
      renderer.setSize(host.clientWidth, host.clientHeight)
    }
    window.addEventListener('resize', onResize)

    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', onResize)
      controls.dispose()
      renderer.dispose()
      if (renderer.domElement.parentElement === host) host.removeChild(renderer.domElement)
    }
  }, [])

  useEffect(() => {
    if (!modelRef.current) return
    modelRef.current.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return
      const material = child.material
      const materials = Array.isArray(material) ? material : [material]
      materials.forEach((mat) => {
        if (mat.name.toLowerCase().includes('body')) {
          const color = new THREE.Color(selectedColor.hex)
          if ('color' in mat) (mat as THREE.MeshStandardMaterial).color.copy(color)
        }
      })
    })
  }, [selectedColor])

  const resetView = () => window.dispatchEvent(new Event('resize'))

  return (
    <main className="page">
      <header className="topbar">
        <a className="brand" href="#"><span className="brand-mark">V</span> VOLT<span className="brand-light">/MOTOR</span></a>
        <nav><a className="active" href="#catalog">Автомобили</a><a href="#details">О модели</a><a href="#contact">Контакты</a></nav>
        <button className="header-button" onClick={() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })}>Связаться с нами <span>↗</span></button>
      </header>

      <section className="hero" id="catalog">
        <div className="intro">
          <div className="eyebrow"><span className="dot" /> НОВОЕ ПОКОЛЕНИЕ СПОРТИВНЫХ АВТОМОБИЛЕЙ</div>
          <h1>Создан для<br /><em>впечатлений.</em></h1>
          <p className="lead">Откройте автомобиль со всех сторон. Изучите дизайн, выберите цвет и найдите свой идеальный ракурс в интерактивной 3D-витрине.</p>
          <div className="price-line"><div><span className="small-label">СТАРТОВАЯ ЦЕНА</span><strong>от $48 900</strong></div><span className="availability"><i /> В наличии</span></div>
          <div className="actions"><button className="primary" onClick={() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })}>Запросить предложение <span>→</span></button><button className="secondary" onClick={() => setSaved(!saved)}>{saved ? '✓ В избранном' : '♡ В избранное'}</button></div>
        </div>

        <div className="showcase">
          <div className="viewer-top"><span>ИНТЕРАКТИВНАЯ 3D-МОДЕЛЬ</span><span className="live"><i /> LIVE VIEW</span></div>
          <div className="viewer" ref={mountRef}>
            {loading && <div className="loading"><span className="spinner" />Загрузка 3D-модели…</div>}
            {error && <div className="error">{error}</div>}
            <div className="viewer-hint">↔ Перетаскивайте · Колесо мыши — масштаб</div>
            <div className="model-tag"><b>VOLT S7</b><span>SPORT COUPE / 2025</span></div>
          </div>
          <div className="viewer-bottom"><span>ЦВЕТ КУЗОВА</span><div className="swatches">{colors.map(c => <button key={c.name} title={c.name} aria-label={c.name} className={selectedColor.name === c.name ? 'swatch selected' : 'swatch'} style={{ background: c.hex }} onClick={() => setSelectedColor(c)} />)}</div><span className="color-name">{selectedColor.name}</span><button className="reset" onClick={resetView}>↺ Сбросить вид</button></div>
        </div>
      </section>

      <section className="specs" id="details">
        <div className="section-heading"><span>01 / ХАРАКТЕРИСТИКИ</span><h2>Инженерия в каждой детали.</h2></div>
        <div className="spec-grid">
          <div><span>ДВИГАТЕЛЬ</span><strong>3.0 <small>V6 TURBO</small></strong></div>
          <div><span>МОЩНОСТЬ</span><strong>420 <small>Л.С.</small></strong></div>
          <div><span>РАЗГОН 0–100</span><strong>4.2 <small>СЕК.</small></strong></div>
          <div><span>МАКС. СКОРОСТЬ</span><strong>280 <small>КМ/Ч</small></strong></div>
        </div>
      </section>

      <section className="bottom-cta" id="contact">
        <div><span className="eyebrow">ВАШ СЛЕДУЮЩИЙ ШАГ</span><h2>Готовы увидеть больше?</h2><p>Оставьте заявку, чтобы узнать подробности о VOLT S7.</p></div>
        <a href="mailto: showroom@example.com" className="primary">Запросить консультацию ↗</a>
      </section>
      <footer><span>VOLT / MOTOR</span><span>Демонстрационный 3D-шоурум · Учебный проект</span><span>© 2025</span></footer>
    </main>
  )
}
