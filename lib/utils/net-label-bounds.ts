import type { SchematicNetLabel } from "circuit-json"
import type { RectBounds } from "./geometry"
import { getSchematicTextWidth } from "./schematic-text-geometry"

// A supply rail symbol as circuit-to-svg draws it for a net label: a stem from
// the label anchor to a short bar, with the net name written flat beyond the
// bar. The sizes follow the rail symbols in schematic-symbols.
const RAIL_SYMBOL_STEM_LENGTH = 0.18
const RAIL_SYMBOL_BAR_WIDTH = 0.24
const RAIL_SYMBOL_TEXT_GAP = 0.05
const RAIL_SYMBOL_TEXT_HEIGHT = 0.18

/** Approximate label bounds shared by collision and movement validation. */
export function getNetLabelBounds(label: SchematicNetLabel): RectBounds {
  const railSymbolBounds = getRailSymbolLabelBounds(label)
  if (railSymbolBounds) return railSymbolBounds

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

/**
 * Bounds of a label that is drawn as a supply rail symbol instead of a flag.
 * The symbol is never rotated, so `anchor_side` does not change what is
 * drawn. Returns null for every other label.
 */
function getRailSymbolLabelBounds(label: SchematicNetLabel): RectBounds | null {
  const pointsUp = label.symbol_name === "rail_up"
  const pointsDown = label.symbol_name === "rail_down"
  if (!pointsUp && !pointsDown) return null

  const anchor = label.anchor_position ?? label.center
  const textWidth = getSchematicTextWidth(
    label.text ?? "",
    RAIL_SYMBOL_TEXT_HEIGHT,
  )
  const width = Math.max(RAIL_SYMBOL_BAR_WIDTH, textWidth)
  const height =
    RAIL_SYMBOL_STEM_LENGTH + RAIL_SYMBOL_TEXT_GAP + RAIL_SYMBOL_TEXT_HEIGHT
  const left = anchor.x - width / 2
  const right = anchor.x + width / 2
  if (pointsUp) {
    return { left, right, top: anchor.y + height, bottom: anchor.y }
  }
  return { left, right, top: anchor.y, bottom: anchor.y - height }
}
