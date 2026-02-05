export function getSliceIndex(
  face: "F" | "B" | "U" | "D" | "L" | "R",
  rotateGroup: [number, number, number] | null
) {
  switch (face) {
    case "L":
    case "R":
      return rotateGroup?.[0]; // X slice
    case "U":
    case "D":
      return rotateGroup?.[1]; // Y slice
    case "F":
    case "B":
      return rotateGroup?.[2]; // Z slice
  }
}