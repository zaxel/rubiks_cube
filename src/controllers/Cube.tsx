import React, { useEffect, forwardRef, useImperativeHandle, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import Cubie from '../components/Cubie';
import { cleanupAllSlices, detectFrontFace, detectPointerOverFace, rebuildCubieKeysFromPositions, rotateSlice, updateCubeMapPosIdsInSlice } from '../utils/cubieHelpFunctions';
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { getRotationInfo } from '../utils/getRotationInfo';
import type { CubeHandle, FaceHit, Move, MoveHistory, RotationInfoType } from '../const/types';
import { cubieWidth, dim, offset, spacing } from '../const';
import { checkIfCubeSolved } from '../utils/isCubeSolved';
// import { Text } from '@react-three/drei';



const Cube = forwardRef<CubeHandle,
    {
        controlsRef: React.RefObject<OrbitControlsImpl | null>,
        onMoveHistoryChange?: (hasHistory: boolean) => void,
        onSolved?: () => void,
    }>(
        ({ controlsRef, onMoveHistoryChange, onSolved }, ref) => {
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

            const moveHistoryRef = useRef<MoveHistory>([]);
            const isAnimatingRef = useRef(false);
            const animationQueueRef = useRef<Move[]>([]);

            // const [debugInfo, setDebugInfo] = useState<string>('text');
            const isSolvingRef = useRef(false);
            const lastSolvedCheckRef = useRef<number>(0);
            const hasCelebratedRef = useRef(false);


            useEffect(() => {
                lastSolvedCheckRef.current = Date.now();
            }, [])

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
                        (effectiveAxis === "x" && cx === rotateGroup[0]) ||
                        (effectiveAxis === "y" && cy === rotateGroup[1]) ||
                        (effectiveAxis === "z" && cz === rotateGroup[2]);

                    if (!shouldRotate) return;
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
                cubieRefsRef.current[key] = val;
                cubiePositionsRef.current[key] = key.split("-").map(Number) as [number, number, number];
            }

            const deleteCubieRefsRef = (key: string) => {
                delete cubieRefsRef.current[key];
            }


            const executeMove = useCallback((move: Move, onComplete?: () => void) => {
                if (isAnimatingRef.current) {
                    animationQueueRef.current.push(move);
                    return;
                }

                isAnimatingRef.current = true;
                const { axis, sliceIndex, direction } = move;

                // Set up rotation group based on slice
                const rotateGroupPos: [number, number, number] =
                    axis === 'x' ? [sliceIndex, 1, 1] :
                        axis === 'y' ? [1, sliceIndex, 1] :
                            [1, 1, sliceIndex];

                setRotateGroup(rotateGroupPos);
                activeRotationAxis.current = axis;

                // Create temporary rotation info
                const tempInfo: RotationInfoType = {
                    worldAxis: axis,
                    useDelta: 'x', // Doesn't matter for programmatic rotation
                    clockwiseSign: direction,
                    sliceKey: `${axis}-${sliceIndex}`
                };
                cachedRotationInfo.current = tempInfo;

                // Reparent cubies to slice group
                const sliceKey = `${axis}-${sliceIndex}`;
                const sliceGroup = sliceGroupsRef.current[sliceKey];

                if (!sliceGroup || hasReparentedRef.current[sliceKey]) {
                    isAnimatingRef.current = false;
                    onComplete?.();
                    return;
                }

                Object.entries(cubieRefsRef.current).forEach(([key, cubieGroup]) => {
                    const [cx, cy, cz] = key.split("-").map(Number);

                    const shouldRotate =
                        (axis === "x" && cx === sliceIndex) ||
                        (axis === "y" && cy === sliceIndex) ||
                        (axis === "z" && cz === sliceIndex);

                    if (!shouldRotate) return;

                    cubieGroup.updateWorldMatrix(true, false);
                    sliceGroup.add(cubieGroup);
                });

                hasReparentedRef.current[sliceKey] = true;

                // Set target rotation
                const targetRotation = direction * (Math.PI / 2);
                sliceGroup.rotation[axis] = 0;

                // Start animation
                const animate = () => {
                    const current = sliceGroup.rotation[axis];
                    const diff = targetRotation - current;

                    if (Math.abs(diff) < 0.001) {
                        sliceGroup.rotation[axis] = targetRotation;

                        // Complete the rotation (reparent back)
                        const sceneRoot = sliceGroup.parent;
                        if (sceneRoot) {
                            [...sliceGroup.children].forEach((child) => {
                                child.updateWorldMatrix(true, false);
                                sceneRoot.attach(child);
                            });
                        }

                        sliceGroup.rotation.set(0, 0, 0);
                        delete hasReparentedRef.current[sliceKey];
                        const { newRefs, newPositions } = rebuildCubieKeysFromPositions({ cubieRefsRef, cubieWidth, dim, offset });

                        cubieRefsRef.current = newRefs;
                        cubiePositionsRef.current = newPositions;

                        setTimeout(() => {
                            updateCubeMapPosIdsInSlice({
                                axis,
                                sliceIndex,
                                cubieRefsRef,
                                cubieWidth,
                                offset
                            })
                        }, 16);

                        // Clean up
                        activeRotationAxis.current = null;
                        cachedRotationInfo.current = null;
                        setRotateGroup(null);
                        isAnimatingRef.current = false;

                        onComplete?.();

                        // Process queue
                        if (animationQueueRef.current.length > 0) {
                            const nextMove = animationQueueRef.current.shift()!;
                            executeMove(nextMove);
                        }

                        return;
                    }

                    const speed = 20;
                    const delta = 1 / 60; // Approximate frame time
                    const step = Math.abs(diff) < speed * delta ? diff : Math.sign(diff) * speed * delta;
                    sliceGroup.rotation[axis] += step;

                    requestAnimationFrame(animate);
                };

                requestAnimationFrame(animate);
            }, []);

            const scrambleCube = useCallback((moveCount: number = 20) => {
                if (isAnimatingRef.current) {
                    console.warn('Animation in progress, cannot scramble');
                    return;
                }

                // Clear history when scrambling
                moveHistoryRef.current = [];
                hasCelebratedRef.current = false;

                const moves: Move[] = [];
                let lastAxis: 'x' | 'y' | 'z' | null = null;
                let lastSlice: number | null = null;

                for (let i = 0; i < moveCount; i++) {
                    const axes: ('x' | 'y' | 'z')[] = ['x', 'y', 'z'];

                    // Avoid repeating the same axis consecutively
                    let axis: 'x' | 'y' | 'z';
                    do {
                        axis = axes[Math.floor(Math.random() * 3)];
                    } while (axis === lastAxis && moveCount > 1);

                    const sliceIndex = Math.floor(Math.random() * dim);

                    // Avoid same axis and slice consecutively (would cancel out)
                    if (axis === lastAxis && sliceIndex === lastSlice) {
                        i--;
                        continue;
                    }

                    const direction = Math.random() < 0.5 ? 1 : -1;

                    moves.push({ axis, sliceIndex, direction: direction as 1 | -1 });
                    moveHistoryRef.current.push({ axis, sliceIndex, direction: direction as 1 | -1 });

                    lastAxis = axis;
                    lastSlice = sliceIndex;
                }

                // Execute moves sequentially
                const executeNext = (index: number) => {
                    if (index >= moves.length) {
                        console.log('Scramble complete!');
                        onMoveHistoryChange?.(moveHistoryRef.current.length > 0);
                        return;
                    }
                    executeMove(moves[index], () => executeNext(index + 1));
                };

                executeNext(0);
            }, [executeMove, onMoveHistoryChange]);

            const recordMove = (axis: 'x' | 'y' | 'z', sliceIndex: number, finalRotation: number) => {
                // Determine direction based on final rotation
                // Assuming rotations are snapped to multiples of 90 degrees
                const quarterTurns = Math.round(finalRotation / (Math.PI / 2));
                const normalizedTurns = ((quarterTurns % 4) + 4) % 4; // Normalize to 0-3

                if (normalizedTurns === 0) return;

                // Store as individual 90-degree moves
                const direction = normalizedTurns === 1 || normalizedTurns === 2 ? 1 : -1;
                const count = normalizedTurns === 2 ? 2 : 1;

                for (let i = 0; i < count; i++) {
                    moveHistoryRef.current.push({ axis, sliceIndex, direction });
                }

                onMoveHistoryChange?.(moveHistoryRef.current.length > 0);
            };

            const solveCube = () => {
                if (isAnimatingRef.current) {
                    console.warn('Animation in progress, cannot solve');
                    return;
                }

                if (moveHistoryRef.current.length === 0) {
                    console.log('No moves to undo');
                    return;
                }

                isSolvingRef.current = true;

                const reverseMoves = moveHistoryRef.current
                    .slice()
                    .reverse()
                    .map((move: Move) => ({
                        ...move,
                        direction: (move.direction * -1) as 1 | -1
                    }));

                console.log(`Solving with ${reverseMoves.length} moves...`);

                const executeNext = (index: number) => {
                    if (index >= reverseMoves.length) {
                        console.log('Solve complete!');
                        moveHistoryRef.current = [];
                        isSolvingRef.current = false;
                        onMoveHistoryChange?.(false);

                        // CHECK IF SOLVED AND CELEBRATE
                        setTimeout(() => {
                            const solved = checkIfCubeSolved({ cubieRefsRef, cubieWidth, offset });
                            if (solved && !hasCelebratedRef.current) {
                                hasCelebratedRef.current = true;
                                console.log('🎉 Cube auto-solved!');
                                onSolved?.(); // This triggers confetti

                                setTimeout(() => {
                                    hasCelebratedRef.current = false;
                                }, 2000);
                            }
                        }, 100);

                        return;
                    }
                    executeMove(reverseMoves[index], () => executeNext(index + 1));
                };

                executeNext(0);
            };

            function resetRotation() {
                if (!rotateGroup || !draggingAxis.current) return;
                if (!completingRotationOn.current) return;

                const axis = draggingAxis.current;
                const sliceIndex = axis === "x" ? rotateGroup[0] :
                    axis === "y" ? rotateGroup[1] :
                        rotateGroup[2];

                const sliceKey = `${axis}-${sliceIndex}`;
                const sliceGroup = sliceGroupsRef.current[sliceKey];
                if (!sliceGroup || !hasReparentedRef.current[sliceKey]) {
                    completingRotationOn.current = false;
                    isDragging.current = false;
                    setDragOwner(null);
                    activeRotationAxis.current = null;
                    cachedRotationInfo.current = null;
                    setRotateGroup(null);
                    if (controlsRef.current) controlsRef.current.enabled = true;
                    return;
                }

                const finalRotation = sliceGroup.rotation[axis];

                if (!isSolvingRef.current && Math.abs(finalRotation) > 0.01) {
                    recordMove(axis, sliceIndex, finalRotation);
                } else {
                    console.log('CANCELLED - no record');
                }

                const sceneRoot = sliceGroup.parent;
                if (!sceneRoot) return;

                const sliceQuat = new THREE.Quaternion();
                sliceGroup.getWorldQuaternion(sliceQuat);

                [...sliceGroup.children].forEach((child) => {
                    child.updateWorldMatrix(true, false);
                    const worldPos = new THREE.Vector3();
                    const worldQuat = new THREE.Quaternion();
                    child.getWorldPosition(worldPos);
                    child.getWorldQuaternion(worldQuat);

                    sceneRoot.attach(child);
                });

                sliceGroup.rotation.set(0, 0, 0);
                delete hasReparentedRef.current[sliceKey];

                const { newRefs, newPositions } = rebuildCubieKeysFromPositions({ cubieRefsRef, cubieWidth, dim, offset });

                cubieRefsRef.current = newRefs;
                cubiePositionsRef.current = newPositions;

                if (activeRotationAxis.current && rotateGroup) {
                    const axis = activeRotationAxis.current;
                    const sliceIdx = axis === 'x' ? rotateGroup[0] : axis === 'y' ? rotateGroup[1] : rotateGroup[2];
                    setTimeout(() => {
                        updateCubeMapPosIdsInSlice({
                            axis,
                            sliceIndex: sliceIdx,
                            cubieRefsRef,
                            cubieWidth,
                            offset
                        })
                    }, 16);
                }

                if (!isSolvingRef.current) {
                    const now = Date.now();
                    if (now - lastSolvedCheckRef.current > 300) {
                        lastSolvedCheckRef.current = now;
                        const solved = checkIfCubeSolved({ cubieRefsRef, cubieWidth, offset });
                        if (solved && !hasCelebratedRef.current) {
                            hasCelebratedRef.current = true;
                            moveHistoryRef.current = [];
                            onMoveHistoryChange?.(false);
                            onSolved?.();

                            setTimeout(() => {
                                hasCelebratedRef.current = false;
                            }, 2000);
                        }
                    }
                }

                completingRotationOn.current = false;
                isDragging.current = false;

                setDragOwner(null);
                activeRotationAxis.current = null;
                cachedRotationInfo.current = null;
                setRotateGroup(null);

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
                activeRotationAxis.current = null;
                cachedRotationInfo.current = null;
                prevPointer.current.set(e.pointer.x, e.pointer.y);
                Object.keys(hasReparentedRef.current).forEach(key => delete hasReparentedRef.current[key]);

                // ── Detect current front face from camera direction ──
                currentFrontFaceRef.current = detectFrontFace(camera);


                // ── Detect current cubie face under pointer ──
                const coubieFace = detectPointerOverFace(e.pointer, camera, scene);
                if (coubieFace) {
                    clickedCubieFaceRef.current = coubieFace;
                }

                // ── Set rotateGroup from this cubie's current position ──
                const currentKey = Object.entries(cubieRefsRef.current)
                    .find(([_, group]) => group === dragOwnerRef.current)?.[0];

                if (currentKey) {
                    const pos = currentKey.split("-").map(Number) as [number, number, number];
                    setRotateGroup(pos);
                }

                if (controlsRef.current) controlsRef.current.enabled = false;

                (e.target as Element).setPointerCapture(e.pointerId);

                // ── Hit detection: determine which face was clicked ──
                const intersection = e.intersections[0];
                if (!intersection?.object?.userData) return;

                const clickedPhysicalFace = intersection.object.userData.face as "F" | "B" | "U" | "D" | "L" | "R" | undefined;
                clickedFaceRef.current = currentFrontFaceRef.current ?? clickedPhysicalFace ?? null;
            };

            useFrame((state, delta) => {
                if (completingRotationOn.current && !activeRotationAxis.current) {
                    console.warn('⚠ stuck completion — forcing reset');
                }

                if (!dragOwnerRef.current && completingRotationOn.current) {
                    console.error('❌ completion blocked by early return');
                }

                if (completingRotationOn.current) {
                    completeRotation(delta);
                }

                // If not dragging, we're done for this frame
                if (!dragOwnerRef.current || !isDragging.current) {
                    // prevPointer.current.set(state.pointer.x, state.pointer.y);
                    return;
                }

                const dx = state.pointer.x - prevPointer.current.x;
                const dy = state.pointer.y - prevPointer.current.y;
                setDragDelta([dx, dy]);

                if (!activeRotationAxis.current && clickedFaceRef.current) {
                    const absDx = Math.abs(dx);
                    const absDy = Math.abs(dy);

                    if (absDx + absDy > 0.03) {
                        const isHorizontal = absDx > absDy;
                        const face = clickedFaceRef.current;
                        const dragType = isHorizontal ? 'horizontal' : 'vertical';
                        // const dragSign = isHorizontal
                        //     ? dx > 0 ? 1 : -1
                        //     : dy > 0 ? 1 : -1

                        const info = getRotationInfo(face, dragType, clickedCubieFaceRef.current);

                        if (!info) return;
                        activeRotationAxis.current = info.worldAxis;
                        cachedRotationInfo.current = info;
                        setDraggingAxis(info.worldAxis);
                    }
                }

                if (activeRotationAxis.current && !completingRotationOn.current) {
                    rotateSlice({ cachedRotationInfo, dragDeltaRef, sliceGroupsRef });
                }

                prevPointer.current.set(state.pointer.x, state.pointer.y);
            });


            useEffect(() => {
                const onPointerUp = (e: PointerEvent) => {
                    if (!isDragging.current) return;
                    isDragging.current = false;
                    dragDeltaRef.current = [0, 0];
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
                // Early exit checks - prevent stuck states
                if (!completingRotationOn.current) return;
                if (!rotateGroup || !activeRotationAxis.current) {
                    console.warn('⚠ Invalid state during completion, forcing reset');
                    completingRotationOn.current = false;
                    isDragging.current = false;
                    setDragOwner(null);
                    activeRotationAxis.current = null;
                    cachedRotationInfo.current = null;
                    if (controlsRef.current) controlsRef.current.enabled = true;
                    return;
                }

                const axis = activeRotationAxis.current;
                const sliceIndex =
                    axis === 'x' ? rotateGroup[0] :
                        axis === 'y' ? rotateGroup[1] :
                            rotateGroup[2];

                const sliceKey = `${axis}-${sliceIndex}`;
                const sliceGroup = sliceGroupsRef.current[sliceKey];

                if (!sliceGroup) {
                    console.warn('⚠ Slice group missing during completion');
                    resetRotation();
                    return;
                }

                const halfStep = Math.PI / 2;
                const currentRot = sliceGroup.rotation[axis];
                const target = Math.round(currentRot / halfStep) * halfStep;
                const diff = target - currentRot;

                const speed = 8;
                const step =
                    Math.abs(diff) < speed * delta
                        ? diff
                        : Math.sign(diff) * speed * delta;

                sliceGroup.rotation[axis] += step;

                if (Math.abs(diff) < 0.001) {
                    sliceGroup.rotation[axis] = target;
                    resetRotation();
                }
            }
            const cubies = Array.from({ length: dim }, (_, x) =>
                Array.from({ length: dim }, (_, y) =>
                    Array.from({ length: dim }, (_, z) => (
                        <Cubie
                            width={cubieWidth}
                            key={`${x}-${y}-${z}`}
                            pos={[(x - offset) * cubieWidth * spacing, (y - offset) * cubieWidth * spacing, (z - offset) * cubieWidth * spacing]}
                            x={x}
                            y={y}
                            z={z}
                            onPointerDown={onPointerDownHandler}
                            // onPointerMove={onPointerDownHandler}
                            setCubieRefsRef={setCubieRefsRef}
                            deleteCubieRefsRef={deleteCubieRefsRef}
                        />
                    ))
                )
            ).flat(dim - 1);


            useImperativeHandle(ref, () => ({
                scrambleCube,
                solveCube,
                getMoveHistory: () => moveHistoryRef.current,
                clearHistory: () => { moveHistoryRef.current = []; }
            }));

            return (
                <>
                    {/* DEBUG INFO TOUCHSCREENS */}
                    {/* <mesh position={[0, 5, 0]}>
                        <planeGeometry args={[10, 3]} />
                        <meshBasicMaterial color="black" opacity={0.7} transparent />
                    </mesh>
                    <Text
                        position={[0, 5, 0.1]}
                        fontSize={0.3}
                        color="white"
                        anchorX="center"
                        anchorY="middle"
                    >
                        {debugInfo}
                    </Text> */}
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

        }
    );
Cube.displayName = 'Cube';
export default Cube;