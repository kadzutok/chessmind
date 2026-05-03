'use client'

import React, { Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import { useGLTF, OrbitControls, PerspectiveCamera, Float, ContactShadows, Environment, PresentationControls } from '@react-three/drei'

function Model({ url }: { url: string }) {
  const { scene } = useGLTF(url)
  // Lowered further for perfect framing
  return <primitive object={scene} scale={0.24} position={[-0.2, -0.9, 0]} />
}

export function ChessMindHero3D() {
  return (
    <div className="w-full h-[550px] relative overflow-hidden">
      <Canvas 
        dpr={[1, 2]} 
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        onCreated={({ gl }) => {
          gl.setClearColor(0x000000, 0)
        }}
      >
        <PerspectiveCamera makeDefault position={[0, 0, 5]} fov={35} />
        
        <ambientLight intensity={0.3} />
        <spotLight position={[10, 15, 10]} angle={0.25} penumbra={1} intensity={1.0} />
        
        <Environment preset="studio" />

        <Suspense fallback={null}>
          <PresentationControls
            global
            snap
            rotation={[0, 0.3, 0]}
            polar={[-Math.PI / 4, Math.PI / 4]}
            azimuth={[-Math.PI / 4, Math.PI / 4]}
          >
            <Float speed={1.5} rotationIntensity={0.2} floatIntensity={0.5}>
              <Model url="/hero-chess.gltf" />
            </Float>
          </PresentationControls>
        </Suspense>


        <OrbitControls 
          enableZoom={false} 
          enablePan={false} 
          autoRotate 
          autoRotateSpeed={0.5}
        />
      </Canvas>
      
    </div>
  )
}
