import { Edges } from '@react-three/drei';
import { colors } from '../const/colors';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame, type ThreeEvent } from '@react-three/fiber';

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
    setCubieRefsRef: (key: string, value: THREE.Group) => void
    deleteCubieRefsRef: (key: string) => void
    hasReparentedRef: React.RefObject<Record<string, boolean>>;
    resetRotation: () => void;
    dragOwnerRef: React.RefObject<THREE.Group | null>;
    setDragOwner: (group: THREE.Group | null) => void;
}

const Cubie = ({ pos, width, rotateGroup, setRotateGroup, x, y, z,
    controlsRef, draggingAxis, setDraggingAxis, dragDeltaRef, setDragDelta,
    sliceGroupsRef, cubieRefsRef, setCubieRefsRef, deleteCubieRefsRef, resetRotation,
    dragOwnerRef, setDragOwner, hasReparentedRef }: CubieType) => {

    const lineWidth = 8;
    const groupRef = useRef<THREE.Group>(null!);
    const prevPointer = useRef(new THREE.Vector2());
    const isDragging = useRef(false);

    const completingRotationOn = useRef(false);


    const hitAxisRef = useRef<"x" | "y" | "z" | null>(null);
    const hitSignRef = useRef<number>(1);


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

        if (isDragging.current && !draggingAxis.current) {
            setDragDelta([state.pointer.x - prevPointer.current.x, state.pointer.y - prevPointer.current.y]);

            // Replace projection logic with hit axis
            if (Math.abs(dragDeltaRef.current[0]) + Math.abs(dragDeltaRef.current[1]) > 0.02 && hitAxisRef.current) {
                setDraggingAxis(hitAxisRef.current);
            }

            prevPointer.current.set(state.pointer.x, state.pointer.y);
            return;
        }

        if (isDragging.current) {
            setDragDelta([state.pointer.x - prevPointer.current.x, state.pointer.y - prevPointer.current.y]);
            rotateSlice();
        }
        if (completingRotationOn.current)
            completeRotation(delta);
        prevPointer.current.set(state.pointer.x, state.pointer.y);
    });

    useEffect(() => {
        const onPointerUp = (e: PointerEvent) => {
            if (!isDragging.current) return;
            isDragging.current = false;
            completingRotationOn.current = true;
            hitAxisRef.current = null;
            hitSignRef.current = 1;
            if (e.target instanceof Element){
                e.target.releasePointerCapture(e.pointerId);
            }
        };

        window.addEventListener('pointerup', onPointerUp);
        return () => window.removeEventListener('pointerup', onPointerUp);
    }, [rotateGroup]);

    function rotateSlice() {
        if (!rotateGroup || !draggingAxis.current || !dragOwnerRef || dragOwnerRef.current !== groupRef.current) return;

        const sliceKey = `${draggingAxis.current}-${rotateGroup[draggingAxis.current === 'x' ? 0 : draggingAxis.current === 'y' ? 1 : 2]}`;
        const sliceGroup = sliceGroupsRef.current[sliceKey];
        if (!sliceGroup) return;

        const sensitivity = 4;
        const deltaX = dragDeltaRef.current[0];
        const deltaY = dragDeltaRef.current[1];
        const sign = hitSignRef.current; // from hit face

        let rotDelta = 0;
        if (draggingAxis.current === "x") rotDelta = -deltaY * sensitivity * sign; // vertical drag
        if (draggingAxis.current === "y") rotDelta = deltaX * sensitivity * sign;   // horizontal drag
        if (draggingAxis.current === "z") rotDelta = -deltaY * sensitivity * sign; // vertical for z, may need -deltaX or tweak

        if (draggingAxis.current === "x") sliceGroup.rotation.x += rotDelta;
        if (draggingAxis.current === "y") sliceGroup.rotation.y += rotDelta;
        if (draggingAxis.current === "z") sliceGroup.rotation.z += rotDelta;
    }

    function completeRotation(delta: number) {
        if (!rotateGroup || !completingRotationOn.current) return;
        if (dragOwnerRef.current !== groupRef.current) return; // only owner runs this

        const sliceKey = `${draggingAxis.current}-${rotateGroup[draggingAxis.current === 'x' ? 0 : draggingAxis.current === 'y' ? 1 : 2]}`;
        const sliceGroup = sliceGroupsRef.current[sliceKey];
        if (!sliceGroup) return;

        const halfStep = Math.PI / 2;

        // Get current rotation on the active axis
        let currentRot = 0;
        if (draggingAxis.current === "x") currentRot = sliceGroup.rotation.x;
        if (draggingAxis.current === "y") currentRot = sliceGroup.rotation.y;
        if (draggingAxis.current === "z") currentRot = sliceGroup.rotation.z;

        // Snap target = nearest multiple of PI/2
        const target = Math.round(currentRot / halfStep) * halfStep;

        // Lerp towards target
        const diff = target - currentRot;
        const speed = 8;
        const step = Math.abs(diff) < speed * delta
            ? diff // close enough, just snap
            : Math.sign(diff) * speed * delta;

        if (draggingAxis.current === "x") sliceGroup.rotation.x += step;
        if (draggingAxis.current === "y") sliceGroup.rotation.y += step;
        if (draggingAxis.current === "z") sliceGroup.rotation.z += step;

        // Check if we've arrived
        if (Math.abs(diff) < 0.001) {
            // Snap exactly
            if (draggingAxis.current === "x") sliceGroup.rotation.x = target;
            if (draggingAxis.current === "y") sliceGroup.rotation.y = target;
            if (draggingAxis.current === "z") sliceGroup.rotation.z = target;

            completingRotationOn.current = false;

            resetRotation();
            setDragOwner(null);
            setDraggingAxis(null);
            if (rotateGroup) setRotateGroup(null);
            controlsRef.current.enabled = true;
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

        setDraggingAxis(null);
        prevPointer.current.set(e.pointer.x, e.pointer.y);
        setDragOwner(groupRef.current);

        Object.keys(hasReparentedRef.current).forEach(key => delete hasReparentedRef.current[key]);

        const currentKey = Object.entries(cubieRefsRef.current)
            .find(([_, group]) => group === groupRef.current)?.[0];

        if (currentKey) {
            const pos = currentKey.split("-").map(Number) as [number, number, number];
            setRotateGroup(pos);
        }

        // Detect hit face axis
        const hit = e.intersections[0]?.object; // first hit mesh
        if (hit && hit.userData?.axis) {
            hitAxisRef.current = hit.userData.axis;
            hitSignRef.current = hit.userData.sign;
        } else {
            hitAxisRef.current = null; // fallback?
        }


        controlsRef.current.enabled = false;
        (e.target as HTMLElement).setPointerCapture(e.pointerId);
    };

    const onPointerUpHandler = () => {

    }


    return (
        <group ref={groupRef}
            position={pos}
            onPointerDown={(e) => onPointerDownHandler(e)}
            onPointerUp={(e) => onPointerUpHandler(e)}
        >
            {/* Front (+Z) */}
            <mesh position={[0, 0, width / 2]} userData={{ axis: 'z', sign: 1 }}>
                <planeGeometry args={[width, width]} />
                <meshStandardMaterial color={colors.F} />
                <Edges threshold={Math.PI / 2} color="black" lineWidth={lineWidth} />
            </mesh>
            {/* Back (-Z) */}
            <mesh position={[0, 0, -width / 2]} rotation={[Math.PI, 0, 0]} userData={{ axis: 'z', sign: -1 }}>
                <planeGeometry args={[width, width]} />
                <meshStandardMaterial color={colors.B} />
                <Edges threshold={Math.PI / 2} color="black" lineWidth={lineWidth} />
            </mesh>
            {/* Up (+Y) */}
            <mesh position={[0, width / 2, 0]} rotation={[-Math.PI / 2, 0, 0]} userData={{ axis: 'y', sign: 1 }}>
                <planeGeometry args={[width, width]} />
                <meshStandardMaterial color={colors.U} />
                <Edges threshold={Math.PI / 2} color="black" lineWidth={lineWidth} />
            </mesh>
            {/* Down (-Y) */}
            <mesh position={[0, -width / 2, 0]} rotation={[Math.PI / 2, 0, 0]} userData={{ axis: 'y', sign: -1 }}>
                <planeGeometry args={[width, width]} />
                <meshStandardMaterial color={colors.D} />
                <Edges threshold={Math.PI / 2} color="black" lineWidth={lineWidth} />
            </mesh>
            {/* Right (+X) */}
            <mesh position={[width / 2, 0, 0]} rotation={[0, Math.PI / 2, 0]} userData={{ axis: 'x', sign: 1 }}>
                <planeGeometry args={[width, width]} />
                <meshStandardMaterial color={colors.R} />
                <Edges threshold={Math.PI / 2} color="black" lineWidth={lineWidth} />
            </mesh>
            {/* Left (-X) */}
            <mesh position={[-width / 2, 0, 0]} rotation={[0, -Math.PI / 2, 0]} userData={{ axis: 'x', sign: -1 }}>
                <planeGeometry args={[width, width]} />
                <meshStandardMaterial color={colors.L} />
                <Edges threshold={Math.PI / 2} color="black" lineWidth={lineWidth} />
            </mesh>
        </group>
    );
};

export default Cubie;

