import * as THREE from 'three';
import { FACE_NORMALS } from '../const/faceNormals';
import { getFixedMapId } from './cubieHelpFunctions';

export function checkIfCubeSolved({
    cubieRefsRef,
    cubieWidth,
    offset
}: {
    cubieRefsRef: React.RefObject<Record<string, THREE.Group>>;
    cubieWidth: number;
    offset: number;
}): boolean {
    if (!cubieRefsRef.current) return false;

    let allCorrect = true;

    Object.values(cubieRefsRef.current).forEach((cubie) => {
        if (!cubie || !allCorrect) return; // Early exit if already found mismatch

        cubie.traverse((obj) => {
            if (!(obj instanceof THREE.Mesh) || !obj.userData?.face) return;

            const cubeMapPosId = obj.userData.cubeMapPosId;
            
            // Get current position
            const worldPos = new THREE.Vector3();
            cubie.getWorldPosition(worldPos);
            const gx = Math.round((worldPos.x / cubieWidth) + offset);
            const gy = Math.round((worldPos.y / cubieWidth) + offset);
            const gz = Math.round((worldPos.z / cubieWidth) + offset);

            // Get current facing direction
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

            // Find which face this sticker is currently pointing at
            let currentFace: 'U' | 'D' | 'F' | 'B' | 'L' | 'R' | null = null;
            let bestDot = 0.707; // cos(45°)

            FACE_NORMALS.forEach((candidate) => {
                const dot = worldNormal.dot(candidate.normal);
                if (dot > bestDot) {
                    bestDot = dot;
                    currentFace = candidate.face;
                }
            });

            if (!currentFace) {
                allCorrect = false;
                return;
            }

            // Check if current position matches the expected solved position
            const currentMapId = getFixedMapId(gx, gy, gz, currentFace);
            
            if (currentMapId !== cubeMapPosId) {
                allCorrect = false;
            }
        });
    });

    return allCorrect;
}