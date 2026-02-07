import { Edges } from '@react-three/drei';
import { colors } from '../const/colors';
import { useCallback, useEffect, useRef } from 'react';
import * as THREE from 'three';
import type { CubieType } from '../const/types';
import { getFixedMapId } from '../utils/cubieHelpFunctions';
import { dim } from '../const';



const Cubie = ({ x, y, z, pos, width, onPointerDown, setCubieRefsRef, deleteCubieRefsRef }: CubieType) => {
    const lineWidth = 5;
    const groupRef = useRef<THREE.Group>(null!);

    const handlePointerOver = useCallback(() => {
        document.body.style.cursor = 'pointer';
    }, []);

    const handlePointerOut = useCallback(() => {
        document.body.style.cursor = 'auto';
    }, []);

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
            onPointerDown={(e) => onPointerDown?.(e, groupRef.current)}
            onPointerOver={handlePointerOver}
            onPointerOut={handlePointerOut}
        >
            {/* Front (+Z) */}
            <mesh position={[0, 0, width / 2]} userData={{ axis: 'z', sign: 1, face: 'F', cubeMapPosId: getFixedMapId(x, y, z, 'F') }}>
                <planeGeometry args={[width, width]} />
                <meshStandardMaterial color={z === dim - 1 ? colors.F : "black"} />
                <Edges threshold={Math.PI / 2} color="black" lineWidth={lineWidth} />
            </mesh>
            {/* Back (-Z) */}
            <mesh position={[0, 0, -width / 2]} rotation={[Math.PI, 0, 0]} userData={{ axis: 'z', sign: -1, face: 'B', cubeMapPosId: getFixedMapId(x, y, z, 'B') }}>
                <planeGeometry args={[width, width]} />
                <meshStandardMaterial color={z === 0 ? colors.B : "black"} />
                <Edges threshold={Math.PI / 2} color="black" lineWidth={lineWidth} />
            </mesh>
            {/* Up (+Y) */}
            <mesh position={[0, width / 2, 0]} rotation={[-Math.PI / 2, 0, 0]} userData={{ axis: 'y', sign: 1, face: 'U', cubeMapPosId: getFixedMapId(x, y, z, 'U') }}>
                <planeGeometry args={[width, width]} />
                <meshStandardMaterial color={y === dim - 1 ? colors.U : "black"} />
                <Edges threshold={Math.PI / 2} color="black" lineWidth={lineWidth} />
            </mesh>
            {/* Down (-Y) */}
            <mesh position={[0, -width / 2, 0]} rotation={[Math.PI / 2, 0, 0]} userData={{ axis: 'y', sign: -1, face: 'D', cubeMapPosId: getFixedMapId(x, y, z, 'D') }}>
                <planeGeometry args={[width, width]} />
                <meshStandardMaterial color={y === 0 ? colors.D : "black"} />
                <Edges threshold={Math.PI / 2} color="black" lineWidth={lineWidth} />
            </mesh>
            {/* Right (+X) */}
            <mesh position={[width / 2, 0, 0]} rotation={[0, Math.PI / 2, 0]} userData={{ axis: 'x', sign: 1, face: 'R', cubeMapPosId: getFixedMapId(x, y, z, 'R') }}>
                <planeGeometry args={[width, width]} />
                <meshStandardMaterial color={x === dim - 1 ? colors.R : "black"} />
                <Edges threshold={Math.PI / 2} color="black" lineWidth={lineWidth} />
            </mesh>
            {/* Left (-X) */}
            <mesh position={[-width / 2, 0, 0]} rotation={[0, -Math.PI / 2, 0]} userData={{ axis: 'x', sign: -1, face: 'L', cubeMapPosId: getFixedMapId(x, y, z, 'L') }}>
                <planeGeometry args={[width, width]} />
                <meshStandardMaterial color={x === 0 ? colors.L : "black"} />
                <Edges threshold={Math.PI / 2} color="black" lineWidth={lineWidth} />
            </mesh>
        </group>
    );
};

export default Cubie;
