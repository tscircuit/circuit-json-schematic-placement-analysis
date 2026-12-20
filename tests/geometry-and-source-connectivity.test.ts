import { describe, expect, test } from "bun:test"
import type { CircuitJson } from "circuit-json"
import { minTranslationVector, rectOverlap } from "../lib/utils/geometry"
import { getSourceConnectivity } from "../lib/utils/source-connectivity"

describe("minTranslationVector", () => {
  test("fully separates a rectangle nested inside a larger rectangle", () => {
    const inner = { left: 2, right: 4, bottom: 0, top: 10 }
    const outer = { left: 0, right: 10, bottom: 0, top: 10 }

    const shift = minTranslationVector(inner, outer)
    expect(shift).not.toBeNull()
    const translated = {
      left: inner.left + shift!.dx,
      right: inner.right + shift!.dx,
      bottom: inner.bottom + shift!.dy,
      top: inner.top + shift!.dy,
    }
    expect(rectOverlap(translated, outer)).toBeNull()
    expect(shift).toEqual({ dx: -4, dy: 0 })
  })

  test("picks the true shortest separation axis when nested along one axis", () => {
    const inner = { left: 4, right: 6, bottom: 0, top: 2 }
    const outer = { left: 0, right: 10, bottom: -1, top: 3 }

    const shift = minTranslationVector(inner, outer, 0.5)
    expect(shift).not.toBeNull()
    const translated = {
      left: inner.left + shift!.dx,
      right: inner.right + shift!.dx,
      bottom: inner.bottom + shift!.dy,
      top: inner.top + shift!.dy,
    }
    expect(rectOverlap(translated, outer)).toBeNull()
    // Separating vertically needs 3 + 0.5 = 3.5, while horizontally needs 6 + 0.5 = 6.5.
    expect(shift).toEqual({ dx: 0, dy: -3.5 })
  })

  test("preserves existing behavior for partially overlapping rectangles", () => {
    const a = { left: 0, right: 4, bottom: 0, top: 4 }
    const b = { left: 3, right: 7, bottom: 1, top: 5 }
    expect(minTranslationVector(a, b, 0.5)).toEqual({ dx: -1.5, dy: 0 })
  })
})

describe("getSourceConnectivity", () => {
  test("does not merge unrelated nets through empty string IDs", () => {
    const circuitJson = [
      {
        type: "source_trace",
        source_trace_id: "trace_1",
        connected_source_port_ids: ["port_a", ""],
        connected_source_net_ids: [],
      },
      {
        type: "source_trace",
        source_trace_id: "trace_2",
        connected_source_port_ids: ["port_b", ""],
        connected_source_net_ids: [],
      },
    ] as unknown as CircuitJson

    const find = getSourceConnectivity(circuitJson)
    expect(find("port_a")).not.toBe(find("port_b"))
  })

  test("handles partial source_trace records with omitted port/net arrays", () => {
    const circuitJson = [
      {
        type: "source_trace",
        source_trace_id: "trace_partial",
        connected_source_port_ids: ["port_1", "port_2"],
      },
    ] as unknown as CircuitJson

    const find = getSourceConnectivity(circuitJson)
    expect(find("port_1")).toBe(find("port_2"))
  })
})
