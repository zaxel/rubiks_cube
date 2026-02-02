export type colorsType = "yellow" | "white" | "blue" | "green" | "orange" | "red";

export type RotationInfo = {
    localAxis: THREE.Vector3;   // ⬅️ not "x" | "y" | "z"
    useDelta: "x" | "y";
    clockwiseSign: 1 | -1;
};

