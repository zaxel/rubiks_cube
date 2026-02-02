import { Edges } from '@react-three/drei';
import { colors } from '../const/colors';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, type ThreeEvent, useThree } from '@react-three/fiber';
import { getRotationInfo } from '../utils/getRotationInfo';
import type { RotationInfo } from '../const/types';

type CubieType = {
    pos: [number, number, number],
    width: number,
    x: number,
    y: number,
    z: number,
    rotateGroup: [number, number, number] | null,
    setRotateGroup: (pos: [number, number, number] | null) => void,
    controlsRef: React.RefObject<OrbitControlsImpl | null>,
    draggingAxis: React.RefObject<"x" | "y" | "z" | null>;
    setDraggingAxis: (axis: "x" | "y" | "z" | null) => void;
    dragDeltaRef: React.RefObject<[number, number]>;
    setDragDelta: (delta: [number, number]) => void;
    sliceGroupsRef: React.RefObject<{ [key: string]: THREE.Group }>;
    cubieRefsRef: React.RefObject<{ [key: string]: THREE.Group }>;
    setCubieRefsRef: (key: string, value: THREE.Group) => void;
    deleteCubieRefsRef: (key: string) => void;
    hasReparentedRef: React.RefObject<Record<string, boolean>>;
    resetRotation: () => void;
    dragOwnerRef: React.RefObject<THREE.Group | null>;
    setDragOwner: (group: THREE.Group | null) => void;
    clickedFaceRef: React.RefObject<"F" | "B" | "U" | "D" | "L" | "R" | null>;
    activeRotationAxis: React.RefObject<"x" | "y" | "z" | null>;


    setActiveRotationAxis: (axis: "x" | "y" | "z" | null) => void;


    currentFrontFaceRef: React.RefObject<'F' | 'B' | 'U' | 'D' | 'L' | 'R' | null>;
}

// Precompute the six face normals once
const FACE_NORMALS: { face: "F" | "B" | "U" | "D" | "L" | "R", normal: THREE.Vector3 }[] = [
    { face: 'R', normal: new THREE.Vector3(1, 0, 0) },
    { face: 'L', normal: new THREE.Vector3(-1, 0, 0) },
    { face: 'U', normal: new THREE.Vector3(0, 1, 0) },
    { face: 'D', normal: new THREE.Vector3(0, -1, 0) },
    { face: 'F', normal: new THREE.Vector3(0, 0, 1) },
    { face: 'B', normal: new THREE.Vector3(0, 0, -1) },
];

/** Determine which cube face is most facing the camera right now. */
function detectFrontFace(camera: THREE.Camera): "F" | "B" | "U" | "D" | "L" | "R" {
    const cameraForward = new THREE.Vector3();
    camera.getWorldDirection(cameraForward);

    // Negate: we want "which face normal points TOWARD the camera"
    const toward = cameraForward.clone().negate();

    let best = FACE_NORMALS[0];
    let bestDot = -Infinity;
    for (const candidate of FACE_NORMALS) {
        const d = toward.dot(candidate.normal);
        if (d > bestDot) {
            bestDot = d;
            best = candidate;
        }
    }
    return best.face;
}

