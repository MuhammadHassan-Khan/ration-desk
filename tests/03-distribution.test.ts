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

describe("R18 a family gets ration only once a month", () => {
  it("R18-a: collected on 2026-12-05, entering again on 2026-12-12 is refused as already collected this month", () => {
    const desk = readyDesk();
    expect(desk.distribute(eligible.cnic, "2026-12-05").ok).toBe(true);
    const second = desk.distribute(eligible.cnic, "2026-12-12");
    expect(second.ok).toBe(false);
    if (!second.ok) expect(second.error.toLowerCase()).toContain("already collected");
  });

  it("R18-b: collected on 2026-11-28, entering on 2026-12-03 is allowed (a new month)", () => {
    const desk = readyDesk();
    expect(desk.distribute(eligible.cnic, "2026-11-28").ok).toBe(true);
    expect(desk.distribute(eligible.cnic, "2026-12-03").ok).toBe(true);
  });

  it("R18-c: a family that has not collected this month is handed ration", () => {
    const desk = readyDesk();
    expect(desk.distribute(eligible.cnic, "2026-12-14").ok).toBe(true);
  });

  it("R18-d: pressing twice quickly on the same day gives only one ration (the second is refused)", () => {
    const desk = readyDesk();
    expect(desk.distribute(eligible.cnic, "2026-12-14").ok).toBe(true);
    const second = desk.distribute(eligible.cnic, "2026-12-14");
    expect(second.ok).toBe(false);
    if (!second.ok) expect(second.error.toLowerCase()).toContain("already collected");
  });

  it("R18-e: a refused second try does not change the stock any further", () => {
    const desk = readyDesk();
    desk.distribute(eligible.cnic, "2026-12-14");
    const afterFirst = desk.getStock();
    desk.distribute(eligible.cnic, "2026-12-14");
    expect(desk.getStock()).toEqual(afterFirst);
  });
});

describe("R19 the family gets the package for its size, all or nothing", () => {
  it("R19-a: a family of 4 gets the Small package (flour 10, rice 5, sugar 2, oil 2, daal 2)", () => {
    const desk = readyDesk();
    const result = desk.distribute(eligible.cnic, "2026-12-14");
    expect(result).toMatchObject({
      ok: true,
      package: { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 },
    });
  });

  it("R19-b: a family of 6 gets the Large package (flour 20, rice 10, sugar 4, oil 4, daal 4)", () => {
    const desk = newDesk();
    desk.registerFamily({ ...eligible, cnic: "42101-2222222-8", members: 6 });
    desk.addStock("flour", 100);
    desk.addStock("rice", 50);
    desk.addStock("sugar", 10);
    desk.addStock("oil", 10);
    desk.addStock("daal", 10);
    const result = desk.distribute("42101-2222222-8", "2026-12-14");
    expect(result).toMatchObject({
      ok: true,
      package: { flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 },
    });
  });

  it("R19-c: flour 9 with a Small package needing 10 is refused, with no slip and no stock change", () => {
    const desk = newDesk();
    desk.registerFamily(eligible);
    desk.addStock("flour", 9);
    desk.addStock("rice", 50);
    desk.addStock("sugar", 10);
    desk.addStock("oil", 10);
    desk.addStock("daal", 10);
    const result = desk.distribute(eligible.cnic, "2026-12-14");
    expect(result.ok).toBe(false);
    expect(desk.getStock()).toEqual({ flour: 9, rice: 50, sugar: 10, oil: 10, daal: 10 });
  });

  it("R19-d: rice 8 with a Large package needing 10 is refused and flour is NOT reduced", () => {
    const desk = newDesk();
    desk.registerFamily({ ...eligible, cnic: "42101-2222222-8", members: 6 });
    desk.addStock("flour", 100);
    desk.addStock("rice", 8);
    desk.addStock("sugar", 10);
    desk.addStock("oil", 10);
    desk.addStock("daal", 10);
    const result = desk.distribute("42101-2222222-8", "2026-12-14");
    expect(result.ok).toBe(false);
    expect(desk.getStock().flour).toBe(100);
    expect(desk.getStock().rice).toBe(8);
  });

  it("R19-e: flour exactly 10 with a Small package succeeds and flour ends at 0", () => {
    const desk = newDesk();
    desk.registerFamily(eligible);
    desk.addStock("flour", 10);
    desk.addStock("rice", 50);
    desk.addStock("sugar", 10);
    desk.addStock("oil", 10);
    desk.addStock("daal", 10);
    expect(desk.distribute(eligible.cnic, "2026-12-14").ok).toBe(true);
    expect(desk.getStock().flour).toBe(0);
  });
});

