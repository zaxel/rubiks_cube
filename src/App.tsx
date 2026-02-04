import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { Canvas } from '@react-three/fiber'
import { Environment, Html, OrbitControls, Stats } from '@react-three/drei'
import { Suspense, useRef } from 'react';
import Cube from './controllers/Cube';


function App() {
  const controlsRef = useRef<OrbitControlsImpl>(null)

  const pointerMissedHandler = () => {
    if (!controlsRef || !controlsRef.current) return;
    controlsRef.current.enabled = true;
  };

  return (
    <div className="w-full h-full">
      <Canvas camera={{ position: [4, 6, 8] }} onPointerMissed={pointerMissedHandler} shadows>
        <OrbitControls makeDefault
          minPolarAngle={Math.PI / 4}
          maxPolarAngle={Math.PI / 1.4}
          ref={controlsRef}
        />
        <Environment preset="park" background blur={0.5} />
        <directionalLight
          position={[10, 15, 10]}
          intensity={1.2}
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
          shadow-camera-near={1}
          shadow-camera-far={50}
          shadow-camera-left={-30}
          shadow-camera-right={30}
          shadow-camera-top={30}
          shadow-camera-bottom={-30}
        />
        <Stats />
        <Suspense fallback={<Html center>
          <div className="text-2xl text-gray-200">
            Loading…
          </div>
        </Html>}>
          <Cube
            controlsRef={controlsRef}
          />
        </Suspense>
      </Canvas>
    </div>
  )
}

export default App;