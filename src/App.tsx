import { Canvas, useFrame } from '@react-three/fiber'
import { Environment, Html, OrbitControls } from '@react-three/drei'
import { Suspense, useMemo } from 'react';
import Cubie from './components/Cubie';
import { xor } from 'three/tsl';




function App() {
  const dim = 3;
  const cubieWidth = 2;


 


  const pointerMissedHandler = () => {
    console.log('missed click on canvas.')
  }

  const cubies = useMemo(() => {
    const offset = (dim - 1) / 2;

    return Array.from({ length: dim }, (_, x) =>
      Array.from({ length: dim }, (_, y) =>
        Array.from({ length: dim }, (_, z) => (
          <Cubie
            width={cubieWidth}
            key={`${x}-${y}-${z}`}
            pos={[(x - offset)*cubieWidth, (y - offset)*cubieWidth, (z - offset)*cubieWidth]}
          />
        ))
      )
    ).flat(dim-1);
  }, [dim]);

  return (
    <div className="w-full h-full">
      <Canvas camera={{ position: [4, 8, 12] }} onPointerMissed={pointerMissedHandler} shadows>
        <OrbitControls makeDefault
          minPolarAngle={Math.PI / 6}
        // maxPolarAngle={Math.PI / 2.05}
        // enablePan={false}
        // maxDistance={35}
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
        <Suspense fallback={<Html center>
          <div className="text-2xl text-gray-200">
            Loading…
          </div>
        </Html>}>
          {cubies}
          //
        </Suspense>
        {/* <Stats /> */}
      </Canvas>
    </div>
  )
}

export default App;