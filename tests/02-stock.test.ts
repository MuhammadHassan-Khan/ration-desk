import { describe, expect, it } from "vitest";
import { createRationDesk, ITEMS, packageFor } from "@/lib/ration-desk";
import type { Item } from "@/lib/ration-desk";

function newDesk() {
  return createRationDesk();
}

describe("R11 stock starts at 0 and holds exactly five items", () => {
  it("R11-a: a brand-new desk shows flour 0, rice 0, sugar 0, oil 0 and daal 0", () => {
    const stock = newDesk().getStock();
    expect(stock).toEqual({ flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 });
  });

  it("R11-b: the stock has exactly the five items and no sixth one", () => {
    const stock = newDesk().getStock();
    expect(Object.keys(stock).sort()).toEqual([...ITEMS].sort());
    expect(Object.keys(stock)).toHaveLength(5);
    expect(stock).not.toHaveProperty("cloth");
    expect(stock).not.toHaveProperty("lentils");
  });
});

describe("R12 adding stock", () => {
  it("R12-a: adding 50 to flour at 0 makes flour 50", () => {
    const desk = newDesk();
    expect(desk.addStock("flour", 50).ok).toBe(true);
    expect(desk.getStock().flour).toBe(50);
  });

  it("R12-b: adding 30 to flour at 10 makes flour 40", () => {
    const desk = newDesk();
    expect(desk.addStock("flour", 10).ok).toBe(true);
    expect(desk.addStock("flour", 30).ok).toBe(true);
    expect(desk.getStock().flour).toBe(40);
  });

  it("R12-c: adding 0 changes nothing and shows a clear message", () => {
    const desk = newDesk();
    expect(desk.addStock("flour", 10).ok).toBe(true);
    const result = desk.addStock("flour", 0);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.length).toBeGreaterThan(0);
    expect(desk.getStock().flour).toBe(10);
  });

  it("R12-d: adding -5 changes nothing and shows a clear message", () => {
    const desk = newDesk();
    expect(desk.addStock("flour", 10).ok).toBe(true);
    const result = desk.addStock("flour", -5);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.length).toBeGreaterThan(0);
    expect(desk.getStock().flour).toBe(10);
  });

  it("R12-e: adding 2.5 changes nothing and shows a clear message", () => {
    const desk = newDesk();
    expect(desk.addStock("flour", 10).ok).toBe(true);
    const result = desk.addStock("flour", 2.5);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.length).toBeGreaterThan(0);
    expect(desk.getStock().flour).toBe(10);
  });

  it("R12-f: an item name outside the five is refused and stock stays the same", () => {
    const desk = newDesk();
    const result = desk.addStock("cloth", 10);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.length).toBeGreaterThan(0);
    expect(desk.getStock()).toEqual({ flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 });
  });

  it("R12-g: two additions to the same item add up (nothing is lost)", () => {
    const desk = newDesk();
    expect(desk.addStock("rice", 20).ok).toBe(true);
    expect(desk.addStock("rice", 30).ok).toBe(true);
    expect(desk.getStock().rice).toBe(50);
  });
});

describe("R13 the package depends on the family size", () => {
  it("R13-a: 4 members get the Small package (flour 10, rice 5, sugar 2, oil 2, daal 2)", () => {
    expect(packageFor(4)).toEqual({ flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 });
  });

  it("R13-b: 5 members get the Large package (flour 20, rice 10, sugar 4, oil 4, daal 4)", () => {
    expect(packageFor(5)).toEqual({ flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 });
  });

  it("R13-c: 1 member gets the Small package", () => {
    expect(packageFor(1)).toEqual({ flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 });
  });

  it("R13-d: 20 members get the Large package", () => {
    expect(packageFor(20)).toEqual({ flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 });
  });

  it("R13-e: the package only uses the five known items", () => {
    expect(Object.keys(packageFor(4)).sort()).toEqual([...ITEMS].sort());
    expect(Object.keys(packageFor(5))).toHaveLength(5);
  });
});
