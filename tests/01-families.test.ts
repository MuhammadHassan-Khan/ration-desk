import { describe, expect, it } from "vitest";
import { createRationDesk, maskCnic } from "@/lib/ration-desk";

// Task 1: field checks (R1-R6, R10). Tests before code.

const valid = {
  name: "Ghulam Abbas",
  cnic: "42101-1234567-1",
  phone: "03001234567",
  area: "Lyari",
  members: 4,
  income: 32000,
};

function newDesk() {
  return createRationDesk();
}

describe("R1 head of family name", () => {
  it("R1-a: an empty name is refused and nothing is saved", () => {
    const desk = newDesk();
    const result = desk.registerFamily({ ...valid, name: "" });
    expect(result.ok).toBe(false);
    expect(desk.getFamily(valid.cnic)).toBeUndefined();
  });

  it("R1-b: a name with all other fields valid is accepted", () => {
    const desk = newDesk();
    const result = desk.registerFamily(valid);
    expect(result.ok).toBe(true);
  });
});

describe("R2 CNIC shape", () => {
  it("R2-a: 42101-1234567-1 is accepted", () => {
    const desk = newDesk();
    expect(desk.registerFamily(valid).ok).toBe(true);
  });

  it("R2-b: the last part missing (42101-1234567) is refused", () => {
    const desk = newDesk();
    const result = desk.registerFamily({ ...valid, cnic: "42101-1234567" });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toContain("CNIC");
  });

  it("R2-c: no dashes (4210123456789) is refused", () => {
    const desk = newDesk();
    const result = desk.registerFamily({ ...valid, cnic: "4210123456789" });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toContain("CNIC");
  });

  it("R2-d: wrong group lengths (4210-1234567-12) is refused", () => {
    const desk = newDesk();
    const result = desk.registerFamily({ ...valid, cnic: "4210-1234567-12" });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toContain("CNIC");
  });
});

describe("R3 phone", () => {
  it("R3-a: 03001234567 is accepted", () => {
    const desk = newDesk();
    expect(desk.registerFamily(valid).ok).toBe(true);
  });

  it("R3-b: 10 digits (0300123456) is refused", () => {
    const desk = newDesk();
    const result = desk.registerFamily({ ...valid, phone: "0300123456" });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toContain("phone");
  });

  it("R3-c: 02001234567 does not start with 03 and is refused", () => {
    const desk = newDesk();
    const result = desk.registerFamily({ ...valid, phone: "02001234567" });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toContain("phone");
  });
});

describe("R4 area", () => {
  it("R4-a: Lyari is accepted", () => {
    const desk = newDesk();
    expect(desk.registerFamily(valid).ok).toBe(true);
  });

  it("R4-b: Saddar is refused and the message lists the five areas", () => {
    const desk = newDesk();
    const result = desk.registerFamily({ ...valid, area: "Saddar" });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toContain("Naya Nazimabad");
      expect(result.error).toContain("Malir");
    }
  });
});

describe("R5 family members", () => {
  it("R5-a: 4 members is accepted", () => {
    const desk = newDesk();
    expect(desk.registerFamily(valid).ok).toBe(true);
  });

  it("R5-b: 20 members is accepted", () => {
    const desk = newDesk();
    expect(desk.registerFamily({ ...valid, members: 20 }).ok).toBe(true);
  });

  it("R5-c: 21 members is refused", () => {
    const desk = newDesk();
    const result = desk.registerFamily({ ...valid, members: 21 });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toContain("members");
  });

  it("R5-d: 0 members is refused", () => {
    const desk = newDesk();
    const result = desk.registerFamily({ ...valid, members: 0 });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toContain("members");
  });

  it("R5-e: 2.5 members is refused", () => {
    const desk = newDesk();
    const result = desk.registerFamily({ ...valid, members: 2.5 });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toContain("members");
  });
});

