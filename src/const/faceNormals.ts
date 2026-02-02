 import * as THREE from 'three';
 // Precompute the six face normals once
export const FACE_NORMALS: { face: "F" | "B" | "U" | "D" | "L" | "R", normal: THREE.Vector3 }[] = [
    { face: 'R', normal: new THREE.Vector3(1, 0, 0) },
    { face: 'L', normal: new THREE.Vector3(-1, 0, 0) },
    { face: 'U', normal: new THREE.Vector3(0, 1, 0) },
    { face: 'D', normal: new THREE.Vector3(0, -1, 0) },
    { face: 'F', normal: new THREE.Vector3(0, 0, 1) },
    { face: 'B', normal: new THREE.Vector3(0, 0, -1) },
];