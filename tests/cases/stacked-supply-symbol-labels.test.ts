import { expect, test } from "bun:test"
import { analyzeSchematicPlacement } from "lib/index"
import { createSupplySymbolPullUps } from "../assets/supply-symbol-pull-ups"
import { createSchematicAnalysisFixtureSvg } from "../fixtures/create-schematic-analysis-fixture-svg"

test("reports a net label collision between stacked pull-ups whose supply symbols are clear of each other", async () => {
  const circuitJson = await createSupplySymbolPullUps({ schX: 0, schY: 1.7 })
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
  // Current behavior: R2's supply symbol is drawn about 0.41 tall (y = 0.3 to
  // 0.71), well below R1, whose box starts at y = 1.4. It is measured as an
  // upright flag 8 * 0.13 + 0.2 = 1.24 tall instead, which reaches y = 1.54.
  expect(analysis.getIssues()).toMatchObject([
    {
      lineItemType: "NetLabelCollision",
      pairs: [{ comp1Name: "R1", comp2Name: "R2" }],
      moves: [
        { componentName: "R1", newSchX: -0.32, newSchY: 1.7 },
        { componentName: "R2", newSchX: 0.33, newSchY: 0 },
      ],
    },
  ])
  expect(
    createSchematicAnalysisFixtureSvg({
      circuitJson,
      analysis,
      highlightIssues: true,
    }),
  ).toMatchSvgSnapshot(import.meta.path)
})
