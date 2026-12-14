import { describe, expect, it } from "vitest";
import { AREAS, createRationDesk } from "@/lib/ration-desk";
import type { Area, FamilyInput } from "@/lib/ration-desk";

function newDesk() {
  return createRationDesk();
}

function family(cnic: string, area: Area): FamilyInput {
  return {
    name: `Head ${cnic.slice(-4)}`,
    cnic,
    phone: "03001234567",
    area,
    members: 4,
    income: 32000, // 8,000 per person: eligible
  };
}

/** A desk with five eligible families (one per area) and plenty of stock. */
function readyDesk(): ReturnType<typeof createRationDesk> {
  const desk = newDesk();
  desk.registerFamily(family("42101-1000001-1", "Naya Nazimabad"));
  desk.registerFamily(family("42101-1000002-2", "Orangi"));
  desk.registerFamily(family("42101-1000003-3", "Korangi"));
  desk.registerFamily(family("42101-1000004-4", "Lyari"));
  desk.registerFamily(family("42101-1000005-5", "Malir"));
  desk.addStock("flour", 500);
  desk.addStock("rice", 500);
  desk.addStock("sugar", 500);
  desk.addStock("oil", 500);
  desk.addStock("daal", 500);
  return desk;
}

describe("R22 the report counts the families served in the month", () => {
  it("R22-a: 3 hand-outs in December 2026 and 2 in November 2026 show 3 for December", () => {
    const desk = readyDesk();
    expect(desk.distribute("42101-1000001-1", "2026-12-05").ok).toBe(true);
    expect(desk.distribute("42101-1000002-2", "2026-12-10").ok).toBe(true);
    expect(desk.distribute("42101-1000003-3", "2026-12-20").ok).toBe(true);
    expect(desk.distribute("42101-1000004-4", "2026-11-15").ok).toBe(true);
    expect(desk.distribute("42101-1000005-5", "2026-11-25").ok).toBe(true);

    expect(desk.getMonthlyReport("2026-12").familiesServed).toBe(3);
    expect(desk.getMonthlyReport("2026-11").familiesServed).toBe(2);
  });

  it("R22-b: a month with no hand-outs shows 0 families", () => {
    const desk = readyDesk();
    expect(desk.getMonthlyReport("2026-10").familiesServed).toBe(0);
  });

  it("R22-c: refused attempts never count as served", () => {
    const desk = readyDesk();
    desk.registerFamily(family("42101-1000006-6", "Lyari"));
    // 42101-1000006-6 is fine; this one below is unknown, so refused:
    desk.distribute("42101-9999999-9", "2026-12-06");
    expect(desk.getMonthlyReport("2026-12").familiesServed).toBe(0);
  });
});

describe("R23 the report counts each area, including the empty ones", () => {
  it("R23-a: 2 in Lyari and 1 in Orangi show every area: Naya Nazimabad 0, Orangi 1, Korangi 0, Lyari 2, Malir 0", () => {
    const desk = readyDesk();
    expect(desk.distribute("42101-1000004-4", "2026-12-05").ok).toBe(true); // Lyari
    expect(desk.distribute("42101-1000004-4", "2026-12-05").ok).toBe(false); // double press, refused
    desk.registerFamily(family("42101-1000007-7", "Lyari"));
    expect(desk.distribute("42101-1000007-7", "2026-12-06").ok).toBe(true); // Lyari again
    expect(desk.distribute("42101-1000002-2", "2026-12-07").ok).toBe(true); // Orangi

    const report = desk.getMonthlyReport("2026-12");
    expect(report.byArea).toEqual({
      "Naya Nazimabad": 0,
      Orangi: 1,
      Korangi: 0,
      Lyari: 2,
      Malir: 0,
    });
  });

  it("R23-b: the area counts add up to the total number of families served", () => {
    const desk = readyDesk();
    desk.distribute("42101-1000001-1", "2026-12-05");
    desk.distribute("42101-1000004-4", "2026-12-06");
    desk.distribute("42101-1000005-5", "2026-12-07");

    const report = desk.getMonthlyReport("2026-12");
    const sum = AREAS.reduce((total, area) => total + report.byArea[area], 0);
    expect(sum).toBe(report.familiesServed);
    expect(report.familiesServed).toBe(3);
  });

  it("R23-c: all five areas are keys of byArea even in an empty month", () => {
    const report = newDesk().getMonthlyReport("2026-01");
    expect(Object.keys(report.byArea).sort()).toEqual([...AREAS].sort());
    expect(Object.keys(report.byArea)).toHaveLength(5);
  });
});

