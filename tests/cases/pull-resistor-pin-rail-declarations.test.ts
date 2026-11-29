import { expect, test } from "bun:test"
import { analyzeSchematicPlacement } from "lib/index"
import { createPullResistorsWrongSideCircuitJson } from "../assets/pull-resistors-wrong-side"
import { getReproSourcePort } from "../fixtures/placement-repro-assertions"

test("recognizes pull-up and pull-down rails declared on component pins without net flags", async () => {
  const circuitJson = await createPullResistorsWrongSideCircuitJson()
  for (const element of circuitJson) {
    if (element.type === "source_net") {
      delete element.is_power
      delete element.is_positive_voltage_source
      delete element.is_ground
    }
  }
  getReproSourcePort(circuitJson, "R1", "pin1").requires_power = true
  getReproSourcePort(circuitJson, "R2", "pin2").requires_ground = true

  const issues = analyzeSchematicPlacement(circuitJson, {
    issueTypes: ["PullResistorOnWrongSide"],
  }).getIssues()
  expect(issues).toHaveLength(2)
  expect(issues).toMatchObject([
    {
      lineItemType: "PullResistorOnWrongSide",
      resistorSchematicBox: { sourceComponentName: "R1" },
      pullDirection: "up",
      preferredSide: "above",
    },
    {
      lineItemType: "PullResistorOnWrongSide",
      resistorSchematicBox: { sourceComponentName: "R2" },
      pullDirection: "down",
      preferredSide: "below",
    },
  ])
})
