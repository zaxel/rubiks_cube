import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import Cubie from '../components/Cubie';
import { cleanupAllSlices, detectFrontFace, detectPointerOverFace, getFixedMapId, rotateSlice } from '../utils/cubieHelpFunctions';
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { getRotationInfo  } from '../utils/getRotationInfo';
import type { FaceHit, RotationInfoType } from '../const/types';
import { FACE_NORMALS } from '../const/faceNormals';

const Cube = ({ controlsRef }: { controlsRef: React.RefObject<OrbitControlsImpl | null> }) => {
    const dim = 3;
    const cubieWidth = 2;

    const { camera, scene } = useThree();

    const prevPointer = useRef(new THREE.Vector2());
    const isDragging = useRef(false);
    const completingRotationOn = useRef(false);

    // Cached rotation info – locked in once the drag axis is decided, used for the rest of the drag
    const cachedRotationInfo = useRef<RotationInfoType | null>(null);

    const [rotateGroup, setRotateGroup] = useState<[number, number, number] | null>(null);
    const draggingAxis = useRef<"x" | "y" | "z" | null>(null);
    const dragDeltaRef = useRef<[number, number]>([0, 0]);
    const sliceGroupsRef = useRef<{ [key: string]: THREE.Group }>({});
    const cubiePositionsRef = useRef<Record<string, [number, number, number]>>({});
    const cubieRefsRef = useRef<{ [key: string]: THREE.Group }>({});
    const hasReparentedRef = useRef<Record<string, boolean>>({});
    const dragOwnerRef = useRef<THREE.Group | null>(null);

    const clickedFaceRef = useRef<"F" | "B" | "U" | "D" | "L" | "R" | null>(null);
    const currentFrontFaceRef = useRef<'F' | 'B' | 'U' | 'D' | 'L' | 'R' | null>(null);
    const activeRotationAxis = useRef<"x" | "y" | "z" | null>(null);


    const clickedCubieFaceRef = useRef<FaceHit | null>(null);

    const setActiveRotationAxis = (axis: "x" | "y" | "z" | null) => {
        if (!activeRotationAxis) return;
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

    const setDragDelta = (d: [number, number]) => {
        dragDeltaRef.current = d;
    };

    const setCubieRefsRef = (key: string, val: THREE.Group) => {
        // console.log('ref setting', mountedCount)
        cubieRefsRef.current[key] = val;
        cubiePositionsRef.current[key] = key.split("-").map(Number) as [number, number, number];
    }

    const deleteCubieRefsRef = (key: string) => {
        delete cubieRefsRef.current[key];
    }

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
                // console.log(`reset ${key} → pos ${worldPos.x.toFixed(2)},${worldPos.y.toFixed(2)},${worldPos.z.toFixed(2)}`);
            }
        });

        sliceGroup.rotation.set(0, 0, 0);

        // Important: allow next drag to reparent again
        delete hasReparentedRef.current[sliceKey];

        rebuildCubieKeysFromPositions();

        if (activeRotationAxis.current && rotateGroup) {
            const axis = activeRotationAxis.current;
            const sliceIdx = axis === 'x' ? rotateGroup[0] : axis === 'y' ? rotateGroup[1] : rotateGroup[2];
            console.log(axis, sliceIdx)
            setTimeout(() => {
                updateCubeMapPosIdsInSlice(axis, sliceIdx);

            }, 16)
        }

        completingRotationOn.current = false;
        setDragOwner(null);
        // setActiveRotationAxis(null)
        activeRotationAxis.current = null;
        cachedRotationInfo.current = null;
        if (rotateGroup) setRotateGroup(null);
        if (controlsRef.current) controlsRef.current.enabled = true;
        clickedCubieFaceRef.current = null;
    }

    const onPointerDownHandler = (e: ThreeEvent<PointerEvent>, clickedGroup: THREE.Group) => {
        e.stopPropagation();
        if (dragOwnerRef.current) return;
        dragOwnerRef.current = clickedGroup;

        isDragging.current = true;
        cleanupAllSlices(sliceGroupsRef);

        // ── Reset all per-drag state ──
        setDraggingAxis(null);
        // setActiveRotationAxis(null);
        activeRotationAxis.current = null;
        cachedRotationInfo.current = null;
        prevPointer.current.set(e.pointer.x, e.pointer.y);
        // setDragOwner(dragOwnerRef.current);
        Object.keys(hasReparentedRef.current).forEach(key => delete hasReparentedRef.current[key]);

        // ── Detect current front face from camera direction ──
        currentFrontFaceRef.current = detectFrontFace(camera);


        // ── Detect current cubie face under pointer ──
        const coubieFace = detectPointerOverFace(e.pointer, camera, scene);
        if (coubieFace) {
            clickedCubieFaceRef.current = coubieFace;
            console.log(coubieFace);
            // console.log(coubieFace.cubeMapPosId);
        }

        // ── Set rotateGroup from this cubie's current position ──
        const currentKey = Object.entries(cubieRefsRef.current)
            .find(([_, group]) => group === dragOwnerRef.current)?.[0];

        // console.log(currentFrontFaceRef.current)
        // console.log(dragOwnerRef.current)
        // console.log(currentKey)

        if (currentKey) {
            const pos = currentKey.split("-").map(Number) as [number, number, number];
            setRotateGroup(pos);
        }

        if (controlsRef.current) controlsRef.current.enabled = false;

        e.target.setPointerCapture(e.pointerId);

        // ── Hit detection: determine which face was clicked ──
        const intersection = e.intersections[0];
        if (!intersection?.object?.userData) return;

        const clickedPhysicalFace = intersection.object.userData.face as "F" | "B" | "U" | "D" | "L" | "R" | undefined;
        clickedFaceRef.current = currentFrontFaceRef.current ?? clickedPhysicalFace ?? null;
    };


    useFrame((state, delta) => {
        if (!dragOwnerRef.current) return;

        if (isDragging.current) {
            const dx = state.pointer.x - prevPointer.current.x;
            const dy = state.pointer.y - prevPointer.current.y;
            setDragDelta([dx, dy]);

            // Decide axis ONCE when drag starts meaningfully
            if (!activeRotationAxis.current && clickedFaceRef.current) {
                const absDx = Math.abs(dx);
                const absDy = Math.abs(dy);

                if (absDx + absDy > 0.03) {
                    const isHorizontal = absDx > absDy;
                    const face = clickedFaceRef.current;
                    const dragType = isHorizontal ? 'horizontal' : 'vertical';
                    const dragSign = isHorizontal 
                        ? dx > 0 ? 1: -1
                        : dy > 0 ? 1: -1

                    console.log(clickedCubieFaceRef.current)
                    // const info = getRotationInfo(face, dragType);
                    const info = getRotationInfo(face, dragType, clickedCubieFaceRef.current);

                    // console.log({dx, dy});
                    // console.log(info);
                    // console.log({ face });

                    // Lock in both the axis and the full RotationInfo
                    activeRotationAxis.current = info.worldAxis;
                    cachedRotationInfo.current = info;
                    setDraggingAxis(info.worldAxis);
                }
            }

            // Apply rotation if axis is locked
            if (activeRotationAxis.current) {
                rotateSlice({ cachedRotationInfo, dragDeltaRef, sliceGroupsRef });  
            }
        }

        if (completingRotationOn.current) {
            completeRotation(delta);
        }

        prevPointer.current.set(state.pointer.x, state.pointer.y);
    });

    useEffect(() => {
        const onPointerUp = (e: PointerEvent) => {
            if (!isDragging.current) return;
            isDragging.current = false;
            completingRotationOn.current = true;
            clickedFaceRef.current = null;
            if (e.target instanceof Element) {
                e.target.releasePointerCapture(e.pointerId);
            }
        };

        window.addEventListener('pointerup', onPointerUp);
        return () => window.removeEventListener('pointerup', onPointerUp);
    }, []);



    function completeRotation(delta: number) {
        if (!rotateGroup || !completingRotationOn.current || !activeRotationAxis.current) return;
        if (dragOwnerRef.current !== dragOwnerRef.current) return;

        const axis = activeRotationAxis.current;
        const sliceIndex = axis === 'x' ? rotateGroup[0] : axis === 'y' ? rotateGroup[1] : rotateGroup[2];
        const sliceKey = `${axis}-${sliceIndex}`;
        const sliceGroup = sliceGroupsRef.current[sliceKey];
        if (!sliceGroup) return;

        const halfStep = Math.PI / 2;
        const currentRot = sliceGroup.rotation[axis];
        const target = Math.round(currentRot / halfStep) * halfStep;
        const diff = target - currentRot;
        const speed = 8;
        const step = Math.abs(diff) < speed * delta ? diff : Math.sign(diff) * speed * delta;

        sliceGroup.rotation[axis] += step;

        if (Math.abs(diff) < 0.001) {
            sliceGroup.rotation[axis] = target;
            resetRotation();
        }
    }

    function updateCubeMapPosIdsInSlice(axis: 'x' | 'y' | 'z', sliceIdx: number) {
        // Collect affected cubies from current refs (after rebuildCubieKeysFromPositions)
        const affectedCubies: THREE.Group[] = [];

        Object.values(cubieRefsRef.current).forEach((group) => {
            if (!group) return;
            const pos = new THREE.Vector3();
            group.getWorldPosition(pos);

            const gx = Math.round((pos.x / cubieWidth) + offset);
            const gy = Math.round((pos.y / cubieWidth) + offset);
            const gz = Math.round((pos.z / cubieWidth) + offset);

            let inSlice = false;
            if (axis === 'x') inSlice = gx === sliceIdx;
            else if (axis === 'y') inSlice = gy === sliceIdx;
            else if (axis === 'z') inSlice = gz === sliceIdx;

            if (inSlice) affectedCubies.push(group);
        });


        // Update each sticker in affected cubies
        affectedCubies.forEach((cubie) => {
            const gridPos = new THREE.Vector3();
            cubie.getWorldPosition(gridPos);
            const gx = Math.round((gridPos.x / cubieWidth) + offset);
            const gy = Math.round((gridPos.y / cubieWidth) + offset);
            const gz = Math.round((gridPos.z / cubieWidth) + offset);

            cubie.traverse((obj) => {
                if (!(obj instanceof THREE.Mesh) || !obj.userData?.face) return;

                // Get world normal of this sticker
                const localNormal = new THREE.Vector3();
                switch (obj.userData.face) {
                    case 'F': localNormal.set(0, 0, 1); break;
                    case 'B': localNormal.set(0, 0, -1); break;
                    case 'U': localNormal.set(0, 1, 0); break;
                    case 'D': localNormal.set(0, -1, 0); break;
                    case 'L': localNormal.set(-1, 0, 0); break;
                    case 'R': localNormal.set(1, 0, 0); break;
                }

                const worldNormal = localNormal.applyQuaternion(cubie.quaternion).normalize();

                // Find closest world face
                let bestFace: 'U' | 'D' | 'F' | 'B' | 'L' | 'R' | null = null;
                let bestDot = 0.707; // cos(45°)

                FACE_NORMALS.forEach((candidate) => {
                    const dot = worldNormal.dot(candidate.normal);
                    if (dot > bestDot) {
                        bestDot = dot;
                        bestFace = candidate.face;
                    }
                });

                if (!bestFace) {
                    console.warn('No best face for sticker at grid', gx, gy, gz);
                    return;
                }
                // console.log(`Mesh originally ${obj.userData.face}, now pointing ${bestFace}, at grid (${gx},${gy},${gz}), ID: ${obj.userData.cubeMapPosId} → ${getFixedMapId(gx, gy, gz, bestFace)}`);
                obj.userData.cubeMapPosId = getFixedMapId(gx, gy, gz, bestFace);
            });
        });
    }

    const offset = (dim - 1) / 2;

    const cubies = Array.from({ length: dim }, (_, x) =>
        Array.from({ length: dim }, (_, y) =>
            Array.from({ length: dim }, (_, z) => (
                <Cubie
                    width={cubieWidth}
                    key={`${x}-${y}-${z}`}
                    pos={[(x - offset) * cubieWidth, (y - offset) * cubieWidth, (z - offset) * cubieWidth]}
                    x={x}
                    y={y}
                    z={z}
                    onPointerDown={onPointerDownHandler}
                    setCubieRefsRef={setCubieRefsRef}
                    deleteCubieRefsRef={deleteCubieRefsRef}
                />
            ))
        )
    ).flat(dim - 1);


    return (
        <>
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
        </>
    );
};

export default Cube;