import { useMemo, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Float, Sparkles } from '@react-three/drei'
import * as THREE from 'three'

type Stage = 'intro' | 'wish' | 'memory'

function Cake() {
  const group = useRef<THREE.Group>(null!)
  const flame = useRef<THREE.Mesh>(null!)
  useFrame(({ clock, pointer }) => {
    const t = clock.getElapsedTime()
    group.current.rotation.y = Math.sin(t * .22) * .12 + pointer.x * .08
    group.current.rotation.x = -pointer.y * .035
    if (flame.current) {
      const pulse = 1 + Math.sin(t * 11) * .09
      flame.current.scale.set(.8 * pulse, 1.15 * pulse, .8 * pulse)
    }
  })
  return <group ref={group} position={[0, -.45, 0]}>
    <mesh position={[0, -.55, 0]} castShadow><cylinderGeometry args={[1.35, 1.48, .62, 96]} /><meshStandardMaterial color="#24100b" roughness={.28} metalness={.22} /></mesh>
    <mesh position={[0, -.17, 0]} castShadow><cylinderGeometry args={[1.37, 1.37, .12, 96]} /><meshStandardMaterial color="#b8793f" metalness={.62} roughness={.24} /></mesh>
    <mesh position={[0, .04, 0]} castShadow><cylinderGeometry args={[1.08, 1.18, .42, 96]} /><meshStandardMaterial color="#f0d6b0" roughness={.32} /></mesh>
    <mesh position={[0, .27, 0]} castShadow><cylinderGeometry args={[1.1, 1.1, .08, 96]} /><meshStandardMaterial color="#c58a50" metalness={.45} roughness={.28} /></mesh>
    {[-.48, -.16, .16, .48].map((x, i) => <group key={i} position={[x, .58, 0]}>
      <mesh position={[0, .16, 0]}><cylinderGeometry args={[.025, .025, .32, 12]} /><meshStandardMaterial color="#e9d3a9" /></mesh>
      <mesh ref={i === 1 ? flame : undefined} position={[0, .37, 0]}><sphereGeometry args={[.055, 16, 16]} /><meshBasicMaterial color="#ffbd62" /></mesh>
      <pointLight position={[0, .42, .08]} color="#ff9b45" intensity={1.2} distance={2.2} />
    </group>)}
  </group>
}

function Atmosphere() {
  const points = useMemo(() => Array.from({ length: 420 }, () => ({
    position: [(Math.random() - .5) * 13, (Math.random() - .5) * 8, (Math.random() - .5) * 7] as [number, number, number],
    scale: Math.random() * 2.2 + .3
  })), [])
  return <><Sparkles count={180} scale={[12, 7, 7]} size={2.1} speed={.22} opacity={.58} color="#dba66d" />
    <points><bufferGeometry><bufferAttribute attach="attributes-position" args={[new Float32Array(points.flatMap(p => p.position)), 3]} /></bufferGeometry><pointsMaterial color="#b77b48" size={.018} transparent opacity={.65} /></points>
  </>
}

function Experience() {
  const [stage, setStage] = useState<Stage>('intro')
  const [soundOn, setSoundOn] = useState(false)
  const [blowing, setBlowing] = useState(false)
  const audioRef = useRef<AudioContext | null>(null)
  const startMic = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const context = new AudioContext()
      const source = context.createMediaStreamSource(stream)
      const analyser = context.createAnalyser()
      analyser.fftSize = 512
      source.connect(analyser)
      const data = new Uint8Array(analyser.frequencyBinCount)
      audioRef.current = context
      setBlowing(true)
      const detect = () => {
        analyser.getByteFrequencyData(data)
        const low = data.slice(0, 30).reduce((a, b) => a + b, 0) / 30
        if (low > 34) { stream.getTracks().forEach(t => t.stop()); context.close(); setBlowing(false); setStage('memory'); return }
        requestAnimationFrame(detect)
      }
      detect()
    } catch { setStage('memory') }
  }
  return <main className="experience">
    <div className="grain" />
    <Canvas camera={{ position: [0, 1.1, 6.5], fov: 38 }} dpr={[1, 1.8]} gl={{ antialias: true, alpha: true }}>
      <ambientLight intensity={.55} />
      <spotLight position={[3, 6, 5]} intensity={95} angle={.42} penumbra={1} color="#ffc17c" />
      <pointLight position={[-4, 1, -2]} intensity={16} color="#8d3c1d" />
      <Atmosphere />
      {stage !== 'memory' && <Float speed={.65} rotationIntensity={.12} floatIntensity={.22}><Cake /></Float>}
    </Canvas>
    <header className="wordmark">A WISH <i>IN THE</i> UNIVERSE</header>
    <section className="copy">
      {stage === 'intro' && <><p className="eyebrow">A SMALL UNIVERSE, JUST FOR YOU</p><h1>Make a<br/><em>wish.</em></h1><p className="sub">Some moments deserve their own little universe.</p><button onClick={() => setStage('wish')}>ENTER THIS MOMENT <span>↗</span></button></>}
      {stage === 'wish' && <><p className="eyebrow">ONE LITTLE WISH</p><h1>Close your eyes.<br/><em>Make a wish.</em></h1><p className="sub">When you're ready, blow out the candles.</p><button onClick={startMic}>{blowing ? 'LISTENING… BLOW GENTLY' : 'ENABLE MICROPHONE & BLOW'} <span>↗</span></button><button className="text-button" onClick={() => setStage('memory')}>OR TAP TO BLOW THEM OUT</button></>}
      {stage === 'memory' && <><p className="eyebrow">MY FAVORITE UNIVERSE</p><h1>Everywhere<br/><em>with you.</em></h1><p className="sub">The best part of this universe is the one I get to share with you.</p><div className="photo-placeholder">YOUR PHOTO WILL APPEAR HERE</div><p className="signature">Happy Birthday, my love.</p></>}
    </section>
    <button className="sound" onClick={() => setSoundOn(!soundOn)} aria-label="Toggle sound">{soundOn ? 'SOUND ON' : 'SOUND OFF'} <span className="sound-dot" /></button>
    <div className="corner">MADE OF LIGHT · MADE FOR YOU</div>
  </main>
}

export default function App() { return <Experience /> }
