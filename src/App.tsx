import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { Canvas, useFrame } from '@react-three/fiber'
import { Environment, Html, OrbitControls, Stats } from '@react-three/drei'
import { Suspense, useMemo, useRef, useState } from 'react';
import Cubie from './components/Cubie';




function App() {
  const dim = 3;
  const cubieWidth = 2;

  const [rotateGroup, setRotateGroup] = useState<[number, number, number] | null>(null);
  const draggingAxis = useRef<"x" | "y" | "z" | null>(null);
  const dragDeltaRef = useRef<[number, number]>([0, 0]);
  const sliceGroupsRef = useRef<{ [key: string]: THREE.Group }>({});
  const cubiePositionsRef = useRef<Record<string, [number, number, number]>>({});
  const cubieRefsRef = useRef<{ [key: string]: THREE.Group }>({});
  const controlsRef = useRef<OrbitControlsImpl>(null)
  const hasReparentedRef = useRef<Record<string, boolean>>({});
  const dragOwnerRef = useRef<THREE.Group | null>(null);


  const clickedFaceRef = useRef<"F" | "B" | "U" | "D" | "L" | "R" | null>(null);
  const currentFrontFaceRef = useRef<'F' | 'B' | 'U' | 'D' | 'L' | 'R' | null>(null);



  const activeRotationAxis = useRef<"x" | "y" | "z" | null>(null);

  const setActiveRotationAxis = (axis: "x" | "y" | "z" | null) => {
    if(!activeRotationAxis) return;
    activeRotationAxis.current = axis;
  }

  const setDragOwner = (group: THREE.Group | null) => {
    dragOwnerRef.current = group;
  };

  const setDraggingAxis = (axis: "x" | "y" | "z" | null) => {
    draggingAxis.current = axis; // optional, for legacy
    const effectiveAxis = activeRotationAxis.current || axis; // prefer active
    if (!effectiveAxis || !rotateGroup) return;

    const sliceIndex = effectiveAxis === "x" ? rotateGroup[0] :
      effectiveAxis === "y" ? rotateGroup[1] :
        rotateGroup[2];

    const sliceKey = `${effectiveAxis}-${sliceIndex}`;
    const sliceGroup = sliceGroupsRef.current[sliceKey];
    if (!sliceGroup || hasReparentedRef.current[sliceKey]) return;

    Object.entries(cubieRefsRef.current).forEach(([key, cubieGroup]) => {
      const [cx, cy, cz] = key.split("-").map(Number);

      const shouldRotate =
        (axis === "x" && cx === rotateGroup[0]) ||
        (axis === "y" && cy === rotateGroup[1]) ||
        (axis === "z" && cz === rotateGroup[2]);

      if (!shouldRotate) return;

      // Save current world state BEFORE reparenting
      const worldPos = new THREE.Vector3();
      const worldQuat = new THREE.Quaternion();
      cubieGroup.updateWorldMatrix(true, false);
      cubieGroup.getWorldPosition(worldPos);
      cubieGroup.getWorldQuaternion(worldQuat);

      // Reparent
      sliceGroup.add(cubieGroup);
    });

    hasReparentedRef.current[sliceKey] = true;
  };

  function resetRotation() {
    if (!rotateGroup || !draggingAxis.current) return;

    const axis = draggingAxis.current;
    const sliceIndex = axis === "x" ? rotateGroup[0] :
      axis === "y" ? rotateGroup[1] :
        rotateGroup[2];

    const sliceKey = `${axis}-${sliceIndex}`;
    const sliceGroup = sliceGroupsRef.current[sliceKey];
    if (!sliceGroup) return;

    const sceneRoot = sliceGroup.parent;
    if (!sceneRoot) return;

    // We take the FINAL rotation of the slice (after snapping)
    const sliceQuat = new THREE.Quaternion();
    sliceGroup.getWorldQuaternion(sliceQuat);

    [...sliceGroup.children].forEach((child) => {
      // Optional: find key (mostly for logging / debugging)
      const keyEntry = Object.entries(cubieRefsRef.current).find(([_, g]) => g === child);
      const key = keyEntry ? keyEntry[0] : null;

      child.updateWorldMatrix(true, false);
      const worldPos = new THREE.Vector3();
      const worldQuat = new THREE.Quaternion();
      child.getWorldPosition(worldPos);
      child.getWorldQuaternion(worldQuat);

      sceneRoot.attach(child);

      if (key) {
        // log what happened
        // console.log(`reset ${key} → pos ${worldPos.x.toFixed(2)},${worldPos.y.toFixed(2)},${worldPos.z.toFixed(2)}`);
      }
    });

    sliceGroup.rotation.set(0, 0, 0);

    // Important: allow next drag to reparent again
    delete hasReparentedRef.current[sliceKey];

    rebuildCubieKeysFromPositions();
  }


  const setDragDelta = (d: [number, number]) => {
    dragDeltaRef.current = d;
  };

  const setCubieRefsRef = (key: string, val: THREE.Group) => {
    cubieRefsRef.current[key] = val;
    cubiePositionsRef.current[key] = key.split("-").map(Number) as [number, number, number];
  }
  const deleteCubieRefsRef = (key: string) => {
    delete cubieRefsRef.current[key];
  }

  const pointerMissedHandler = () => {
    if (!controlsRef || !controlsRef.current) return;
    controlsRef.current.enabled = true;
  };


  function rebuildCubieKeysFromPositions() {
    const newRefs: Record<string, THREE.Group> = {};
    const newPositions: Record<string, [number, number, number]> = {};

    Object.values(cubieRefsRef.current).forEach((group) => {
      if (!group) return;

      group.updateWorldMatrix(true, false);
      const worldPos = new THREE.Vector3();
      group.getWorldPosition(worldPos);

      // Snap with rounding, but clamp to valid range to avoid -1 or 3
      const snap = (v: number) => {
        let idx = Math.round((v / cubieWidth) + offset);
        idx = Math.max(0, Math.min(dim - 1, idx)); // force clamp
        return idx;
      };

      const gx = snap(worldPos.x);
      const gy = snap(worldPos.y);
      const gz = snap(worldPos.z);

      const key = `${gx}-${gy}-${gz}`;

      newRefs[key] = group;
      newPositions[key] = [gx, gy, gz];
    });

    cubieRefsRef.current = newRefs;
    cubiePositionsRef.current = newPositions;
  }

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
          rotateGroup={rotateGroup}
          setRotateGroup={setRotateGroup}
          resetRotation={resetRotation}

          dragOwnerRef={dragOwnerRef}
          setDragOwner={setDragOwner}
          hasReparentedRef={hasReparentedRef}



          clickedFaceRef={clickedFaceRef}


          activeRotationAxis={activeRotationAxis}
          setActiveRotationAxis={setActiveRotationAxis}


          currentFrontFaceRef={currentFrontFaceRef}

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
        <Stats />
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