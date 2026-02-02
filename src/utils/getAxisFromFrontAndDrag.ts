export function getAxisFromFrontAndDrag(
    front: "F" | "B" | "U" | "D" | "L" | "R",
    dragType: "horizontal" | "vertical",
    rightHalf: boolean,
    topHalf: boolean
): "x" | "y" | "z" | null {
    // Classic Rubik's rules – examples (adjust signs/directions to your coordinate system)

    if (front === "F") {
        if (dragType === "horizontal") return rightHalf ? "y" : "y"; // right = y CW, left = y CCW
        if (dragType === "vertical")   return topHalf   ? "x" : "x"; // top = x CW, bottom = x CCW
    }

    if (front === "R") {
        if (dragType === "horizontal") return "z";
        if (dragType === "vertical")   return "y";
    }

    // ... add cases for B, L, U, D
    // You can find standard tables online or derive from your coordinate system

    return null; // fallback → no rotation or use old logic
}