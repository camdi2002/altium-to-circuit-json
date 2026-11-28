import { expect, test } from "bun:test"
import { parseAltiumPcbDoc } from "altiumts"
import { convertAltiumPcbDocToCircuitJson } from "../../lib"

test("detects via-in-pad for octagonal and normalized rectangular SMD pads", () => {
  const convertPadAndVia = (padFields: string, viaX: string, viaY: string) => {
    const document = parseAltiumPcbDoc(
      [
        "|RECORD=Board",
        "|RECORD=Net|NAME=GND",
        "|RECORD=Component|ID=0|LAYER=TOP|X=100mil|Y=100mil|SOURCEDESIGNATOR=U1",
        `|RECORD=Pad|NAME=1|COMPONENT=0|NET=0|LAYER=TOP|X=100mil|Y=100mil|XSIZE=100mil|YSIZE=50mil|HOLESIZE=0mil|${padFields}`,
        `|RECORD=Via|NET=0|X=${viaX}|Y=${viaY}|DIAMETER=4mil|HOLESIZE=2mil|STARTLAYER=TOP|ENDLAYER=BOTTOM`,
      ].join("\n"),
    )
    const circuitJson = convertAltiumPcbDocToCircuitJson(document)
    return circuitJson.find((element) => element.type === "pcb_board")
  }

  expect(
    convertPadAndVia("SHAPE=OCTAGONAL", "135mil", "120mil")
      ?.is_via_in_pad_allowed,
  ).toBe(true)
  expect(
    convertPadAndVia("SHAPE=OCTAGONAL", "148mil", "123mil")
      ?.is_via_in_pad_allowed,
  ).toBeUndefined()

  for (const shape of ["RECTANGULAR", "SQUARE", "ROUNDED_RECTANGLE"]) {
    expect(
      convertPadAndVia(`SHAPE=${shape}|CRPCT=50`, "100mil", "100mil")
        ?.is_via_in_pad_allowed,
    ).toBe(true)
  }
})