const Cubie = ({ pos, width, rotateGroup, setRotateGroup, x, y, z,
    controlsRef, draggingAxis, setDraggingAxis, dragDeltaRef, setDragDelta,
    sliceGroupsRef, cubieRefsRef, setCubieRefsRef, deleteCubieRefsRef, resetRotation,
    dragOwnerRef, setDragOwner, hasReparentedRef, clickedFaceRef, activeRotationAxis,
    currentFrontFaceRef, setActiveRotationAxis }: CubieType) => {

    const { camera } = useThree();

    const lineWidth = 8;
    const groupRef = useRef<THREE.Group>(null!);
    const prevPointer = useRef(new THREE.Vector2());
    const isDragging = useRef(false);
    const completingRotationOn = useRef(false);

    // Cached rotation info – locked in once the drag axis is decided, used for the rest of the drag
    const cachedRotationInfo = useRef<RotationInfo | null>(null);

    // Register this cubie
    useEffect(() => {
        if (groupRef.current) {
            setCubieRefsRef(`${x}-${y}-${z}`, groupRef.current);
        }
        return () => {
            deleteCubieRefsRef(`${x}-${y}-${z}`);
        };
    }, [x, y, z]);

    useFrame((state, delta) => {
        if (!groupRef.current) return;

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
                    const info = getRotationInfo(face, dragType);

                    // Lock in both the axis and the full RotationInfo
                    setActiveRotationAxis(info.worldAxis)
                    cachedRotationInfo.current = info;

                    // Trigger reparenting
                    setDraggingAxis(info.worldAxis);
                }
            }

            // Apply rotation if axis is locked
            if (activeRotationAxis.current) {
                rotateSlice();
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
    }, []); // ← no dependencies needed

    // function rotateSlice() {
    //     if (!rotateGroup || !activeRotationAxis.current || !cachedRotationInfo.current || dragOwnerRef.current !== groupRef.current) return;

    //     const axis = activeRotationAxis.current;
    //     const { useDelta, clockwiseSign } = cachedRotationInfo.current; // ← use cached, not recomputed

    //     const sensitivity = 5.0;
    //     const delta = useDelta === 'x' ? dragDeltaRef.current[0] : dragDeltaRef.current[1];
    //     const rotDelta = delta * sensitivity * clockwiseSign;

    //     let sliceIndex: number;
    //     if (axis === 'x') sliceIndex = rotateGroup[0];
    //     else if (axis === 'y') sliceIndex = rotateGroup[1];
    //     else sliceIndex = rotateGroup[2];

    //     const sliceKey = `${axis}-${sliceIndex}`;
    //     const sliceGroup = sliceGroupsRef.current[sliceKey];
    //     if (!sliceGroup) return;

    //     sliceGroup.rotation[axis] += rotDelta;

    //     // const axisWorld = cachedRotationInfo.current.localAxis
    //     //     .clone()
    //     //     .applyQuaternion(sliceGroup.parent!.quaternion)
    //     //     .normalize();

    //     // sliceGroup.rotateOnWorldAxis(axisWorld, rotDelta);
    // }


    function rotateSlice() {
        if (!rotateGroup || !activeRotationAxis.current || !cachedRotationInfo.current || dragOwnerRef.current !== groupRef.current) return;
        const axis = activeRotationAxis.current; const { useDelta, clockwiseSign } = cachedRotationInfo.current; // ← use cached, not recomputed 
        const sensitivity = 5.0;
        const delta = useDelta === 'x' ? dragDeltaRef.current[0] : dragDeltaRef.current[1];
        const rotDelta = delta * sensitivity * clockwiseSign;
        let sliceIndex: number;

        if (axis === 'x')
            sliceIndex = rotateGroup[0];
        else if (axis === 'y')
            sliceIndex = rotateGroup[1];
        else sliceIndex = rotateGroup[2];

        const sliceKey = `${axis}-${sliceIndex}`;
        const sliceGroup = sliceGroupsRef.current[sliceKey];
        if (!sliceGroup)
            return; sliceGroup.rotation[axis] += rotDelta;
    }



    function completeRotation(delta: number) {
        if (!rotateGroup || !completingRotationOn.current || !activeRotationAxis.current) return;
        if (dragOwnerRef.current !== groupRef.current) return;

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

            completingRotationOn.current = false;
            resetRotation();

            setDragOwner(null);
            // activeRotationAxis.current = null;
            setActiveRotationAxis(null)
            cachedRotationInfo.current = null; // ← clear cache for next drag
            if (rotateGroup) setRotateGroup(null);
            if (controlsRef.current) controlsRef.current.enabled = true;
        }
    }

    const cleanupAllSlices = () => {
        const sceneRoot = Object.values(sliceGroupsRef.current)[0]?.parent;
        if (!sceneRoot) return;

        Object.values(sliceGroupsRef.current).forEach((sliceGroup) => {
            if (sliceGroup.children.length === 0) return;
            [...sliceGroup.children].forEach((child) => {
                sceneRoot.add(child);
            });
            sliceGroup.rotation.set(0, 0, 0);
        });
    };

    const onPointerDownHandler = (e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation();
        isDragging.current = true;
        cleanupAllSlices();

        // ── Reset all per-drag state ──
        setDraggingAxis(null);
        setActiveRotationAxis(null);
        // activeRotationAxis.current = null;
        cachedRotationInfo.current = null;
        prevPointer.current.set(e.pointer.x, e.pointer.y);
        setDragOwner(groupRef.current);
        Object.keys(hasReparentedRef.current).forEach(key => delete hasReparentedRef.current[key]);

        // ── Detect current front face from camera direction ──
        currentFrontFaceRef.current = detectFrontFace(camera);

        // ── Set rotateGroup from this cubie's current position ──
        const currentKey = Object.entries(cubieRefsRef.current)
            .find(([_, group]) => group === groupRef.current)?.[0];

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

        // Use the current front face for axis decisions; fall back to the physical clicked face
        // if front detection somehow failed (shouldn't happen, but safe)
        clickedFaceRef.current = currentFrontFaceRef.current ?? clickedPhysicalFace ?? null;
        // clickedFaceRef.current = clickedPhysicalFace ?? null;

        // ── Axis decision is intentionally NOT made here ──
        // It happens in useFrame once we have a real drag delta to determine horizontal vs vertical.
    };

    return (
        <group ref={groupRef}
            position={pos}
            onPointerDown={(e) => onPointerDownHandler(e)}
        >
            {/* Front (+Z) */}
            <mesh position={[0, 0, width / 2]} userData={{ axis: 'z', sign: 1, face: 'F' }}>
                <planeGeometry args={[width, width]} />
                <meshStandardMaterial color={colors.F} />
                <Edges threshold={Math.PI / 2} color="black" lineWidth={lineWidth} />
            </mesh>
            {/* Back (-Z) */}
            <mesh position={[0, 0, -width / 2]} rotation={[Math.PI, 0, 0]} userData={{ axis: 'z', sign: -1, face: 'B' }}>
                <planeGeometry args={[width, width]} />
                <meshStandardMaterial color={colors.B} />
                <Edges threshold={Math.PI / 2} color="black" lineWidth={lineWidth} />
            </mesh>
            {/* Up (+Y) */}
            <mesh position={[0, width / 2, 0]} rotation={[-Math.PI / 2, 0, 0]} userData={{ axis: 'y', sign: 1, face: 'U' }}>
                <planeGeometry args={[width, width]} />
                <meshStandardMaterial color={colors.U} />
                <Edges threshold={Math.PI / 2} color="black" lineWidth={lineWidth} />
            </mesh>
            {/* Down (-Y) */}
            <mesh position={[0, -width / 2, 0]} rotation={[Math.PI / 2, 0, 0]} userData={{ axis: 'y', sign: -1, face: 'D' }}>
                <planeGeometry args={[width, width]} />
                <meshStandardMaterial color={colors.D} />
                <Edges threshold={Math.PI / 2} color="black" lineWidth={lineWidth} />
            </mesh>
            {/* Right (+X) */}
            <mesh position={[width / 2, 0, 0]} rotation={[0, Math.PI / 2, 0]} userData={{ axis: 'x', sign: 1, face: 'R' }}>
                <planeGeometry args={[width, width]} />
                <meshStandardMaterial color={colors.R} />
                <Edges threshold={Math.PI / 2} color="black" lineWidth={lineWidth} />
            </mesh>
            {/* Left (-X) */}
            <mesh position={[-width / 2, 0, 0]} rotation={[0, -Math.PI / 2, 0]} userData={{ axis: 'x', sign: -1, face: 'L' }}>
                <planeGeometry args={[width, width]} />
                <meshStandardMaterial color={colors.L} />
                <Edges threshold={Math.PI / 2} color="black" lineWidth={lineWidth} />
            </mesh>
        </group>
    );
};

export default Cubie;
