import { expect, test } from "bun:test"
import { cju } from "@tscircuit/circuit-json-util"
import { analyzeSchematicPlacement } from "lib/index"
import { getNetLabelBounds } from "lib/utils/net-label-bounds"
import { createTraceMovementObstacle } from "../assets/trace-movement-obstacles"

test("computes centered bounds for horizontal and vertical net labels without anchor_position", () => {
  const horizontalBounds = getNetLabelBounds({
    type: "schematic_net_label",
    schematic_net_label_id: "net_label_h",
    source_net_id: "source_net_h",
    text: "SPI0_MOSI_BUS",
    center: { x: 1.35, y: 2 },
    anchor_side: "left",
  })
  expect(horizontalBounds.left).toBeCloseTo(0.405, 6)
  expect(horizontalBounds.right).toBeCloseTo(2.295, 6)
  expect(horizontalBounds.top).toBeCloseTo(2.1, 6)
  expect(horizontalBounds.bottom).toBeCloseTo(1.9, 6)

  const verticalBounds = getNetLabelBounds({
    type: "schematic_net_label",
    schematic_net_label_id: "net_label_v",
    source_net_id: "source_net_v",
    text: "VDD_3V3",
    center: { x: 1, y: 2 },
    anchor_side: "top",
  })
  expect(verticalBounds.left).toBeCloseTo(0.9, 6)
  expect(verticalBounds.right).toBeCloseTo(1.1, 6)
  expect(verticalBounds.top).toBeCloseTo(2.555, 6)
  expect(verticalBounds.bottom).toBeCloseTo(1.445, 6)
})

test("rejects trace-simplification component moves onto net labels lacking anchor_position", async () => {
  const circuitJson = await createTraceMovementObstacle("net-label")
  const [obstacleLabel] = cju(circuitJson).schematic_net_label.list()
  if (!obstacleLabel) throw new Error("Expected obstacle schematic_net_label")
  obstacleLabel.center = { x: 1.35, y: 2 }
  obstacleLabel.text = "SPI0_MOSI_BUS"
  delete obstacleLabel.anchor_position

  const analysis = analyzeSchematicPlacement(circuitJson)
  expect(
    analysis
      .getIssues()
      .filter(
        (issue) =>
          issue.lineItemType === "TraceCanBeSimplifiedByMovingComponent",
      ),
  ).toHaveLength(0)
})
