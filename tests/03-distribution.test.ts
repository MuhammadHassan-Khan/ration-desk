import { describe, expect, it } from "vitest";
import { createRationDesk, ITEMS } from "@/lib/ration-desk";
import type { FamilyInput } from "@/lib/ration-desk";

function newDesk() {
  return createRationDesk();
}

const eligible: FamilyInput = {
  name: "Ghulam Abbas",
  cnic: "42101-1234567-1",
  phone: "03001234567",
  area: "Orangi",
  members: 4,
  income: 32000, // 8,000 per person: exactly at the limit, so eligible
};

/** A desk with one eligible family and enough stock for any package. */
function readyDesk(): ReturnType<typeof createRationDesk> {
  const desk = newDesk();
  desk.registerFamily(eligible);
  desk.addStock("flour", 100);
  desk.addStock("rice", 50);
  desk.addStock("sugar", 10);
  desk.addStock("oil", 10);
  desk.addStock("daal", 10);
  return desk;
}

describe("R16 only eligible families get ration", () => {
  it("R16-a: a not-eligible family (Rs 52,000 over 4 members) is refused with a message saying not eligible", () => {
    const desk = newDesk();
    expect(desk.registerFamily({ ...eligible, income: 52000 }).ok).toBe(true);
    const result = desk.distribute(eligible.cnic, "2026-12-14");
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.toLowerCase()).toContain("not eligible");
  });

  it("R16-b: a review family (Rs 40,000 over 4 members) is refused with a message about the supervisor", () => {
    const desk = newDesk();
    expect(desk.registerFamily({ ...eligible, income: 40000 }).ok).toBe(true);
    const result = desk.distribute(eligible.cnic, "2026-12-14");
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.toLowerCase()).toContain("supervisor");
  });

  it("R16-c: an eligible family with enough stock is handed ration", () => {
    const desk = readyDesk();
    const result = desk.distribute(eligible.cnic, "2026-12-14");
    expect(result.ok).toBe(true);
  });
});

describe("R17 an unregistered CNIC is refused", () => {
  it("R17-a: 42101-9999999-9 is not registered anywhere and is refused with a clear message", () => {
    const desk = readyDesk();
    const result = desk.distribute("42101-9999999-9", "2026-12-14");
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.toLowerCase()).toContain("not registered");
  });

  it("R17-b: a CNIC in the wrong format is refused as not registered too", () => {
    const desk = readyDesk();
    const result = desk.distribute("not-a-cnic", "2026-12-14");
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.toLowerCase()).toContain("not registered");
  });

  it("R17-c: a refused unknown CNIC changes no stock at all", () => {
    const desk = readyDesk();
    desk.distribute("42101-9999999-9", "2026-12-14");
    expect(desk.getStock()).toEqual({ flour: 100, rice: 50, sugar: 10, oil: 10, daal: 10 });
    expect(Object.keys(desk.getStock()).sort()).toEqual([...ITEMS].sort());
  });
});
