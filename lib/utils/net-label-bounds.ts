import type { SchematicNetLabel } from "circuit-json"
import type { RectBounds } from "./geometry"

/** Approximate label bounds shared by collision and movement validation. */
export function getNetLabelBounds(label: SchematicNetLabel): RectBounds {
  const anchorSide = label.anchor_side
  const isVertical = anchorSide === "top" || anchorSide === "bottom"
  const textHalfExtent = ((label.text?.length ?? 8) * 0.13) / 2 + 0.1

  if (isVertical) {
    const left = label.center.x - 0.1
    const right = label.center.x + 0.1
    if (!label.anchor_position) {
      return {
        left,
        right,
        top: label.center.y + textHalfExtent,
        bottom: label.center.y - textHalfExtent,
      }
    }
    const anchorY = label.anchor_position.y
    if (anchorSide === "top") {
      return {
        left,
        right,
        top: anchorY,
        bottom: anchorY - textHalfExtent * 2,
      }
    }
    return { left, right, top: anchorY + textHalfExtent * 2, bottom: anchorY }
  }

  const top = label.center.y + 0.1
  const bottom = label.center.y - 0.1
  if (!label.anchor_position) {
    return {
      left: label.center.x - textHalfExtent,
      right: label.center.x + textHalfExtent,
      top,
      bottom,
    }
  }
  const anchorX = label.anchor_position.x
  const halfWidth = Math.abs(label.center.x - anchorX)
  const farHalfWidth = halfWidth + 0.1
  if (label.center.x >= anchorX) {
    return {
      left: anchorX,
      right: label.center.x + farHalfWidth,
      top,
      bottom,
    }
  }
  return { left: label.center.x - farHalfWidth, right: anchorX, top, bottom }
}
