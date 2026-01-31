import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber'
import { Environment, Html, OrbitControls } from '@react-three/drei'
import { Suspense, useMemo, useRef, useState } from 'react';
import Cubie from './components/Cubie';




function App() {
  const dim = 3;
  const cubieWidth = 2;

  const [rotateGroup, setRotateGroup] = useState<[number, number, number] | null>(null);

  const draggingAxis = useRef<"x" | "y" | "z" | null>(null);
  const dragDeltaRef = useRef<[number, number]>([0, 0]);
  const sliceGroupsRef = useRef<{ [key: string]: THREE.Group }>({});
  const cubieRefsRef = useRef<{ [key: string]: THREE.Group }>({});
  const hasReparented = useRef(false);
  const controlsRef = useRef<any>(null);

  const setDraggingAxis = (axis: "x" | "y" | "z" | null) => {
    draggingAxis.current = axis;
    
    // When axis is determined, reparent ALL cubies in the slice
    if (axis && rotateGroup && !hasReparented.current) {
      const sliceKey = `${axis}-${rotateGroup[axis === 'x' ? 0 : axis === 'y' ? 1 : 2]}`;
      const sliceGroup = sliceGroupsRef.current[sliceKey];
      
      if (!sliceGroup) {
        console.error('Slice group not found:', sliceKey);
        return;
      }

      // Reparent all cubies in this slice
      Object.entries(cubieRefsRef.current).forEach(([key, cubieGroup]) => {
        const [cx, cy, cz] = key.split('-').map(Number);
        const shouldRotate =
          (axis === "x" && cx === rotateGroup[0]) ||
          (axis === "y" && cy === rotateGroup[1]) ||
          (axis === "z" && cz === rotateGroup[2]);

        if (shouldRotate && cubieGroup.parent) {
          // Store original parent on the cubie
          (cubieGroup as any).originalParent = cubieGroup.parent;
          
          // Get world transform
          const worldPos = new THREE.Vector3();
          const worldQuat = new THREE.Quaternion();
          const worldScale = new THREE.Vector3();
          cubieGroup.getWorldPosition(worldPos);
          cubieGroup.getWorldQuaternion(worldQuat);
          cubieGroup.getWorldScale(worldScale);

          // Reparent to slice group
          sliceGroup.add(cubieGroup);

          // Restore world transform
          cubieGroup.position.copy(sliceGroup.worldToLocal(worldPos));
          cubieGroup.quaternion.copy(worldQuat);
          cubieGroup.scale.copy(worldScale);
        }
      });
      
      hasReparented.current = true;
    }
  };

  const setDragDelta = (d: [number, number]) => {
    dragDeltaRef.current = d;
  };

  console.log(cubieRefsRef.current)

          
  const setCubieRefsRef = (key: string, val: THREE.Group) => {
    cubieRefsRef.current[key] = val;
  }
  const deleteCubieRefsRef = (key: string ) => {
    delete cubieRefsRef.current[key];
  }


  const pointerMissedHandler = () => {
    controlsRef.current.enabled = true;
  };

  // Reset function for pointer up
  const resetRotation = () => {
    if (!rotateGroup || !draggingAxis.current) return;

    const sliceKey = `${draggingAxis.current}-${rotateGroup[draggingAxis.current === 'x' ? 0 : draggingAxis.current === 'y' ? 1 : 2]}`;
    const sliceGroup = sliceGroupsRef.current[sliceKey];

    if (sliceGroup) {
      // Move all cubies back to original parents
      [...sliceGroup.children].forEach((child) => {
        const originalParent = (child as any).originalParent;
        if (originalParent) {
          const worldPos = new THREE.Vector3();
          const worldQuat = new THREE.Quaternion();
          child.getWorldPosition(worldPos);
          child.getWorldQuaternion(worldQuat);

          originalParent.add(child);

          child.position.copy(originalParent.worldToLocal(worldPos));
          (child as THREE.Group).quaternion.copy(worldQuat);

          delete (child as any).originalParent;
        }
      });

      // Reset slice rotation
      sliceGroup.rotation.set(0, 0, 0);
    }

    hasReparented.current = false;
  };

  const offset = (dim - 1) / 2;

  const cubies = Array.from({ length: dim }, (_, x) =>
    Array.from({ length: dim }, (_, y) =>
      Array.from({ length: dim }, (_, z) => (
        <Cubie
          draggingAxis={draggingAxis}
          setDraggingAxis={setDraggingAxis}
          dragDeltaRef={dragDeltaRef}
          setDragDelta={setDragDelta}
          sliceGroupsRef={sliceGroupsRef}
          cubieRefsRef={cubieRefsRef}
          setCubieRefsRef={setCubieRefsRef}
          deleteCubieRefsRef={deleteCubieRefsRef}
          controlsRef={controlsRef}
          clickedCobie={rotateGroup}
          setRotateGroup={setRotateGroup}
          resetRotation={resetRotation}
          width={cubieWidth}
          key={`${x}-${y}-${z}`}
          pos={[(x - offset) * cubieWidth, (y - offset) * cubieWidth, (z - offset) * cubieWidth]}
          x={x}
          y={y}
          z={z}
        />
      ))
    )
  ).flat(dim - 1);

  return (
    <div className="w-full h-full">
      <Canvas camera={{ position: [4, 8, 12] }} onPointerMissed={pointerMissedHandler} shadows>
        <OrbitControls makeDefault
          minPolarAngle={Math.PI / 6}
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
        <Suspense fallback={<Html center>
          <div className="text-2xl text-gray-200">
            Loading…
          </div>
        </Html>}>
          {Array.from({ length: dim }, (_, i) => (
            <group key={`slice-x-${i}`} ref={(el) => { if (el) sliceGroupsRef.current[`x-${i}`] = el; }} />
          ))}
          {Array.from({ length: dim }, (_, i) => (
            <group key={`slice-y-${i}`} ref={(el) => { if (el) sliceGroupsRef.current[`y-${i}`] = el; }} />
          ))}
          {Array.from({ length: dim }, (_, i) => (
            <group key={`slice-z-${i}`} ref={(el) => { if (el) sliceGroupsRef.current[`z-${i}`] = el; }} />
          ))}
          {cubies}
        </Suspense>
      </Canvas>
    </div>
  )
}

export default App;