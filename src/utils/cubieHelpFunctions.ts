import * as THREE from 'three';
import { FACE_NORMALS } from '../const/faceNormals';
import type { FaceHit, RotateSliceType, RotateSliceTypeU } from '../const/types';
import { FACE_OFFSETS } from '../const/faceOffsets';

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

            // Optional: you can add extra filters here, e.g.
            // if (faceData.sign === -1) continue; // only front-facing stickers, etc.

            // Found the first valid sticker face
            const cubieGroup = obj.parent; // assuming the planes are direct children of the cubie group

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

    // if (!sliceKey|| !sliceGroupsRef.current ) {
    //     return;
    // }
    // const sliceKey = "x-0"

    // const axis = activeRotationAxis.current;
    // const { useDelta, clockwiseSign, sliceKey } = cachedRotationInfo.current;
    const axis = sliceKey[0] as 'x' | 'y' | 'z';
    // console.log(axis)

    const sensitivity = 5.0;
    const delta = useDelta === 'x' ? dragDeltaRef.current[0] : dragDeltaRef.current[1];
    // console.log(delta)
    const rotDelta = delta * sensitivity * clockwiseSign;

    // const sliceIndex = rotateGroup ? (axis === 'x' ? rotateGroup[0] : axis === 'y' ? rotateGroup[1] : rotateGroup[2]) : null;

    // const sliceKey = `${axis}-${sliceIndex}`;


    const sliceGroup = sliceGroupsRef.current[sliceKey];
    // console.log(sliceKey)

    // console.log({sliceIndex})
    // console.log({sliceKey})

    if (!sliceGroup) {
        return;
    }
    sliceGroup.rotation[axis] += rotDelta;


    sliceGroup.rotation[axis] = THREE.MathUtils.clamp(
        sliceGroup.rotation[axis],
        -Math.PI,
        Math.PI
    );
}


export function rotateSliceP({ rotateGroup, activeRotationAxis, cachedRotationInfo, dragOwnerRef, dragDeltaRef, sliceGroupsRef }: RotateSliceType) {
    if (!activeRotationAxis.current || !cachedRotationInfo.current || !dragOwnerRef.current) {
        return;
    }
    // const sliceKey = "x-0"

    const axis = activeRotationAxis.current;
    const { useDelta, clockwiseSign, sliceKey } = cachedRotationInfo.current;
    // const axis = sliceKey[0] as 'x' | 'y' | 'z'; 
    // console.log(axis)

    const sensitivity = 5.0;
    const delta = useDelta === 'x' ? dragDeltaRef.current[0] : dragDeltaRef.current[1];
    // console.log(delta)
    const rotDelta = delta * sensitivity * clockwiseSign;

    // const sliceIndex = rotateGroup ? (axis === 'x' ? rotateGroup[0] : axis === 'y' ? rotateGroup[1] : rotateGroup[2]) : null;

    // const sliceKey = `${axis}-${sliceIndex}`;


    const sliceGroup = sliceGroupsRef.current[sliceKey];
    // console.log(sliceKey)

    // console.log({sliceIndex})
    // console.log({sliceKey})

    if (!sliceGroup) {
        return;
    }
    sliceGroup.rotation[axis] += rotDelta;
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