import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { Canvas } from '@react-three/fiber'
import { ContactShadows, Environment, Html, OrbitControls } from '@react-three/drei'
import { Suspense, useEffect, useRef, useState } from 'react';
import Cube from './controllers/Cube';
import type { CubeHandle } from './const/types';
import Confetti from 'react-confetti'
import CameraController from './controllers/CameraController';

function App() {
  const controlsRef = useRef<OrbitControlsImpl>(null)
  const cubeRef = useRef<CubeHandle>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const [hasMoveHistory, setHasMoveHistory] = useState(false);
  const [isSolved, setIsSolved] = useState(false);
  const [size, setSize] = useState({ height: 600, width: 800 });


  useEffect(() => {
    if (!containerRef.current) return;

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        setSize({ width, height });
      }
    });

    resizeObserver.observe(containerRef.current);

    return () => resizeObserver.disconnect();
  }, []);

  useEffect(() => {
    const canvas = document.querySelector('canvas');
    if (!canvas) return;

    const preventTouch = (e: TouchEvent) => {
      e.preventDefault();
    };

    // Prevent all default touch behaviors on the canvas
    canvas.addEventListener('touchstart', preventTouch, { passive: false });
    canvas.addEventListener('touchmove', preventTouch, { passive: false });
    canvas.addEventListener('touchend', preventTouch, { passive: false });

    return () => {
      canvas.removeEventListener('touchstart', preventTouch);
      canvas.removeEventListener('touchmove', preventTouch);
      canvas.removeEventListener('touchend', preventTouch);
    };
  }, []);



  const pointerMissedHandler = () => {
    if (!controlsRef || !controlsRef.current) return;
    controlsRef.current.enabled = true;
  };

  const onScrambleClickHandler = () => {
    if (cubeRef.current?.getMoveHistory().length)
      return;
    setHasMoveHistory(true);
    cubeRef.current?.scrambleCube(20)
  }
  const onSolveClickHandler = () => {
    cubeRef.current?.solveCube();
    setHasMoveHistory(false);
  }

  const handleCubeSolved = () => {
    setIsSolved(true);
  };


  return (
    <div className="w-full h-full" ref={containerRef} >
      <Confetti
        width={size.width}
        height={size.height}
        numberOfPieces={isSolved ? 2000 : 0}
        recycle={false}
        onConfettiComplete={(confetti) => {
          setIsSolved(false);
          confetti?.reset();
        }}
      />
      <div className='absolute top-5 right-5 z-100 flex gap-4'>
        <button disabled={hasMoveHistory} onClick={onScrambleClickHandler} className='bg-gray-800 hover:bg-gray-700 disabled:bg-gray-700 disabled:cursor-not-allowed font-semibold text-3xl text-white text-center tracking-wide w-40 px-4! py-2! rounded transition-colors cursor-pointer'>
          Scramble
        </button>
        <button disabled={!hasMoveHistory} onClick={onSolveClickHandler} className='bg-gray-800 hover:bg-gray-700 disabled:bg-gray-700 disabled:cursor-not-allowed font-semibold text-3xl text-white text-center tracking-wide w-40 px-4! py-2! rounded transition-colors cursor-pointer'>
          Solve
        </button>
      </div>
      <Canvas 
        camera={{ position: [4, 5, 7] }} 
        onPointerMissed={pointerMissedHandler} 
        shadows
        gl={{ preserveDrawingBuffer: true }}
        style={{ touchAction: 'none', userSelect: 'none' }}
      >
        <CameraController width={size.width} />
        <OrbitControls makeDefault
          minPolarAngle={Math.PI / 3.8}
          maxPolarAngle={Math.PI / 1.4}
          minDistance={6}
          maxDistance={14}
          enablePan={false}
          enableDamping={true}
          dampingFactor={0.2}
          ref={controlsRef}
        />
        {/* <Environment preset="park" background blur={0.5} /> */}
        <Environment preset="apartment" background blur={0.3} />
        <ContactShadows position-y={-6} opacity={0.4} blur={2} />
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
        {/* <Stats /> */}
        <Suspense fallback={<Html center>
          <div className="text-2xl text-gray-200">
            Loading…
          </div>
        </Html>}>
          <Cube
            controlsRef={controlsRef}
            ref={cubeRef}
            onMoveHistoryChange={setHasMoveHistory}
            onSolved={handleCubeSolved}
          />
        </Suspense>
      </Canvas>
    </div>
  )
}

export default App;