import type { SchematicNetLabel } from "circuit-json"
import { symbols, type TextPrimitive } from "schematic-symbols"
import { centeredRect, type RectBounds } from "./geometry"
import {
  getSchematicTextWidth,
  type Polygon,
  polygonBounds,
  rectPolygon,
} from "./schematic-text-geometry"

/** circuit-to-svg writes the text of a symbol label at this font size. */
const SYMBOL_LABEL_FONT_SIZE = 0.18

/** Approximate label bounds shared by collision and movement validation. */
export function getNetLabelBounds(label: SchematicNetLabel): RectBounds {
  const symbolLabelBounds = getSymbolLabelBounds(label)
  if (symbolLabelBounds) return symbolLabelBounds

  const anchorSide = label.anchor_side
  const isVertical = anchorSide === "top" || anchorSide === "bottom"

  if (isVertical) {
    const anchorY = label.anchor_position?.y ?? label.center.y
    const textHalfExtent = ((label.text?.length ?? 8) * 0.13) / 2 + 0.1
    const left = label.center.x - 0.1
    const right = label.center.x + 0.1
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

  const anchorX = label.anchor_position?.x ?? label.center.x
  const halfWidth = Math.abs(label.center.x - anchorX)
  const farHalfWidth = halfWidth + 0.1
  const top = label.center.y + 0.1
  const bottom = label.center.y - 0.1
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
 * Bounds of a label that is drawn as a schematic symbol, such as a supply
 * rail, instead of a flag. circuit-to-svg puts the symbol's port on the label
 * anchor and never rotates the symbol, so `anchor_side` does not change what
 * is drawn. Returns null when the label is drawn as a flag.
 */
function getSymbolLabelBounds(label: SchematicNetLabel): RectBounds | null {
  if (!label.symbol_name) return null
  const symbol = symbols[label.symbol_name as keyof typeof symbols]
  const symbolPort = symbol?.ports[0]
  if (!symbol || !symbolPort) return null

  const drawnShapes: Polygon[] = []
  for (const primitive of symbol.primitives) {
    if (primitive.type === "path") {
      drawnShapes.push(primitive.points)
    }
    if (primitive.type === "circle") {
      drawnShapes.push(
        rectPolygon(
          centeredRect(
            primitive.x,
            primitive.y,
            primitive.radius * 2,
            primitive.radius * 2,
          ),
        ),
      )
    }
    if (primitive.type === "text") {
      const textBounds = getSymbolTextBounds(primitive, label.text)
      if (textBounds) drawnShapes.push(rectPolygon(textBounds))
    }
  }
  if (drawnShapes.length === 0) return null

  const boundsInSymbol = polygonBounds(drawnShapes)
  const anchor = label.anchor_position ?? label.center
  const symbolToSchematicX = anchor.x - symbolPort.x
  const symbolToSchematicY = anchor.y - symbolPort.y
  return {
    left: boundsInSymbol.left + symbolToSchematicX,
    right: boundsInSymbol.right + symbolToSchematicX,
    top: boundsInSymbol.top + symbolToSchematicY,
    bottom: boundsInSymbol.bottom + symbolToSchematicY,
  }
}

/**
 * Bounds of one text of a symbol, in the symbol's own coordinates.
 * circuit-to-svg writes the net name where the symbol says `{REF}` and leaves
 * `{VAL}` empty.
 */
function getSymbolTextBounds(
  textPrimitive: TextPrimitive,
  netName: string,
): RectBounds | null {
  let text = textPrimitive.text
  if (text === "{REF}") text = netName
  if (text === "{VAL}") text = ""
  if (!text) return null
  const width = getSchematicTextWidth(text, SYMBOL_LABEL_FONT_SIZE)

  let left = textPrimitive.x - width / 2
  if (textPrimitive.anchor.includes("left")) left = textPrimitive.x
  if (textPrimitive.anchor.includes("right")) left = textPrimitive.x - width

  let bottom = textPrimitive.y - SYMBOL_LABEL_FONT_SIZE / 2
  if (textPrimitive.anchor.includes("top")) {
    bottom = textPrimitive.y - SYMBOL_LABEL_FONT_SIZE
  }
  if (textPrimitive.anchor.includes("bottom")) bottom = textPrimitive.y

  return {
    left,
    right: left + width,
    top: bottom + SYMBOL_LABEL_FONT_SIZE,
    bottom,
  }
}
