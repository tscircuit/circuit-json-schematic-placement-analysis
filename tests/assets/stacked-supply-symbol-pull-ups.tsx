import { Circuit } from "@tscircuit/core"

// Two upright pull-up resistors, R1 1.1 above R2, with their top pins on the
// same supply net. schMaxTraceDistance keeps the two supply pins apart, so
// each one gets its own supply symbol: a short bar with the net name written
// flat above it.
export async function createStackedSupplySymbolPullUps() {
  const circuit = new Circuit()
  circuit.pcbDisabled = true
  circuit.add(
    <board schLayout={{ layoutMode: "none" }} schMaxTraceDistance={0.5}>
      <resistor
        name="R1"
        resistance="10k"
        schX={0}
        schY={1.7}
        schRotation={90}
      />
      <resistor name="R2" resistance="10k" schX={0} schY={0} schRotation={90} />
      <trace from="R1.pin2" to="net.V3V3_AON" />
      <trace from="R2.pin2" to="net.V3V3_AON" />
      <trace from="R1.pin1" to="net.SDA" />
      <trace from="R2.pin1" to="net.SCL" />
    </board>,
  )
  await circuit.renderUntilSettled()
  return circuit.getCircuitJson()
}
