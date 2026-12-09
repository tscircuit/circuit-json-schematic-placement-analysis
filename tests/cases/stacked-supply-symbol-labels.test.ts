import { expect, test } from "bun:test"
import { analyzeSchematicPlacement } from "lib/index"
import { createStackedSupplySymbolPullUps } from "../assets/stacked-supply-symbol-pull-ups"
import { createSchematicAnalysisFixtureSvg } from "../fixtures/create-schematic-analysis-fixture-svg"

test("does not report a net label collision between stacked pull-ups whose supply symbols are clear of each other", async () => {
  const circuitJson = await createStackedSupplySymbolPullUps()
  expect(circuitJson.filter((e) => e.type.endsWith("_error"))).toEqual([])
  expect(
    circuitJson.filter((e) => e.type === "schematic_net_label"),
  ).toMatchObject([
    {
      text: "V3V3_AON",
      symbol_name: "rail_up",
      anchor_side: "bottom",
      anchor_position: { y: 2 },
    },
    {
      text: "V3V3_AON",
      symbol_name: "rail_up",
      anchor_side: "bottom",
      anchor_position: { y: 0.3 },
    },
  ])
  const analysis = analyzeSchematicPlacement(circuitJson, {
    issueTypes: ["NetLabelCollision"],
  })
  // R2's supply symbol is drawn about 0.41 tall (y = 0.3 to 0.71), well below
  // R1, whose box starts at y = 1.4.
  expect(analysis.getIssues()).toEqual([])
  expect(
    createSchematicAnalysisFixtureSvg({
      circuitJson,
      analysis,
      highlightIssues: true,
    }),
  ).toMatchSvgSnapshot(import.meta.path)
})
