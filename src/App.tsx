import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { Canvas } from '@react-three/fiber'
import { Environment, Html, OrbitControls, Stats } from '@react-three/drei'
import { Suspense, useRef, useState } from 'react';
import Cube from './controllers/Cube';
import type { CubeHandle } from './const/types';

function App() {
  const controlsRef = useRef<OrbitControlsImpl>(null)
  const cubeRef = useRef<CubeHandle>(null);

  const [hasMoveHistory, setHasMoveHistory] = useState(false);

  const pointerMissedHandler = () => {
    if (!controlsRef || !controlsRef.current) return;
    controlsRef.current.enabled = true;
  };

  const onScrambleClickHandler = () => {
    if(cubeRef.current?.getMoveHistory().length)
      return;
      setHasMoveHistory(true);
      cubeRef.current?.scrambleCube(20)
  }
  const onSolveClickHandler = () => {
    cubeRef.current?.solveCube();
    setHasMoveHistory(false);
  }
  

  return (
    <div className="w-full h-full">
      <div className='absolute top-5 right-5 z-100 flex gap-4'>
        <button disabled={hasMoveHistory} onClick={onScrambleClickHandler} className='bg-gray-800 hover:bg-gray-700 disabled:bg-gray-700 disabled:cursor-not-allowed font-semibold text-3xl text-white text-center tracking-wide w-40 px-4! py-2! rounded transition-colors cursor-pointer'>
          Scramble
        </button>
        <button disabled={!hasMoveHistory} onClick={onSolveClickHandler} className='bg-gray-800 hover:bg-gray-700 disabled:bg-gray-700 disabled:cursor-not-allowed font-semibold text-3xl text-white text-center tracking-wide w-40 px-4! py-2! rounded transition-colors cursor-pointer'>
          Solve
        </button>
      </div>
      <Canvas camera={{ position: [4, 5, 7] }} onPointerMissed={pointerMissedHandler} shadows>
        <OrbitControls makeDefault
          minPolarAngle={Math.PI / 3.8}
          maxPolarAngle={Math.PI / 1.4}
          minDistance={6}
          maxDistance={14}
          enablePan={false}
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
            ref={cubeRef}
            onMoveHistoryChange={setHasMoveHistory}
          />
        </Suspense>
      </Canvas>
    </div>
  )
}

export default App;