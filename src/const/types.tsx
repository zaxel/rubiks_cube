import * as THREE from 'three';
import { type ThreeEvent } from '@react-three/fiber';

export type colorsType = "#FFFF00" | "#CDCDCD" | "#0349BA" | "#04C53D" | "#B3B500" | "#FF2C2D";

export type RotationInfoType = { 
    worldAxis: "x" | "y" | "z";
    useDelta: "x" | "y";
    clockwiseSign: 1 | -1; 
    sliceKey: string;
};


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
    dragDeltaRef: React.RefObject<[number, number]>,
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



export type Move = {
    axis: 'x' | 'y' | 'z';
    sliceIndex: number;
    direction: 1 | -1; // 1 for clockwise, -1 for counter-clockwise
};

export type MoveHistory = Move[];


export type CubeHandle = {
    scrambleCube: (moveCount?: number) => void;
    solveCube: () => void;
    getMoveHistory: () => MoveHistory;
    clearHistory: () => void;
};

export type RebuildCubieKeysFromPositionsProps = {
    cubieRefsRef: React.RefObject<{ [key: string]: THREE.Group }>,
    cubiePositionsRef: React.RefObject<Record<string, [number, number, number]>>
}