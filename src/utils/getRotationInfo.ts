import type { FaceHit, RotationInfoType } from "../const/types";



export function getRotationInfo(
  face: "F" | "B" | "U" | "D" | "L" | "R",
  dragType: "horizontal" | "vertical",
  clickedCubieFace: FaceHit | null,
): RotationInfoType {
  const h = dragType === "horizontal";
  const coubieFace = clickedCubieFace?.cubeMapPosId ?? 5;

  switch (face) {
    // ───────── FRONT ───────── 
    case "F":
      if (h) {
        switch (coubieFace) {
          //T
          case 0:
          case 1:
          case 2:
            return { worldAxis: "z", sliceKey: "z-2", useDelta: "x", clockwiseSign: -1 } // top row
          case 3:
          case 4:
          case 5:
            return { worldAxis: "z", sliceKey: "z-1", useDelta: "x", clockwiseSign: -1 } // middle row
          case 6:
          case 7:
          case 8:
            return { worldAxis: "z", sliceKey: "z-0", useDelta: "x", clockwiseSign: -1 } // bottom row

          //F
          case 18:
          case 19:
          case 20:
            return { worldAxis: "y", sliceKey: "y-2", useDelta: "x", clockwiseSign: 1 }
          case 21:
          case 22:
          case 23:
            return { worldAxis: "y", sliceKey: "y-1", useDelta: "x", clockwiseSign: 1 }
          case 24:
          case 25:
          case 26:
            return { worldAxis: "y", sliceKey: "y-0", useDelta: "x", clockwiseSign: 1 }

          //L
          case 36:
          case 37:
          case 38:
            return { worldAxis: "y", sliceKey: "y-2", useDelta: "x", clockwiseSign: 1 }
          case 39:
          case 40:
          case 41:
            return { worldAxis: "y", sliceKey: "y-1", useDelta: "x", clockwiseSign: 1 }
          case 42:
          case 43:
          case 44:
            return { worldAxis: "y", sliceKey: "y-0", useDelta: "x", clockwiseSign: 1 }

          //B
          case 27:
          case 28:
          case 29:
            return { worldAxis: "z", sliceKey: "z-0", useDelta: "x", clockwiseSign: 1 }
          case 30:
          case 31:
          case 32:
            return { worldAxis: "z", sliceKey: "z-1", useDelta: "x", clockwiseSign: 1 }
          case 33:
          case 34:
          case 35:
            return { worldAxis: "z", sliceKey: "z-2", useDelta: "x", clockwiseSign: 1 }

          //R
          case 9:
          case 10:
          case 11:
            return { worldAxis: "y", sliceKey: "y-2", useDelta: "x", clockwiseSign: 1 }
          case 12:
          case 13:
          case 14:
            return { worldAxis: "y", sliceKey: "y-1", useDelta: "x", clockwiseSign: 1 }
          case 15:
          case 16:
          case 17:
            return { worldAxis: "y", sliceKey: "y-0", useDelta: "x", clockwiseSign: 1 }
        }
      } else {
        switch (coubieFace) {
          //T
          case 0:
          case 3:
          case 6:
            return { worldAxis: "x", sliceKey: "x-0", useDelta: "y", clockwiseSign: -1 }
          case 1:
          case 4:
          case 7:
            return { worldAxis: "x", sliceKey: "x-1", useDelta: "y", clockwiseSign: -1 }
          case 2:
          case 5:
          case 8:
            return { worldAxis: "x", sliceKey: "x-2", useDelta: "y", clockwiseSign: -1 }

          //F
          case 18:
          case 21:
          case 24:
            return { worldAxis: "x", sliceKey: "x-0", useDelta: "y", clockwiseSign: -1 }
          case 19:
          case 22:
          case 25:
            return { worldAxis: "x", sliceKey: "x-1", useDelta: "y", clockwiseSign: -1 }
          case 20:
          case 23:
          case 26:
            return { worldAxis: "x", sliceKey: "x-2", useDelta: "y", clockwiseSign: -1 }

          //L
          case 36:
          case 39:
          case 42:
            return { worldAxis: "z", sliceKey: "z-0", useDelta: "y", clockwiseSign: -1 }
          case 37:
          case 40:
          case 43:
            return { worldAxis: "z", sliceKey: "z-1", useDelta: "y", clockwiseSign: -1 }
          case 38:
          case 41:
          case 44:
            return { worldAxis: "z", sliceKey: "z-2", useDelta: "y", clockwiseSign: -1 }

          //B
          case 27:
          case 30:
          case 33:
            return { worldAxis: "x", sliceKey: "x-0", useDelta: "y", clockwiseSign: -1 }
          case 28:
          case 31:
          case 34:
            return { worldAxis: "x", sliceKey: "x-1", useDelta: "y", clockwiseSign: -1 }
          case 29:
          case 32:
          case 35:
            return { worldAxis: "x", sliceKey: "x-2", useDelta: "y", clockwiseSign: -1 }

          //R
          case 9:
          case 12:
          case 15:
            return { worldAxis: "z", sliceKey: "z-2", useDelta: "y", clockwiseSign: 1 }
          case 10:
          case 13:
          case 16:
            return { worldAxis: "z", sliceKey: "z-1", useDelta: "y", clockwiseSign: 1 }
          case 11:
          case 14:
          case 17:
            return { worldAxis: "z", sliceKey: "z-0", useDelta: "y", clockwiseSign: 1 }
        }
      }
      break;

    // ───────── LEFT ───────── 
    case "L":
      if (h) {
        switch (coubieFace) {
          //T
          case 8:
          case 5:
          case 2:
            return { worldAxis: "x", sliceKey: "x-2", useDelta: "x", clockwiseSign: 1 } // top row
          case 7:
          case 4:
          case 1:
            return { worldAxis: "x", sliceKey: "x-1", useDelta: "x", clockwiseSign: 1 } // middle row
          case 6:
          case 3:
          case 0:
            return { worldAxis: "x", sliceKey: "x-0", useDelta: "x", clockwiseSign: 1 } // bottom row

          //F
          case 36:
          case 37:
          case 38:
            return { worldAxis: "y", sliceKey: "y-2", useDelta: "x", clockwiseSign: 1 }
          case 39:
          case 40:
          case 41:
            return { worldAxis: "y", sliceKey: "y-1", useDelta: "x", clockwiseSign: 1 }
          case 42:
          case 43:
          case 44:
            return { worldAxis: "y", sliceKey: "y-0", useDelta: "x", clockwiseSign: 1 }


          //L
          case 45:
          case 46:
          case 47:
            return { worldAxis: "y", sliceKey: "y-2", useDelta: "x", clockwiseSign: 1 }
          case 48:
          case 49:
          case 50:
            return { worldAxis: "y", sliceKey: "y-1", useDelta: "x", clockwiseSign: 1 }
          case 51:
          case 52:
          case 53:
            return { worldAxis: "y", sliceKey: "y-0", useDelta: "x", clockwiseSign: 1 }

          //B
          case 27:
          case 30:
          case 33:
            return { worldAxis: "x", sliceKey: "x-0", useDelta: "x", clockwiseSign: -1 }
          case 28:
          case 31:
          case 34:
            return { worldAxis: "x", sliceKey: "x-1", useDelta: "x", clockwiseSign: -1 }
          case 29:
          case 32:
          case 35:
            return { worldAxis: "x", sliceKey: "x-2", useDelta: "x", clockwiseSign: -1 }

          //R
          case 18:
          case 19:
          case 20:
            return { worldAxis: "y", sliceKey: "y-2", useDelta: "x", clockwiseSign: 1 }
          case 21:
          case 22:
          case 23:
            return { worldAxis: "y", sliceKey: "y-1", useDelta: "x", clockwiseSign: 1 }
          case 24:
          case 25:
          case 26:
            return { worldAxis: "y", sliceKey: "y-0", useDelta: "x", clockwiseSign: 1 }
        }
      } else {
        switch (coubieFace) {
          //T
          case 8:
          case 7:
          case 6:
            return { worldAxis: "z", sliceKey: "z-0", useDelta: "y", clockwiseSign: -1 }
          case 5:
          case 4:
          case 3:
            return { worldAxis: "z", sliceKey: "z-1", useDelta: "y", clockwiseSign: -1 }
          case 2:
          case 1:
          case 0:
            return { worldAxis: "z", sliceKey: "z-2", useDelta: "y", clockwiseSign: -1 }

          //F
          case 36:
          case 39:
          case 42:
            return { worldAxis: "z", sliceKey: "z-0", useDelta: "y", clockwiseSign: -1 }
          case 37:
          case 40:
          case 43:
            return { worldAxis: "z", sliceKey: "z-1", useDelta: "y", clockwiseSign: -1 }
          case 38:
          case 41:
          case 44:
            return { worldAxis: "z", sliceKey: "z-2", useDelta: "y", clockwiseSign: -1 }


          //L
          case 45:
          case 48:
          case 51:
            return { worldAxis: "x", sliceKey: "x-2", useDelta: "y", clockwiseSign: 1 }
          case 46:
          case 49:
          case 52:
            return { worldAxis: "x", sliceKey: "x-1", useDelta: "y", clockwiseSign: 1 }
          case 47:
          case 50:
          case 53:
            return { worldAxis: "x", sliceKey: "x-0", useDelta: "y", clockwiseSign: 1 }

          //B
          case 27:
          case 28:
          case 29:
            return { worldAxis: "z", sliceKey: "z-0", useDelta: "y", clockwiseSign: -1 }
          case 30:
          case 31:
          case 32:
            return { worldAxis: "z", sliceKey: "z-1", useDelta: "y", clockwiseSign: -1 }
          case 33:
          case 34:
          case 35:
            return { worldAxis: "z", sliceKey: "z-2", useDelta: "y", clockwiseSign: -1 }

          //R
          case 18:
          case 21:
          case 24:
            return { worldAxis: "x", sliceKey: "x-0", useDelta: "y", clockwiseSign: -1 }
          case 19:
          case 22:
          case 25:
            return { worldAxis: "x", sliceKey: "x-1", useDelta: "y", clockwiseSign: -1 }
          case 20:
          case 23:
          case 26:
            return { worldAxis: "x", sliceKey: "x-2", useDelta: "y", clockwiseSign: -1 }
        }
      }
      break;

    // ───────── RIGHT ───────── 
    case "R":
      if (h) {
        switch (coubieFace) {
          //T
          case 0:
          case 3:
          case 6:
            return { worldAxis: "x", sliceKey: "x-0", useDelta: "x", clockwiseSign: -1 } // top row
          case 1:
          case 4:
          case 7:
            return { worldAxis: "x", sliceKey: "x-1", useDelta: "x", clockwiseSign: -1 } // middle row
          case 2:
          case 5:
          case 8:
            return { worldAxis: "x", sliceKey: "x-2", useDelta: "x", clockwiseSign: -1 } // bottom row


          //F
          case 9:
          case 10:
          case 11:
            return { worldAxis: "y", sliceKey: "y-2", useDelta: "x", clockwiseSign: 1 }
          case 12:
          case 13:
          case 14:
            return { worldAxis: "y", sliceKey: "y-1", useDelta: "x", clockwiseSign: 1 }
          case 15:
          case 16:
          case 17:
            return { worldAxis: "y", sliceKey: "y-0", useDelta: "x", clockwiseSign: 1 }


          //L
          case 18:
          case 19:
          case 20:
            return { worldAxis: "y", sliceKey: "y-2", useDelta: "x", clockwiseSign: 1 }
          case 21:
          case 22:
          case 23:
            return { worldAxis: "y", sliceKey: "y-1", useDelta: "x", clockwiseSign: 1 }
          case 24:
          case 25:
          case 26:
            return { worldAxis: "y", sliceKey: "y-0", useDelta: "x", clockwiseSign: 1 }

          //R
          case 45:
          case 46:
          case 47:
            return { worldAxis: "y", sliceKey: "y-2", useDelta: "x", clockwiseSign: 1 }
          case 48:
          case 49:
          case 50:
            return { worldAxis: "y", sliceKey: "y-1", useDelta: "x", clockwiseSign: 1 }
          case 51:
          case 52:
          case 53:
            return { worldAxis: "y", sliceKey: "y-0", useDelta: "x", clockwiseSign: 1 }

          //B
          case 27:
          case 30:
          case 33:
            return { worldAxis: "x", sliceKey: "x-0", useDelta: "x", clockwiseSign: 1 }
          case 28:
          case 31:
          case 34:
            return { worldAxis: "x", sliceKey: "x-1", useDelta: "x", clockwiseSign: 1 }
          case 29:
          case 32:
          case 35:
            return { worldAxis: "x", sliceKey: "x-2", useDelta: "x", clockwiseSign: 1 }
        }
      } else {
        switch (coubieFace) {
          //T
          case 8:
          case 7:
          case 6:
            return { worldAxis: "z", sliceKey: "z-0", useDelta: "y", clockwiseSign: 1 }
          case 5:
          case 4:
          case 3:
            return { worldAxis: "z", sliceKey: "z-1", useDelta: "y", clockwiseSign: 1 }
          case 2:
          case 1:
          case 0:
            return { worldAxis: "z", sliceKey: "z-2", useDelta: "y", clockwiseSign: 1 }

          //F
          case 9:
          case 12:
          case 15:
            return { worldAxis: "z", sliceKey: "z-2", useDelta: "y", clockwiseSign: 1 }
          case 10:
          case 13:
          case 16:
            return { worldAxis: "z", sliceKey: "z-1", useDelta: "y", clockwiseSign: 1 }
          case 11:
          case 14:
          case 17:
            return { worldAxis: "z", sliceKey: "z-0", useDelta: "y", clockwiseSign: 1 }


          //L
          case 18:
          case 21:
          case 24:
            return { worldAxis: "x", sliceKey: "x-0", useDelta: "y", clockwiseSign: -1 }
          case 19:
          case 22:
          case 25:
            return { worldAxis: "x", sliceKey: "x-1", useDelta: "y", clockwiseSign: -1 }
          case 20:
          case 23:
          case 26:
            return { worldAxis: "x", sliceKey: "x-2", useDelta: "y", clockwiseSign: -1 }


          //R
          case 45:
          case 48:
          case 51:
            return { worldAxis: "x", sliceKey: "x-2", useDelta: "y", clockwiseSign: 1 }
          case 46:
          case 49:
          case 52:
            return { worldAxis: "x", sliceKey: "x-1", useDelta: "y", clockwiseSign: 1 }
          case 47:
          case 50:
          case 53:
            return { worldAxis: "x", sliceKey: "x-0", useDelta: "y", clockwiseSign: 1 }

          //B
          case 27:
          case 28:
          case 29:
            return { worldAxis: "z", sliceKey: "z-0", useDelta: "y", clockwiseSign: 1 }
          case 30:
          case 31:
          case 32:
            return { worldAxis: "z", sliceKey: "z-1", useDelta: "y", clockwiseSign: 1 }
          case 33:
          case 34:
          case 35:
            return { worldAxis: "z", sliceKey: "z-2", useDelta: "y", clockwiseSign: 1 }
        }
      }
      break;

    // ───────── BACK ───────── 
    case "B":
      if (h) {
        switch (coubieFace) {
          //T
          case 0:
          case 1:
          case 2:
            return { worldAxis: "z", sliceKey: "z-2", useDelta: "x", clockwiseSign: 1 } // top row
          case 3:
          case 4:
          case 5:
            return { worldAxis: "z", sliceKey: "z-1", useDelta: "x", clockwiseSign: 1 } // middle row
          case 6:
          case 7:
          case 8:
            return { worldAxis: "z", sliceKey: "z-0", useDelta: "x", clockwiseSign: 1 } // bottom row


          //F
          case 45:
          case 46:
          case 47:
            return { worldAxis: "y", sliceKey: "y-2", useDelta: "x", clockwiseSign: 1 }
          case 48:
          case 49:
          case 50:
            return { worldAxis: "y", sliceKey: "y-1", useDelta: "x", clockwiseSign: 1 }
          case 51:
          case 52:
          case 53:
            return { worldAxis: "y", sliceKey: "y-0", useDelta: "x", clockwiseSign: 1 }

          //L
          case 9:
          case 10:
          case 11:
            return { worldAxis: "y", sliceKey: "y-2", useDelta: "x", clockwiseSign: 1 }
          case 12:
          case 13:
          case 14:
            return { worldAxis: "y", sliceKey: "y-1", useDelta: "x", clockwiseSign: 1 }
          case 15:
          case 16:
          case 17:
            return { worldAxis: "y", sliceKey: "y-0", useDelta: "x", clockwiseSign: 1 }

          //R
          case 36:
          case 37:
          case 38:
            return { worldAxis: "y", sliceKey: "y-2", useDelta: "x", clockwiseSign: 1 }
          case 39:
          case 40:
          case 41:
            return { worldAxis: "y", sliceKey: "y-1", useDelta: "x", clockwiseSign: 1 }
          case 42:
          case 43:
          case 44:
            return { worldAxis: "y", sliceKey: "y-0", useDelta: "x", clockwiseSign: 1 }

          //B
          case 27:
          case 28:
          case 29:
            return { worldAxis: "z", sliceKey: "z-0", useDelta: "x", clockwiseSign: -1 }
          case 30:
          case 31:
          case 32:
            return { worldAxis: "z", sliceKey: "z-1", useDelta: "x", clockwiseSign: -1 }
          case 33:
          case 34:
          case 35:
            return { worldAxis: "z", sliceKey: "z-2", useDelta: "x", clockwiseSign: -1 }
        }
      } else {
        switch (coubieFace) {
          //T
          case 0:
          case 3:
          case 6:
            return { worldAxis: "x", sliceKey: "x-0", useDelta: "y", clockwiseSign: 1 }
          case 1:
          case 4:
          case 7:
            return { worldAxis: "x", sliceKey: "x-1", useDelta: "y", clockwiseSign: 1 }
          case 2:
          case 5:
          case 8:
            return { worldAxis: "x", sliceKey: "x-2", useDelta: "y", clockwiseSign: 1 }

          //F
          case 45:
          case 48:
          case 51:
            return { worldAxis: "x", sliceKey: "x-2", useDelta: "y", clockwiseSign: 1 }
          case 46:
          case 49:
          case 52:
            return { worldAxis: "x", sliceKey: "x-1", useDelta: "y", clockwiseSign: 1 }
          case 47:
          case 50:
          case 53:
            return { worldAxis: "x", sliceKey: "x-0", useDelta: "y", clockwiseSign: 1 }

          //L
          case 9:
          case 12:
          case 15:
            return { worldAxis: "z", sliceKey: "z-2", useDelta: "y", clockwiseSign: 1 }
          case 10:
          case 13:
          case 16:
            return { worldAxis: "z", sliceKey: "z-1", useDelta: "y", clockwiseSign: 1 }
          case 11:
          case 14:
          case 17:
            return { worldAxis: "z", sliceKey: "z-0", useDelta: "y", clockwiseSign: 1 }


          //R
          case 36:
          case 39:
          case 42:
            return { worldAxis: "z", sliceKey: "z-0", useDelta: "y", clockwiseSign: -1 }
          case 37:
          case 40:
          case 43:
            return { worldAxis: "z", sliceKey: "z-1", useDelta: "y", clockwiseSign: -1 }
          case 38:
          case 41:
          case 44:
            return { worldAxis: "z", sliceKey: "z-2", useDelta: "y", clockwiseSign: -1 }

          //B
          case 27:
          case 30:
          case 33:
            return { worldAxis: "x", sliceKey: "x-0", useDelta: "y", clockwiseSign: 1 }
          case 28:
          case 31:
          case 34:
            return { worldAxis: "x", sliceKey: "x-1", useDelta: "y", clockwiseSign: 1 }
          case 29:
          case 32:
          case 35:
            return { worldAxis: "x", sliceKey: "x-2", useDelta: "y", clockwiseSign: 1 }
        }
      }
      break;

  }
  // return {
  //   worldAxis: "y",
  //   useDelta: "x",
  //   clockwiseSign: 1,
  //   sliceKey: "y-0",
  // };
}


export function getRotationInfoP(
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
