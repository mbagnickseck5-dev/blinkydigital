import { describe, expect, it } from "vitest";
import { csvCell, toCsv } from "@/lib/csv";

describe("CSV", () => {
  it("neutralise les formules et échappe les séparateurs", () => {
    expect(csvCell("=HYPERLINK(\"x\")")).toBe(`"'=HYPERLINK(""x"")"`);
    expect(csvCell("Diop; Awa")).toBe('"Diop; Awa"');
    expect(toCsv(["a"], [[1]])).toBe("\uFEFFa\r\n1\r\n");
  });
});
