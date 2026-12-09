import { expect, test } from "bun:test"
import { analyzeSchematicPlacement } from "lib/index"
import { createSupplySymbolPullUps } from "../assets/supply-symbol-pull-ups"
import { createSchematicAnalysisFixtureSvg } from "../fixtures/create-schematic-analysis-fixture-svg"

test("reports a net label collision when a pull-up sits on the supply symbol of the pull-up below it", async () => {
  const circuitJson = await createSupplySymbolPullUps({ schX: 0, schY: 0.9 })
  expect(circuitJson.filter((e) => e.type.endsWith("_error"))).toEqual([])
  const analysis = analyzeSchematicPlacement(circuitJson, {
    issueTypes: ["NetLabelCollision"],
  })
  // R2's supply symbol is drawn from y = 0.3 to 0.71 and R1's box starts at
  // y = 0.6, so R1's lower pin sits in the "V3V3_AON" text.
  expect(analysis.getIssues()).toMatchObject([
    {
      lineItemType: "NetLabelCollision",
      pairs: [
        { comp1Name: "R1", comp2Name: "R2" },
        { comp1Name: "R2", comp2Name: "R1" },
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
