import { Edges } from '@react-three/drei';
import { colors } from '../const/colors';
import { useEffect, useRef, useState } from 'react';
import type { colorsType } from '../const/types';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';

type CubieType = {
    pos: [number, number, number],
    width: number,
    x: number,
    y: number,
    z: number,
    clickedCobie: [number, number, number] | null,
    setRotateGroup: (pos: [number, number, number] | null) => void,
    controlsRef: any,
    draggingAxis: any;
    setDraggingAxis: (axis: "x" | "y" | "z" | null) => void;
    dragDeltaRef: any;
    setDragDelta: (delta: [number, number]) => void;
    sliceGroupsRef: any;
    cubieRefsRef: any; // Add this
    setCubieRefsRef: (key: string, value: THREE.Group)=>void
    deleteCubieRefsRef: (key: string)=>void
          
    resetRotation: () => void; // Add this
}

const Cubie = ({ pos, width, clickedCobie, setRotateGroup, x, y, z,
    controlsRef, draggingAxis, setDraggingAxis, dragDeltaRef, setDragDelta, 
    sliceGroupsRef, cubieRefsRef, setCubieRefsRef, deleteCubieRefsRef, resetRotation }: CubieType) => {
    
    const lineWidth = 8;
    const groupRef = useRef<THREE.Group>(null!);
    const prevPointer = useRef(new THREE.Vector2());
    const isDragging = useRef(false);

    // Register this cubie
    useEffect(() => {
        if (groupRef.current) {
            setCubieRefsRef(`${x}-${y}-${z}`, groupRef.current);
        }
        return () => {
            deleteCubieRefsRef(`${x}-${y}-${z}`);
        };
    }, [x, y, z]);

    useFrame((state) => {
        if (!groupRef.current) return;
        
        if (isDragging.current && !draggingAxis.current) {
            setDragDelta([state.pointer.x - prevPointer.current.x, state.pointer.y - prevPointer.current.y]);
            directAxis(state);
            prevPointer.current.set(state.pointer.x, state.pointer.y);
            return;
        }

        if (isDragging.current) {
            setDragDelta([state.pointer.x - prevPointer.current.x, state.pointer.y - prevPointer.current.y]);
            rotateSlice();
        }

        prevPointer.current.set(state.pointer.x, state.pointer.y);
    });

    useEffect(() => {
        const onPointerUp = () => {
            isDragging.current = false;
            resetRotation();
            setDraggingAxis(null);
            controlsRef.current.enabled = true;
        };

        window.addEventListener('pointerup', onPointerUp);
        return () => window.removeEventListener('pointerup', onPointerUp);
    }, [clickedCobie]);

    function directAxis(state: any) {
        if (Math.abs(dragDeltaRef.current[0]) + Math.abs(dragDeltaRef.current[1]) < 0.02) return;

        const mouseVec = new THREE.Vector2(dragDeltaRef.current[0], dragDeltaRef.current[1]).normalize();

        const project = (v: THREE.Vector3) => {
            const p = v.clone().project(state.camera);
            return new THREE.Vector2(p.x, p.y).normalize();
        };

        const axes = {
            x: project(new THREE.Vector3(1, 0, 0)),
            y: project(new THREE.Vector3(0, 1, 0)),
            z: project(new THREE.Vector3(0, 0, 1)),
        };

        const axis =
            Math.abs(mouseVec.dot(axes.x)) > Math.abs(mouseVec.dot(axes.y))
                ? Math.abs(mouseVec.dot(axes.x)) > Math.abs(mouseVec.dot(axes.z))
                    ? "y"
                    : "z"
                : Math.abs(mouseVec.dot(axes.y)) > Math.abs(mouseVec.dot(axes.z))
                    ? "x"
                    : "z";
        setDraggingAxis(axis);
    }

    function rotateSlice() {
        if (!clickedCobie || !draggingAxis.current) return;

        const shouldRotate =
            (draggingAxis.current === "x" && x === clickedCobie[0]) ||
            (draggingAxis.current === "y" && y === clickedCobie[1]) ||
            (draggingAxis.current === "z" && z === clickedCobie[2]);

        if (!shouldRotate) return;

        const sliceKey = `${draggingAxis.current}-${clickedCobie[draggingAxis.current === 'x' ? 0 : draggingAxis.current === 'y' ? 1 : 2]}`;
        const sliceGroup = sliceGroupsRef.current[sliceKey];

        if (!sliceGroup) return;

        const sensitivity = 4;
        if (draggingAxis.current === "x")
            sliceGroup.rotation.x -= dragDeltaRef.current[1] * sensitivity;
        if (draggingAxis.current === "y")
            sliceGroup.rotation.y += dragDeltaRef.current[0] * sensitivity;
        if (draggingAxis.current === "z")
            sliceGroup.rotation.z += dragDeltaRef.current[1] * sensitivity;
    }

    const onPointerDownHandler = (e: any) => {
        e.stopPropagation();
        isDragging.current = true;
        setDraggingAxis(null);
        prevPointer.current.set(e.pointer.x, e.pointer.y);
        setRotateGroup([x, y, z]);

        controlsRef.current.enabled = false;
        e.target.setPointerCapture(e.pointerId);
    }

    const onPointerUpHandler = (e: any) => {
        // Handled by the global listener
    }


    return (
        <group ref={groupRef}
            onPointerDown={(e) => onPointerDownHandler(e)}
            onPointerUp={(e) => onPointerUpHandler(e)}
        >
            <mesh position={[pos[0], pos[1], pos[2] + (width / 2)]}>
                <planeGeometry args={[width, width]} />
                {/* <boxGeometry args={[width, width, width]} /> */}
                <meshStandardMaterial color={colors.F} />
                <Edges
                    threshold={Math.PI / 2} // Angle at which edges are drawn
                    color="black"
                    lineWidth={lineWidth}
                />
            </mesh>
            <mesh position={[pos[0], pos[1], pos[2] - (width / 2)]} rotation={[Math.PI, 0, 0]}>
                <planeGeometry args={[width, width]} />
                <meshStandardMaterial color={colors.B} />
                <Edges
                    threshold={Math.PI / 2} // Angle at which edges are drawn
                    color="black"
                    lineWidth={lineWidth}
                />
            </mesh>

            <mesh position={[pos[0], pos[1] + (width / 2), pos[2]]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[width, width]} />
                <meshStandardMaterial color={colors.U} />
                <Edges
                    threshold={Math.PI / 2} // Angle at which edges are drawn
                    color="black"
                    lineWidth={lineWidth}
                />
            </mesh>
            <mesh position={[pos[0], pos[1] - (width / 2), pos[2]]} rotation={[Math.PI / 2, 0, 0]}>
                <planeGeometry args={[width, width]} />
                <meshStandardMaterial color={colors.D} />
                <Edges
                    threshold={Math.PI / 2} // Angle at which edges are drawn
                    color="black"
                    lineWidth={lineWidth}
                />
            </mesh>


            <mesh position={[pos[0] + (width / 2), pos[1], pos[2]]} rotation={[0, Math.PI / 2, 0]}>
                <planeGeometry args={[width, width]} />
                <meshStandardMaterial color={colors.R} />
                <Edges
                    threshold={Math.PI / 2} // Angle at which edges are drawn
                    color="black"
                    lineWidth={lineWidth}
                />
            </mesh>
            <mesh position={[pos[0] - (width / 2), pos[1], pos[2]]} rotation={[0, -Math.PI / 2, 0]}>
                <planeGeometry args={[width, width]} />
                <meshStandardMaterial color={colors.L} />
                <Edges
                    threshold={Math.PI / 2} // Angle at which edges are drawn
                    color="black"
                    lineWidth={lineWidth}
                />
            </mesh>
        </group>
    );
};

export default Cubie;

