import * as THREE from 'three';
import { FACE_NORMALS } from '../const/faceNormals';
import type { FaceHit, RebuildCubieKeysFromPositionsProps, RotateSliceType } from '../const/types';

/** Determine which cube face is most facing the camera right now. */
export function detectFrontFace(camera: THREE.Camera): "F" | "B" | "U" | "D" | "L" | "R" {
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

export function detectPointerOverFace(
    pointer: THREE.Vector2,          // normalized device coords (-1..1, -1..1)
    camera: THREE.Camera,
    scene: THREE.Scene,
    // Optional: only consider certain layers / objects
    objectsToTest?: THREE.Object3D[]
): FaceHit | null {
    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(pointer, camera);

    // If you pass objectsToTest, use that; otherwise test whole scene
    const targets = objectsToTest || scene.children; // or better: collect all cubie groups beforehand

    const intersects = raycaster.intersectObjects(targets, true);

    for (const intersect of intersects) {
        const obj = intersect.object;

        // We only care about the sticker planes (meshes with userData.face)
        if (obj instanceof THREE.Mesh && obj.userData?.face) {
            const faceData = obj.userData as {
                face: 'F' | 'B' | 'U' | 'D' | 'L' | 'R';
                axis: 'x' | 'y' | 'z';
                sign: 1 | -1;
                cubeMapPosId: number;
            };

            const cubieGroup = obj.parent;

            if (!(cubieGroup instanceof THREE.Group)) {
                console.warn('Unexpected hierarchy — expected group parent');
                continue;
            }

            return {
                face: faceData.face,
                cubieGroup,
                faceMesh: obj,
                point: intersect.point.clone(),
                axis: faceData.axis,
                sign: faceData.sign,
                cubeMapPosId: faceData.cubeMapPosId
            };
        }
    }

    return null;
}

export function rotateSlice({ cachedRotationInfo, dragDeltaRef, sliceGroupsRef }: RotateSliceType) {
    const info = cachedRotationInfo.current;
    if (!info) return;
    const { useDelta, clockwiseSign, sliceKey } = info;

    const axis = sliceKey[0] as 'x' | 'y' | 'z';

    const sensitivity = 3.5;
    const delta = useDelta === 'x' ? dragDeltaRef.current[0] : dragDeltaRef.current[1];
    const rotDelta = delta * sensitivity * clockwiseSign;

    const sliceGroup = sliceGroupsRef.current[sliceKey];

    if (!sliceGroup) {
        return;
    }
    sliceGroup.rotation[axis] += rotDelta;

    sliceGroup.rotation[axis] = THREE.MathUtils.clamp(
        sliceGroup.rotation[axis],
        -Math.PI * 2,
        Math.PI * 2
    );
}

export const cleanupAllSlices = (sliceGroupsRef: React.RefObject<{ [key: string]: THREE.Group }>) => {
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

export function getFixedMapId(
    gridX: number, // 0=left, 2=right
    gridY: number, // 0=bottom, 2=top
    gridZ: number, // 0=back, 2=front
    worldFace: 'F' | 'B' | 'U' | 'D' | 'L' | 'R'
): number {
    let base: number;
    switch (worldFace) {
        case 'F': base = 18; break;
        case 'B': base = 45; break;  // adjust if your B is different
        case 'U': base = 0; break;
        case 'D': base = 27; break;
        case 'L': base = 36; break;
        case 'R': base = 9; break;
        default: return -1;
    }

    let localCol: number;
    let localRow: number;

    switch (worldFace) {
        case 'F':
            localCol = gridX;       // left=0 → col=0
            localRow = 2 - gridY;   // top=2 → row=0
            break;

        case 'U':
            localCol = gridX;       // left → left
            localRow = 2 - gridZ;   // back=0 → row=0 (top when looking down)
            break;

        // Add other faces one by one, test each

        case 'D':
            localCol = gridX;
            localRow = gridZ;       // front=2 → row=0 ? test
            break;

        case 'B':
            localCol = 2 - gridX;   // mirror left/right
            localRow = 2 - gridY;
            break;

        case 'R':
            localCol = 2 - gridZ;   // back → left ?
            localRow = 2 - gridY;
            break;

        case 'L':
            localCol = gridZ;
            localRow = 2 - gridY;
            break;
    }

    const localId = localRow * 3 + localCol;
    return base + localId;
}


// export function rebuildCubieKeysFromPositions({cubieRefsRef, cubiePositionsRef}: RebuildCubieKeysFromPositionsProps) {
//     const newRefs: Record<string, THREE.Group> = {};
//     const newPositions: Record<string, [number, number, number]> = {};

//     Object.values(cubieRefsRef.current).forEach((group) => {
//         if (!group) return;

//         group.updateWorldMatrix(true, false);
//         const worldPos = new THREE.Vector3();
//         group.getWorldPosition(worldPos);

//         // Snap with rounding, but clamp to valid range to avoid -1 or 3
//         const snap = (v: number) => {
//             let idx = Math.round((v / cubieWidth) + offset);
//             idx = Math.max(0, Math.min(dim - 1, idx)); // force clamp
//             return idx;
//         };

//         const gx = snap(worldPos.x);
//         const gy = snap(worldPos.y);
//         const gz = snap(worldPos.z);

//         const key = `${gx}-${gy}-${gz}`;

//         newRefs[key] = group;
//         newPositions[key] = [gx, gy, gz];
//     });

//     cubieRefsRef.current = newRefs;
//     cubiePositionsRef.current = newPositions;
// }



export function rebuildCubieKeysFromPositions({
    cubieRefsRef,
    cubieWidth,
    dim,
    offset
}: {
    cubieRefsRef: React.RefObject<Record<string, THREE.Group>>;
    cubieWidth: number;
    dim: number;
    offset: number;
}): {
    newRefs: Record<string, THREE.Group>;
    newPositions: Record<string, [number, number, number]>;
} {
    const newRefs: Record<string, THREE.Group> = {};
    const newPositions: Record<string, [number, number, number]> = {};

    Object.values(cubieRefsRef.current || {}).forEach((group) => {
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

    return { newRefs, newPositions };
}


export function updateCubeMapPosIdsInSlice({
    axis,
    sliceIndex,
    cubieRefsRef,
    cubieWidth,
    offset
}: {
    axis: 'x' | 'y' | 'z';
    sliceIndex: number;
    cubieRefsRef: React.RefObject<Record<string, THREE.Group>>;
    cubieWidth: number;
    offset: number;
}) {
    if (!cubieRefsRef.current) return;

    const affectedCubies: THREE.Group[] = [];

    Object.values(cubieRefsRef.current).forEach((group) => {
        if (!group) return;
        const pos = new THREE.Vector3();
        group.getWorldPosition(pos);

        const gx = Math.round((pos.x / cubieWidth) + offset);
        const gy = Math.round((pos.y / cubieWidth) + offset);
        const gz = Math.round((pos.z / cubieWidth) + offset);

        let inSlice = false;
        if (axis === 'x') inSlice = gx === sliceIndex;
        else if (axis === 'y') inSlice = gy === sliceIndex;
        else if (axis === 'z') inSlice = gz === sliceIndex;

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

            obj.userData.cubeMapPosId = getFixedMapId(gx, gy, gz, bestFace);
        });
    });
}