describe("R20 giving ration reduces the stock by exactly the package", () => {
  it("R20-a: flour 100 with a Small package leaves flour at 90", () => {
    const desk = readyDesk();
    desk.distribute(eligible.cnic, "2026-12-14");
    expect(desk.getStock().flour).toBe(90);
    expect(desk.getStock().rice).toBe(45);
    expect(desk.getStock().sugar).toBe(8);
    expect(desk.getStock().oil).toBe(8);
    expect(desk.getStock().daal).toBe(8);
  });

  it("R20-b: after a refused hand-out every stock number is unchanged", () => {
    const desk = newDesk();
    desk.registerFamily(eligible);
    desk.addStock("flour", 9);
    desk.addStock("rice", 50);
    desk.addStock("sugar", 10);
    desk.addStock("oil", 10);
    desk.addStock("daal", 10);
    const before = desk.getStock();
    desk.distribute(eligible.cnic, "2026-12-14");
    expect(desk.getStock()).toEqual(before);
  });

  it("R20-c: a refused hand-out does not count as collected, so the family may try again", () => {
    const desk = newDesk();
    desk.registerFamily(eligible);
    desk.addStock("flour", 9);
    desk.addStock("rice", 50);
    desk.addStock("sugar", 10);
    desk.addStock("oil", 10);
    desk.addStock("daal", 10);
    expect(desk.distribute(eligible.cnic, "2026-12-14").ok).toBe(false);
    // The stock arrives later the same day: the family must still be able to collect.
    expect(desk.addStock("flour", 100).ok).toBe(true);
    expect(desk.distribute(eligible.cnic, "2026-12-14").ok).toBe(true);
  });
});

describe("R21 every hand-out gets a slip number", () => {
  it("R21-a: the first hand-out returns a non-empty slip number", () => {
    const desk = readyDesk();
    const result = desk.distribute(eligible.cnic, "2026-12-14");
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.slip.length).toBeGreaterThan(0);
  });

  it("R21-b: two hand-outs get two different slip numbers", () => {
    const desk = newDesk();
    desk.registerFamily(eligible);
    desk.registerFamily({ ...eligible, cnic: "42101-2222222-8" });
    desk.addStock("flour", 200);
    desk.addStock("rice", 100);
    desk.addStock("sugar", 20);
    desk.addStock("oil", 20);
    desk.addStock("daal", 20);
    const first = desk.distribute(eligible.cnic, "2026-12-14");
    const second = desk.distribute("42101-2222222-8", "2026-12-14");
    expect(first.ok).toBe(true);
    expect(second.ok).toBe(true);
    if (first.ok && second.ok) expect(first.slip).not.toBe(second.slip);
  });

  it("R21-c: slips keep numbering across days and are never reused", () => {
    const desk = newDesk();
    desk.registerFamily(eligible);
    desk.registerFamily({ ...eligible, cnic: "42101-2222222-8" });
    desk.addStock("flour", 200);
    desk.addStock("rice", 100);
    desk.addStock("sugar", 20);
    desk.addStock("oil", 20);
    desk.addStock("daal", 20);
    const first = desk.distribute(eligible.cnic, "2026-12-14");
    const second = desk.distribute("42101-2222222-8", "2026-12-20");
    expect(first.ok).toBe(true);
    expect(second.ok).toBe(true);
    if (first.ok && second.ok) expect(first.slip).not.toBe(second.slip);
  });

  it("R21-d: after the app restarts (saved data) the next slip is still different", () => {
    const desk = readyDesk();
    const first = desk.distribute(eligible.cnic, "2026-12-14");
    expect(first.ok).toBe(true);

    const restarted = createRationDesk(desk.getData());
    restarted.registerFamily({ ...eligible, cnic: "42101-2222222-8" });
    const second = restarted.distribute("42101-2222222-8", "2026-12-25");
    expect(second.ok).toBe(true);
    if (first.ok && second.ok) expect(first.slip).not.toBe(second.slip);
  });

  it("R21-e: a refused attempt leaves the slip numbers untouched", () => {
    const withRefusal = readyDesk();
    withRefusal.distribute("42101-9999999-9", "2026-12-14"); // unknown CNIC, refused
    const afterRefusal = withRefusal.distribute(eligible.cnic, "2026-12-14");

    const withoutRefusal = readyDesk();
    const clean = withoutRefusal.distribute(eligible.cnic, "2026-12-14");

    expect(afterRefusal.ok).toBe(true);
    expect(clean.ok).toBe(true);
    if (afterRefusal.ok && clean.ok) expect(afterRefusal.slip).toBe(clean.slip);
  });
});
