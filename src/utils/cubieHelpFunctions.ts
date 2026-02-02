import * as THREE from 'three';
import { FACE_NORMALS } from '../const/faceNormals';
import type { RotateSliceType } from '../const/types';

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



export function rotateSlice({ rotateGroup, activeRotationAxis, cachedRotationInfo, dragOwnerRef, dragDeltaRef, sliceGroupsRef }: RotateSliceType) {
    if (!activeRotationAxis.current || !cachedRotationInfo.current || !dragOwnerRef.current) {
        return;
    }

    const axis = activeRotationAxis.current;
    const { useDelta, clockwiseSign } = cachedRotationInfo.current;

    const sensitivity = 5.0;   
    const delta = useDelta === 'x' ? dragDeltaRef.current[0] : dragDeltaRef.current[1];
    const rotDelta = delta * sensitivity * clockwiseSign;

    let sliceIndex = rotateGroup ? (axis === 'x' ? rotateGroup[0] : axis === 'y' ? rotateGroup[1] : rotateGroup[2]) : null;

    const sliceKey = `${axis}-${sliceIndex}`;
    const sliceGroup = sliceGroupsRef.current[sliceKey];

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




