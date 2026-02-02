// export function getRotationInfo(face: "F" | "B" | "U" | "D" | "L" | "R", dragType: 'horizontal' | 'vertical'): RotationInfo {
//   const horizontalFirst = dragType === 'horizontal';

import type { RotationInfoType } from "../const/types";



export function getRotationInfo(
  face: "F" | "B" | "U" | "D" | "L" | "R",
  dragType: "horizontal" | "vertical"
): RotationInfoType {
  const h = dragType === "horizontal";

  switch (face) {
    // ───────── FRONT / BACK ───────── 
    case "F":
      return h
        ? { worldAxis: "y", useDelta: "x", clockwiseSign: 1 }   // → right = CW
        : { worldAxis: "x", useDelta: "y", clockwiseSign: -1 }; // ↓ down = CW

    case "B":
      return h
        ? { worldAxis: "y", useDelta: "x", clockwiseSign: -1 }
        : { worldAxis: "x", useDelta: "y", clockwiseSign: 1 };

    // ───────── UP / DOWN ─────────
    case "U":
      return h
        ? { worldAxis: "z", useDelta: "x", clockwiseSign: -1 }
        : { worldAxis: "x", useDelta: "y", clockwiseSign: -1 };

    case "D":
      return h
        ? { worldAxis: "z", useDelta: "x", clockwiseSign: -1 }
        : { worldAxis: "x", useDelta: "y", clockwiseSign: -1 };

    // ───────── RIGHT / LEFT ─────────
    case "R":
      return h
        ? { worldAxis: "z", useDelta: "x", clockwiseSign: -1 }  // → right spins front ↓
        : { worldAxis: "y", useDelta: "y", clockwiseSign: 1 };

    case "L":
      return h
        ? { worldAxis: "z", useDelta: "x", clockwiseSign: 1 }
        : { worldAxis: "y", useDelta: "y", clockwiseSign: -1 };
  }
}
