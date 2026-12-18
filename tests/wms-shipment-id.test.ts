import { describe, expect, it } from "vitest";
import { wmsRows } from "@/lib/logistics/parse";
import { cartonRefs, refsOf } from "@/lib/logistics/refs";
import { buildLogistics, type Carton, type Shipment } from "@/lib/logistics/views";

// Newer WMS reports carry man_number and pickup_num (the same value): THD's TMS shipment ID on UPS
// cartons, the WMS's own zero-padded manifest number on LTL cartons.
describe("WMS shipment ID (man_number / pickup_num)", () => {
  it("is read from man_number, else pickup_num", () => {
    const header = ["ORDER_NUM", "Product", "Quantity", "CustomerPONumber", "ShipDate", "GS128", "TrackingNumber", "man_number", "pickup_num"];
    const parsed = wmsRows(
      [
        header,
        ["S-1", "41562", "1", "1204002590", "2026-12-15 08:00:00", "L1", "1Z9X0F560308403761", "233818962", "233818962"],
        ["S-2", "41562", "1", "1204002591", "2026-12-15 08:00:00", "L2", "1Z9X0F560308403762", "", "233818963"],
      ],
      0,
    );
    expect(parsed.rows.map((r) => r.wmsShipmentId)).toEqual(["233818962", "233818963"]);
  });

  it("gives a UPS carton its TMS ID, never overriding the one in the tracking columns", () => {
    expect(cartonRefs("1Z9X0F560308403761", "SHP3435982", "233818962")).toMatchObject({ ups: "1Z9X0F560308403761", tms: "233818962" });
    expect(cartonRefs("233832243", "233832243", "00000000034619056")).toMatchObject({ tms: "233832243", pro: null });
    expect(cartonRefs("1Z9X0F560308403761", null, "00000000034619056").tms).toBeNull();
    expect(refsOf({ trackingNumber: "1Z9X0F560308403761", secondTrack: null, wmsShipmentId: "233818962" }).tms).toBe("233818962");
  });

  it("ties UPS cartons to their TMS shipment and checks the ID like any other", () => {
    const carton = (po: string, id: string): Carton => ({ label: `L-${po}`, poNumber: po, orderNum: "S-1", customer: "THD.COM-DFDC", trackingNumber: "1Z9X0F560308403761", secondTrack: null, product: "41562", quantity: 1, shippedAt: new Date("2026-12-15T08:00:00Z"), shipCity: null, shipState: null, shipZip: null, wmsShipmentId: id });
    const shipment = (n: string, pos: string[]): Shipment => ({
      shipmentNumber: n, status: "Delivered", scac: "RG", pickupAt: null, pickupLocal: "12/15/26 07:00 EST", deliveryAt: null, deliveryLocal: "12/17/26 14:00 EST",
      originFacility: "875062OH001", originCity: "GROVEPORT", originState: "OH", destFacility: "5823", destCity: "X", destState: "OH", poNumbers: pos, appointment: null, tmsFlags: [],
    });
    const l = buildLogistics({ cartons: [carton("1204002590", "233818962"), carton("1204002601", "233818962")], shipments: [shipment("233818962", ["1204002590"]), shipment("233818961", ["1204002601"])], pos: [], parcels: [] }, "2026-12-18");
    const s = l.shipments.find((x) => x.shipmentNumber === "233818962")!;
    expect(s.cartons.map((c) => c.poNumber)).toContain("1204002590");
    const right = l.pos.find((p) => p.poNumber === "1204002590")!;
    expect(right.flags.map((f) => f.code)).not.toContain("TMS_ID_MISMATCH");
    // The WMS gave 1204002601's UPS carton the other PO's shipment
    const wrong = l.pos.find((p) => p.poNumber === "1204002601")!;
    expect(wrong.flags.map((f) => f.code)).toContain("TMS_ID_MISMATCH");
  });
});