describe("R6 monthly income", () => {
  it("R6-a: Rs 40000 is accepted", () => {
    const desk = newDesk();
    expect(desk.registerFamily({ ...valid, income: 40000 }).ok).toBe(true);
  });

  it("R6-b: Rs -500 is refused", () => {
    const desk = newDesk();
    const result = desk.registerFamily({ ...valid, income: -500 });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toContain("income");
  });

  it("R6-c: Rs 40000.50 is refused", () => {
    const desk = newDesk();
    const result = desk.registerFamily({ ...valid, income: 40000.5 });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toContain("income");
  });
});

describe("R10 bad input saves nothing and reports every problem", () => {
  it("R10-a: an empty name and a bad phone are both named in one message, and nothing is saved", () => {
    const desk = newDesk();
    const result = desk.registerFamily({ ...valid, name: "", phone: "123" });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.toLowerCase()).toContain("name");
      expect(result.error.toLowerCase()).toContain("phone");
    }
    expect(desk.getFamily(valid.cnic)).toBeUndefined();
  });
});

describe("R7 the same CNIC cannot be registered twice", () => {
  it("R7-a: registering the same CNIC again is refused and only one family is saved", () => {
    const desk = newDesk();
    expect(desk.registerFamily(valid).ok).toBe(true);
    const second = desk.registerFamily(valid);
    expect(second.ok).toBe(false);
    if (!second.ok) expect(second.error).toContain("already registered");
    const data = desk.getData() as { families: unknown[] };
    expect(data.families).toHaveLength(1);
  });

  it("R7-b: two different CNICs are both saved", () => {
    const desk = newDesk();
    expect(desk.registerFamily(valid).ok).toBe(true);
    expect(desk.registerFamily({ ...valid, cnic: "42101-2222222-8" }).ok).toBe(true);
    expect(desk.getFamily(valid.cnic)).toBeDefined();
    expect(desk.getFamily("42101-2222222-8")).toBeDefined();
  });
});

describe("R8 eligibility by income per person", () => {
  it("R8-a: 32000 for 4 members is exactly 8000 per person and eligible", () => {
    const desk = newDesk();
    expect(desk.registerFamily({ ...valid, income: 32000 })).toMatchObject({ ok: true, status: "eligible" });
  });

  it("R8-b: 40000 for 4 members is 10000 per person and review", () => {
    const desk = newDesk();
    expect(desk.registerFamily({ ...valid, income: 40000 })).toMatchObject({ ok: true, status: "review" });
  });

  it("R8-c: 48000 for 4 members is exactly 12000 per person and review", () => {
    const desk = newDesk();
    expect(desk.registerFamily({ ...valid, income: 48000 })).toMatchObject({ ok: true, status: "review" });
  });

  it("R8-d: 52000 for 4 members is 13000 per person and not eligible", () => {
    const desk = newDesk();
    expect(desk.registerFamily({ ...valid, income: 52000 })).toMatchObject({ ok: true, status: "not_eligible" });
  });

  it("R8-e: 33000 for 4 members is 8250 per person and review", () => {
    const desk = newDesk();
    expect(desk.registerFamily({ ...valid, income: 33000 })).toMatchObject({ ok: true, status: "review" });
  });

  it("R8-f: 0 income with 1 member is 0 per person and eligible", () => {
    const desk = newDesk();
    expect(desk.registerFamily({ ...valid, members: 1, income: 0 })).toMatchObject({ ok: true, status: "eligible" });
  });
});

describe("R9 the CNIC is masked on screen", () => {
  it("R9-a: 42101-1234567-1 is shown as 42101-*******-1", () => {
    expect(maskCnic("42101-1234567-1")).toBe("42101-*******-1");
  });

  it("R9-b: the middle 7 digits never appear in the masked form", () => {
    const masked = maskCnic("42101-9999999-9");
    expect(masked).toBe("42101-*******-9");
    expect(masked).not.toContain("9999999");
  });
});
