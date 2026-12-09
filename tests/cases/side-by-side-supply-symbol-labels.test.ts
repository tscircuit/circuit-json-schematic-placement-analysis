import { expect, test } from "bun:test"
import { analyzeSchematicPlacement } from "lib/index"
import { createSideBySideSupplySymbolPullUps } from "../assets/side-by-side-supply-symbol-pull-ups"
import { createSchematicAnalysisFixtureSvg } from "../fixtures/create-schematic-analysis-fixture-svg"

test("reports a net label collision between side-by-side pull-ups whose supply symbol texts run into each other", async () => {
  const circuitJson = await createSideBySideSupplySymbolPullUps()
  expect(circuitJson.filter((e) => e.type.endsWith("_error"))).toEqual([])
  const analysis = analyzeSchematicPlacement(circuitJson, {
    issueTypes: ["NetLabelCollision"],
  })
  // "V3V3_AON" is written flat and is about 0.91 wide, centered on each top
  // pin. With the pins 0.8 apart the two texts overlap by about 0.1.
  expect(analysis.getIssues()).toMatchObject([
    {
      lineItemType: "NetLabelCollision",
      pairs: [{ comp1Name: "R2", comp2Name: "R1" }],
      moves: [
        { componentName: "R2", newSchX: -0.1, newSchY: 0 },
        { componentName: "R1", newSchX: 0.9, newSchY: 0 },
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
