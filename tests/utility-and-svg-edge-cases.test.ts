import { describe, expect, test } from "bun:test"
import type { CircuitJson } from "circuit-json"
import { createAnalyzerTextSvg } from "../lib/svg/create-analyzer-text-svg"
import { createIssueMarkerPlacer } from "../lib/svg/place-issue-markers"
import { fmtDelta, fmtNumber } from "../lib/utils/format"
import { hasVisibleSchematicConnection } from "../lib/utils/has-visible-schematic-connection"
import { PlacementNetworkIndex } from "../lib/utils/placement-network-index"
import { buildSolverContext } from "../lib/utils/placements"

describe("format number and delta normalization", () => {
  test("fmtNumber and fmtDelta do not emit -0 or +0 for tiny values", () => {
    expect(fmtNumber(-0)).toBe("0")
    expect(fmtNumber(-0.0001)).toBe("0")
    expect(fmtDelta(-0.0001)).toBe("0")
    expect(fmtDelta(0.0001)).toBe("0")
    expect(fmtDelta(0.25)).toBe("+0.25")
    expect(fmtDelta(-0.25)).toBe("-0.25")
  })
})

describe("hasVisibleSchematicConnection without subcircuit_connectivity_map_key", () => {
  test("matches schematic traces via source_trace_id when subcircuit_connectivity_map_key is omitted", () => {
    const circuitJson: CircuitJson = [
      {
        type: "source_component",
        source_component_id: "sc_1",
        name: "R1",
        ftype: "simple_resistor",
        resistance: 1000,
      },
      {
        type: "source_component",
        source_component_id: "sc_2",
        name: "R2",
        ftype: "simple_resistor",
        resistance: 1000,
      },
      {
        type: "source_port",
        source_port_id: "sp_1",
        source_component_id: "sc_1",
        name: "pin1",
      },
      {
        type: "source_port",
        source_port_id: "sp_2",
        source_component_id: "sc_2",
        name: "pin1",
      },
      {
        type: "source_trace",
        source_trace_id: "st_1",
        connected_source_port_ids: ["sp_1", "sp_2"],
        connected_source_net_ids: [],
      },
      {
        type: "schematic_component",
        schematic_component_id: "schc_1",
        source_component_id: "sc_1",
        center: { x: 0, y: 0 },
        size: { width: 1, height: 1 },
        is_box_with_pins: false,
      },
      {
        type: "schematic_component",
        schematic_component_id: "schc_2",
        source_component_id: "sc_2",
        center: { x: 4, y: 0 },
        size: { width: 1, height: 1 },
        is_box_with_pins: false,
      },
      {
        type: "schematic_port",
        schematic_port_id: "schp_1",
        schematic_component_id: "schc_1",
        source_port_id: "sp_1",
        center: { x: 0.5, y: 0 },
      },
      {
        type: "schematic_port",
        schematic_port_id: "schp_2",
        schematic_component_id: "schc_2",
        source_port_id: "sp_2",
        center: { x: 3.5, y: 0 },
      },
      {
        type: "schematic_trace",
        schematic_trace_id: "scht_1",
        source_trace_id: "st_1",
        edges: [{ from: { x: 0.5, y: 0 }, to: { x: 3.5, y: 0 } }],
        junctions: [],
      },
    ]

    const ctx = buildSolverContext(circuitJson)
    const index = new PlacementNetworkIndex(ctx)
    const portA = index.portsByComponent.get("sc_1")![0]!
    const portB = index.portsByComponent.get("sc_2")![0]!

    expect(
      hasVisibleSchematicConnection(circuitJson, index, portA, portB),
    ).toBe(true)
  })
})

describe("createIssueMarkerPlacer scale validation", () => {
  test("rejects zero, negative, or non-finite scale", () => {
    const viewport = { left: 0, top: 0, right: 200, bottom: 200 }
    expect(() => createIssueMarkerPlacer(viewport, 0)).toThrow(RangeError)
    expect(() => createIssueMarkerPlacer(viewport, -1)).toThrow(RangeError)
    expect(() => createIssueMarkerPlacer(viewport, Number.NaN)).toThrow(
      RangeError,
    )
  })
})

describe("createAnalyzerTextSvg line wrapping", () => {
  test("terminates and hard-wraps an unbreakable token on a continuation line", () => {
    const longToken = "A".repeat(40)
    const svg = createAnalyzerTextSvg(`prefix ${longToken}`, 240)
    expect(svg).toContain("<svg ")
    expect(svg).toContain("prefix")
    expect(svg).toContain("AAAAAAAAAAAAAAAAAA")
  })
})