describe("R24 the report shows how much of each item was used", () => {
  it("R24-a: 2 Small packages use flour 20, rice 10, sugar 4, oil 4, daal 4", () => {
    const desk = readyDesk();
    expect(desk.distribute("42101-1000001-1", "2026-12-05").ok).toBe(true);
    expect(desk.distribute("42101-1000002-2", "2026-12-06").ok).toBe(true);

    expect(desk.getMonthlyReport("2026-12").stockUsed).toEqual({
      flour: 20,
      rice: 10,
      sugar: 4,
      oil: 4,
      daal: 4,
    });
  });

  it("R24-b: 1 Small and 1 Large use flour 30, rice 15, sugar 6, oil 6, daal 6", () => {
    const desk = readyDesk();
    desk.registerFamily({ ...family("42101-1000008-8", "Malir"), members: 6 });
    expect(desk.distribute("42101-1000001-1", "2026-12-05").ok).toBe(true); // Small (4 members)
    expect(desk.distribute("42101-1000008-8", "2026-12-06").ok).toBe(true); // Large (6 members)

    expect(desk.getMonthlyReport("2026-12").stockUsed).toEqual({
      flour: 30,
      rice: 15,
      sugar: 6,
      oil: 6,
      daal: 6,
    });
  });

  it("R24-c: a month with no hand-outs shows 0 for all five items", () => {
    const desk = readyDesk();
    desk.distribute("42101-1000001-1", "2026-12-05");
    expect(desk.getMonthlyReport("2026-11").stockUsed).toEqual({
      flour: 0,
      rice: 0,
      sugar: 0,
      oil: 0,
      daal: 0,
    });
  });

  it("R24-d: only the chosen month's usage is counted", () => {
    const desk = readyDesk();
    desk.distribute("42101-1000001-1", "2026-11-20"); // Small in November
    desk.distribute("42101-1000002-2", "2026-12-05"); // Small in December
    expect(desk.getMonthlyReport("2026-11").stockUsed.flour).toBe(10);
    expect(desk.getMonthlyReport("2026-12").stockUsed.flour).toBe(10);
  });
});

describe("R25 the report lists the eligible families that did not collect", () => {
  it("R25-a: an eligible family that did not collect is on the list", () => {
    const desk = readyDesk();
    desk.distribute("42101-1000001-1", "2026-12-05"); // only the first family collects
    expect(desk.getMonthlyReport("2026-12").notServed).toContain("42101-1000002-2");
    expect(desk.getMonthlyReport("2026-12").notServed).toContain("42101-1000003-3");
  });

  it("R25-b: an eligible family that did collect is NOT on the list", () => {
    const desk = readyDesk();
    desk.distribute("42101-1000001-1", "2026-12-05");
    expect(desk.getMonthlyReport("2026-12").notServed).not.toContain("42101-1000001-1");
  });

  it("R25-c: review and not-eligible families are never on the list", () => {
    const desk = readyDesk();
    desk.registerFamily({ ...family("42101-1000009-9", "Lyari"), income: 40000 }); // review
    desk.registerFamily({ ...family("42101-1000010-0", "Lyari"), income: 52000 }); // not eligible
    const notServed = desk.getMonthlyReport("2026-12").notServed;
    expect(notServed).not.toContain("42101-1000009-9");
    expect(notServed).not.toContain("42101-1000010-0");
  });

  it("R25-d: when every eligible family collected, the list is empty", () => {
    const desk = readyDesk();
    for (const cnic of [
      "42101-1000001-1",
      "42101-1000002-2",
      "42101-1000003-3",
      "42101-1000004-4",
      "42101-1000005-5",
    ]) {
      expect(desk.distribute(cnic, "2026-12-10").ok).toBe(true);
    }
    expect(desk.getMonthlyReport("2026-12").notServed).toEqual([]);
  });

  it("R25-e: the list follows the order families were registered", () => {
    const desk = readyDesk();
    desk.distribute("42101-1000003-3", "2026-12-05"); // the middle family collects
    expect(desk.getMonthlyReport("2026-12").notServed).toEqual([
      "42101-1000001-1",
      "42101-1000002-2",
      "42101-1000004-4",
      "42101-1000005-5",
    ]);
  });

  it("R25-f: a family missed in one month and served in another is listed only for the missed month", () => {
    const desk = readyDesk();
    desk.distribute("42101-1000001-1", "2026-11-10"); // collects in November
    expect(desk.getMonthlyReport("2026-11").notServed).not.toContain("42101-1000001-1");
    expect(desk.getMonthlyReport("2026-12").notServed).toContain("42101-1000001-1");
  });
});
