import { describe, expect, it } from "vitest";
import { createRationDesk } from "@/lib/ration-desk";
import type { FamilyInput, RationDesk } from "@/lib/ration-desk";

/** A desk with plenty of stock, so a hand-out can never fail on stock. */
function readyDesk(): RationDesk {
  const desk = createRationDesk();
  desk.addStock("flour", 500);
  desk.addStock("rice", 500);
  desk.addStock("sugar", 500);
  desk.addStock("oil", 500);
  desk.addStock("daal", 500);
  return desk;
}

/** 4 members, 40,000 income = 10,000 per person: review. */
function reviewFamily(cnic: string): FamilyInput {
  return {
    name: `Head ${cnic.slice(-4)}`,
    cnic,
    phone: "03001234567",
    area: "Lyari",
    members: 4,
    income: 40000,
  };
}

/** 4 members, 32,000 income = 8,000 per person: eligible. */
function eligibleFamily(cnic: string): FamilyInput {
  return {
    name: `Head ${cnic.slice(-4)}`,
    cnic,
    phone: "03001234567",
    area: "Orangi",
    members: 4,
    income: 32000,
  };
}

describe("R27 a family in review waits for a supervisor", () => {
  it("R27-a: a review family with no decision yet is refused on distribution day", () => {
    const desk = readyDesk();
    expect(desk.registerFamily(reviewFamily("42101-2000001-1")).ok).toBe(true);

    const result = desk.distribute("42101-2000001-1", "2026-12-15");
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.toLowerCase()).toContain("review");
  });

  it("R27-b: approving a review family makes it eligible", () => {
    const desk = readyDesk();
    desk.registerFamily(reviewFamily("42101-2000001-1"));

    const decision = desk.decideFamily("42101-2000001-1", "approve", "Sadia Khan", "2026-12-15");
    expect(decision.ok).toBe(true);
    expect(desk.getFamily("42101-2000001-1")?.status).toBe("eligible");
  });

  it("R27-c: rejecting a review family makes it not eligible", () => {
    const desk = readyDesk();
    desk.registerFamily(reviewFamily("42101-2000001-1"));

    const decision = desk.decideFamily("42101-2000001-1", "reject", "Sadia Khan", "2026-12-15");
    expect(decision.ok).toBe(true);
    expect(desk.getFamily("42101-2000001-1")?.status).toBe("not_eligible");
  });
});

describe("R28 approved collects, rejected is refused", () => {
  it("R28-a: an approved family gets ration like any eligible family", () => {
    const desk = readyDesk();
    desk.registerFamily(reviewFamily("42101-2000001-1"));
    expect(desk.decideFamily("42101-2000001-1", "approve", "Sadia Khan", "2026-12-15").ok).toBe(true);

    const handOut = desk.distribute("42101-2000001-1", "2026-12-15");
    expect(handOut.ok).toBe(true);
  });

  it("R28-b: a rejected family is refused at distribution with the not-eligible message", () => {
    const desk = readyDesk();
    desk.registerFamily(reviewFamily("42101-2000001-1"));
    expect(desk.decideFamily("42101-2000001-1", "reject", "Sadia Khan", "2026-12-15").ok).toBe(true);

    const handOut = desk.distribute("42101-2000001-1", "2026-12-15");
    expect(handOut.ok).toBe(false);
    if (!handOut.ok) expect(handOut.error.toLowerCase()).toContain("not eligible");
  });

  it("R28-c: an already eligible family cannot be decided; nothing changes and a clear message is shown", () => {
    const desk = readyDesk();
    desk.registerFamily(eligibleFamily("42101-2000002-2"));

    const decision = desk.decideFamily("42101-2000002-2", "approve", "Sadia Khan", "2026-12-15");
    expect(decision.ok).toBe(false);
    if (!decision.ok) expect(decision.error.toLowerCase()).toContain("review");
    expect(desk.getFamily("42101-2000002-2")?.status).toBe("eligible");
    expect(desk.getFamily("42101-2000002-2")?.approval).toBeUndefined();
  });
});

describe("R29 the decision records the supervisor and the date", () => {
  it("R29-a: approving stores the decision, the supervisor's name and the date", () => {
    const desk = readyDesk();
    desk.registerFamily(reviewFamily("42101-2000001-1"));

    expect(desk.decideFamily("42101-2000001-1", "approve", "Sadia Khan", "2026-12-15").ok).toBe(true);
    expect(desk.getFamily("42101-2000001-1")?.approval).toEqual({
      decision: "approve",
      supervisor: "Sadia Khan",
      date: "2026-12-15",
    });
  });

  it("R29-b: an empty supervisor name changes nothing and explains why", () => {
    const desk = readyDesk();
    desk.registerFamily(reviewFamily("42101-2000001-1"));

    const decision = desk.decideFamily("42101-2000001-1", "approve", "   ", "2026-12-15");
    expect(decision.ok).toBe(false);
    if (!decision.ok) expect(decision.error.toLowerCase()).toContain("supervisor");
    expect(desk.getFamily("42101-2000001-1")?.status).toBe("review");
    expect(desk.getFamily("42101-2000001-1")?.approval).toBeUndefined();
  });
});
