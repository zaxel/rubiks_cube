import * as THREE from 'three';
import { type ThreeEvent } from '@react-three/fiber';

export type colorsType = "yellow" | "white" | "blue" | "green" | "orange" | "red";

export type RotationInfoType = { 
    worldAxis: "x" | "y" | "z";
    useDelta: "x" | "y";
    clockwiseSign: 1 | -1;
    sliceKey: string;
};


// export type CubeType = {
//     rotateGroup: [number, number, number] | null,
//     setRotateGroup: (pos: [number, number, number] | null) => void,
//     controlsRef: React.RefObject<OrbitControlsImpl | null>,
//     draggingAxis: React.RefObject<"x" | "y" | "z" | null>;
//     setDraggingAxis: (axis: "x" | "y" | "z" | null) => void;
//     dragDeltaRef: React.RefObject<[number, number]>;
//     setDragDelta: (delta: [number, number]) => void;
//     sliceGroupsRef: React.RefObject<{ [key: string]: THREE.Group }>;
//     cubieRefsRef: React.RefObject<{ [key: string]: THREE.Group }>;
//     setCubieRefsRef: (key: string, value: THREE.Group) => void;
//     deleteCubieRefsRef: (key: string) => void;
//     hasReparentedRef: React.RefObject<Record<string, boolean>>;
//     dragOwnerRef: React.RefObject<THREE.Group | null>;
//     setDragOwner: (group: THREE.Group | null) => void;
//     clickedFaceRef: React.RefObject<"F" | "B" | "U" | "D" | "L" | "R" | null>;
//     activeRotationAxis: React.RefObject<"x" | "y" | "z" | null>;
//     setActiveRotationAxis: (axis: "x" | "y" | "z" | null) => void;
//     resetRotation: () => void;
//     currentFrontFaceRef: React.RefObject<'F' | 'B' | 'U' | 'D' | 'L' | 'R' | null>;
// } 

export type CubieType = {
    pos: [number, number, number],
    width: number,
    x: number,
    y: number,
    z: number,
    onPointerDown: (e: ThreeEvent<PointerEvent>, clickedGroup: THREE.Group) => void,
    setCubieRefsRef: (key: string, value: THREE.Group) => void,
    deleteCubieRefsRef: (key: string) => void,
}


export type RotateSliceTypeP = {
    rotateGroup: [number, number, number] | null,
    activeRotationAxis: React.RefObject<"x" | "y" | "z" | null>,
    cachedRotationInfo: React.RefObject<RotationInfoType | null>,
    dragOwnerRef: React.RefObject<THREE.Group | null>,
    dragDeltaRef: (delta: [number, number]) => void,
    sliceGroupsRef: React.RefObject<{ [key: string]: THREE.Group }> 
}



export type RotateSliceType = {
    cachedRotationInfo: React.RefObject<RotationInfoType | null>,
    dragDeltaRef: (delta: [number, number]) => void,
    sliceGroupsRef: React.RefObject<{ [key: string]: THREE.Group }>
}



export interface FaceHit {
    face: 'F' | 'B' | 'U' | 'D' | 'L' | 'R';
    cubieGroup: THREE.Group;
    faceMesh: THREE.Mesh;
    point: THREE.Vector3;
    axis: 'x' | 'y' | 'z';
    sign: 1 | -1;
    cubeMapPosId: number;
}


export type Enumerate<N extends number, Acc extends number[] = []> = Acc['length'] extends N
    ? Acc[number]
    : Enumerate<N, [...Acc, Acc['length']]>;

export type IntRange<F extends number, T extends number> = Exclude<Enumerate<T>, Enumerate<F>>;

export type ZeroToFiftyThree = IntRange<0, 53>;