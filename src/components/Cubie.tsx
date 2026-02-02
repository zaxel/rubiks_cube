import { Edges } from '@react-three/drei';
import { colors } from '../const/colors';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import type { CubieType } from '../const/types';



const Cubie = ({x, y, z, pos, width, onPointerDown, setCubieRefsRef, deleteCubieRefsRef}: CubieType) => { 
    const lineWidth = 8;
    const groupRef = useRef<THREE.Group>(null!);

        useEffect(() => {
            if (groupRef.current) {
                setCubieRefsRef(`${x}-${y}-${z}`, groupRef.current);
            }
            return () => {
                deleteCubieRefsRef(`${x}-${y}-${z}`);
            };
        }, [x, y, z]);
    

    return (
        <group ref={groupRef}
            position={pos}
            onPointerDown={(e)=>onPointerDown?.(e, groupRef.current)}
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
