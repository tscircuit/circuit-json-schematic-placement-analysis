export const fmtNumber = (value: number): string => {
  if (Number.isInteger(value)) return Object.is(value, -0) ? "0" : String(value)
  const formatted = value
    .toFixed(3)
    .replace(/\.0+$/, "")
    .replace(/(\.\d*?)0+$/, "$1")
  return formatted === "-0" ? "0" : formatted
}

export const fmtDelta = (value: number): string => {
  const formatted = fmtNumber(value)
  return value > 0 && formatted !== "0" ? `+${formatted}` : formatted
}

export const escapeAttr = (value: string): string =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")

export const addAttr = (
  attrs: string[],
  key: string,
  value: string | number | undefined,
  options?: { formatDelta?: boolean },
): void => {
  if (value === undefined) return
  const stringValue =
    typeof value === "number"
      ? options?.formatDelta
        ? fmtDelta(value)
        : fmtNumber(value)
      : escapeAttr(value)
  attrs.push(`${key}="${stringValue}"`)
}
