/**
 * Ration Desk: the business rules.
 *
 * This file is the "contract". The lead's hidden tests call these exact names,
 * so keep every name, input and output below. You build the insides.
 *
 * Rules for this file:
 * - Only rules and data here. No React, no page code, no localStorage, no database.
 * - Every function returns a result. It never shows anything on the screen.
 */

export const AREAS = ["Naya Nazimabad", "Orangi", "Korangi", "Lyari", "Malir"] as const;
export const ITEMS = ["flour", "rice", "sugar", "oil", "daal"] as const;

export type Area = (typeof AREAS)[number];
export type Item = (typeof ITEMS)[number];
export type Status = "eligible" | "review" | "not_eligible";

/** What the volunteer types when registering a family. */
export type FamilyInput = {
  name: string;
  cnic: string; // like "42101-1234567-1"
  phone: string; // like "03001234567"
  area: string;
  members: number;
  income: number; // monthly income of the whole family, in rupees
};

/** The supervisor's decision on a "review" family (change 1, R29). */
export type Approval = {
  decision: "approve" | "reject";
  supervisor: string;
  date: string; // like "2026-12-15"
};

export type Family = FamilyInput & { status: Status; approval?: Approval };

/** Every action returns { ok: true, ... } or { ok: false, error: "clear message" }. */
export type Fail = { ok: false; error: string };
export type Result<T = object> = ({ ok: true } & T) | Fail;

export type MonthlyReport = {
  familiesServed: number;
  byArea: Record<Area, number>; // every area, 0 if nobody was served there
  stockUsed: Record<Item, number>; // every item, 0 if none was used
  notServed: string[]; // CNICs of eligible families not served in this month, in the order they were registered
};

/** All saved data. The page saves this (for example in localStorage) and gives it back next time. */
export type DeskData = unknown;

export type RationDesk = {
  registerFamily(input: FamilyInput): Result<{ status: Status }>;
  getFamily(cnic: string): Family | undefined;
  addStock(item: string, quantity: number): Result;
  getStock(): Record<Item, number>;
  getLowStockItems(): Item[];
  distribute(cnic: string, date: string): Result<{ slip: string; package: Record<Item, number> }>; // date like "2026-12-14"
  decideFamily(cnic: string, decision: "approve" | "reject", supervisor: string, date: string): Result<{ status: Status }>; // change 1: R27-R29
  getMonthlyReport(month: string): MonthlyReport; // month like "2026-12"
  getData(): DeskData;
};

/** Hides the middle of a CNIC: "42101-1234567-1" becomes "42101-*******-1". */
export function maskCnic(cnic: string): string {
  const parts = cnic.split("-");
  if (parts.length !== 3) return "****-*******-*";
  return `${parts[0]}-*******-${parts[2]}`;
}

/**
 * R26: the report as one CSV string, so the page can offer it as a download.
 * PENDING client answer (spec section 7): the columns and the file name are a working rule,
 * kept entirely inside this function so a client answer changes only here.
 * `names` (optional) maps a CNIC to the family name for the missed-families rows.
 */
export function reportToCsv(
  report: MonthlyReport,
  month: string,
  names: Record<string, string> = {},
): string {
  // A cell with a comma, a quote or a line break must be wrapped in quotes (CSV rule).
  function cell(value: string): string {
    if (/[",\r\n]/.test(value)) return `"${value.replace(/"/g, '""')}"`;
    return value;
  }

  const lines: string[] = [];
  const row = (...cells: string[]) => lines.push(cells.map(cell).join(","));

  row("Monthly report", month);
  row("Families served", String(report.familiesServed));
  lines.push("");
  row("Area", "Count");
  for (const area of AREAS) row(area, String(report.byArea[area]));
  lines.push("");
  row("Item", "Used");
  for (const item of ITEMS) row(item, `${report.stockUsed[item]} ${item === "oil" ? "litres" : "kg"}`);
  lines.push("");
  row("Name", "CNIC");
  for (const cnic of report.notServed) row(names[cnic] ?? "", maskCnic(cnic));
  return `${lines.join("\n")}\n`;
}

/** R13: the ration package for a family. Small is 1 to 4 members, Large is 5 or more. */
export function packageFor(members: number): Record<Item, number> {
  if (members >= 5) {
    return { flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 };
  }
  return { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 };
}

/**
 * R14: an item is "running low" below one Small package.
 * PENDING client answer (spec section 7): this is the working rule, not a confirmed one.
 */
const LOW_LEVEL: Record<Item, number> = { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 };

/** Everything one desk remembers. */
type DeskState = {
  families: Family[];
  stock: Record<Item, number>;
  collected: Record<string, string>;
  slips: SlipRecord[];
};

/** One handed-out ration, kept so slip numbers never repeat (R21). */
type SlipRecord = { cnic: string; date: string; slip: string };

/** Every item always starts at 0 (R11). */
function emptyStock(): Record<Item, number> {
  const stock = {} as Record<Item, number>;
  for (const item of ITEMS) stock[item] = 0;
  return stock;
}

/** Loads saved data, or starts with an empty desk. Each desk keeps its own copy. */
function loadState(saved?: DeskData): DeskState {
  const data = saved as Partial<DeskState> | undefined;
  const state: DeskState = { families: [], stock: emptyStock(), collected: {}, slips: [] };
  if (data && typeof data === "object") {
    if (Array.isArray(data.families)) {
      state.families = [...data.families];
    }
    if (data.stock && typeof data.stock === "object") {
      // Only the five known items are read back; anything else in the saved data is ignored.
      for (const item of ITEMS) {
        const value = (data.stock as Record<string, unknown>)[item];
        if (typeof value === "number" && Number.isFinite(value) && value >= 0) {
          state.stock[item] = value;
        }
      }
    }
    if (data.collected && typeof data.collected === "object") {
      for (const [cnic, date] of Object.entries(data.collected)) {
        if (typeof date === "string") state.collected[cnic] = date;
      }
    }
    if (Array.isArray(data.slips)) {
      for (const entry of data.slips) {
        if (entry && typeof entry.slip === "string" && typeof entry.date === "string") {
          state.slips.push({ cnic: String(entry.cnic ?? ""), date: entry.date, slip: entry.slip });
        }
      }
    }
  }
  return state;
}

/** R18: PENDING client answer (spec section 7). Working rule: the calendar month, "2026-12". */
function monthOf(date: string): string {
  return date.slice(0, 7);
}

/**
 * R21: PENDING client answer (spec section 7).
 * Working rule: the date and a per-day count, like "2026-12-14-01".
 * The count comes from the saved slips, so numbers never repeat, not even after a restart.
 */
function nextSlip(date: string, slips: SlipRecord[]): string {
  const today = slips.filter((entry) => entry.date === date).length;
  return `${date}-${String(today + 1).padStart(2, "0")}`;
}

/** R1-R6: checks every field and collects ALL problems, so nothing is saved when anything is wrong (R10). */
function checkFields(input: FamilyInput): string[] {
  const errors: string[] = [];
  if (input.name.trim() === "") {
    errors.push("Name of the head of the family is required.");
  }
  if (!/^\d{5}-\d{7}-\d$/.test(input.cnic)) {
    errors.push("CNIC must look like 42101-1234567-1 (5 digits, dash, 7 digits, dash, 1 digit).");
  }
  if (!/^03\d{9}$/.test(input.phone)) {
    errors.push("The phone must be 11 digits and start with 03, like 03001234567.");
  }
  if (!(AREAS as readonly string[]).includes(input.area)) {
    errors.push(`Area must be one of: ${AREAS.join(", ")}.`);
  }
  if (!Number.isInteger(input.members) || input.members < 1 || input.members > 20) {
    errors.push("Family members must be a whole number from 1 to 20.");
  }
  if (!Number.isInteger(input.income) || input.income < 0) {
    errors.push("Monthly income must be a whole number of rupees.");
  }
  return errors;
}

/** R8: income per person decides the status. The limits count as the lower band (up to and including). */
function statusFor(income: number, members: number): Status {
  if (income <= 8000 * members) return "eligible";
  if (income <= 12000 * members) return "review";
  return "not_eligible";
}

/**
 * Makes a desk. With saved data (from getData), it continues from that data.
 * Each desk keeps its own data: two desks never share families, stock or slips.
 */
export function createRationDesk(saved?: DeskData): RationDesk {
  const state = loadState(saved);

  return {
    registerFamily(input: FamilyInput): Result<{ status: Status }> {
      const errors = checkFields(input);
      if (errors.length > 0) {
        return { ok: false, error: errors.join(" ") };
      }
      if (state.families.some((family) => family.cnic === input.cnic)) {
        return { ok: false, error: "This CNIC is already registered." };
      }
      const family: Family = { ...input, status: statusFor(input.income, input.members) };
      state.families.push(family);
      return { ok: true, status: family.status };
    },

    getFamily(cnic: string): Family | undefined {
      return state.families.find((family) => family.cnic === cnic);
    },

    addStock(item: string, quantity: number): Result {
      if (!(ITEMS as readonly string[]).includes(item)) {
        return { ok: false, error: `Unknown item. Stock only keeps: ${ITEMS.join(", ")}.` };
      }
      if (!Number.isInteger(quantity) || quantity <= 0) {
        return { ok: false, error: "The quantity must be a whole number greater than 0." };
      }
      state.stock[item as Item] += quantity;
      return { ok: true };
    },

    getStock(): Record<Item, number> {
      return { ...state.stock };
    },

    getLowStockItems(): Item[] {
      // Strictly below the level is low; exactly at the level is fine (spec section 5).
      return ITEMS.filter((item) => state.stock[item] < LOW_LEVEL[item]);
    },

    distribute(cnic: string, date: string): Result<{ slip: string; package: Record<Item, number> }> {
      const family = state.families.find((entry) => entry.cnic === cnic);
      if (!family) {
        return { ok: false, error: "This CNIC is not registered." };
      }
      if (family.status === "review") {
        return { ok: false, error: "This family is in review: a supervisor must check the case first." };
      }
      if (family.status === "not_eligible") {
        return { ok: false, error: "This family is not eligible for ration." };
      }
      const previous = state.collected[cnic];
      if (previous !== undefined && monthOf(previous) === monthOf(date)) {
        return { ok: false, error: "This family already collected ration this month." };
      }
      const wanted = packageFor(family.members);
      // All or nothing (R19): check every item before anything changes.
      const missing = ITEMS.find((item) => state.stock[item] < wanted[item]);
      if (missing !== undefined) {
        return { ok: false, error: `Not enough ${missing} in stock for this package.` };
      }
      for (const item of ITEMS) {
        state.stock[item] -= wanted[item];
      }
      state.collected[cnic] = date;
      const slip = nextSlip(date, state.slips);
      state.slips.push({ cnic, date, slip });
      return { ok: true, slip, package: wanted };
    },

    /**
     * Change 1 (R27-R29): a supervisor decides a "review" family.
     * approve -> eligible, reject -> not eligible. Only "review" families can be decided,
     * and the supervisor's name and the date are recorded with the decision.
     */
    decideFamily(
      cnic: string,
      decision: "approve" | "reject",
      supervisor: string,
      date: string,
    ): Result<{ status: Status }> {
      const family = state.families.find((entry) => entry.cnic === cnic);
      if (!family) {
        return { ok: false, error: "This CNIC is not registered." };
      }
      if (family.status !== "review") {
        return { ok: false, error: "Only a family in review can be decided by a supervisor." };
      }
      if (decision !== "approve" && decision !== "reject") {
        return { ok: false, error: 'The decision must be "approve" or "reject".' };
      }
      if (supervisor.trim() === "") {
        return { ok: false, error: "The supervisor's name is required for a decision." };
      }
      family.status = decision === "approve" ? "eligible" : "not_eligible";
      family.approval = { decision, supervisor: supervisor.trim(), date };
      return { ok: true, status: family.status };
    },

    getMonthlyReport(month: string): MonthlyReport {
      // Only hand-outs that actually succeeded are counted: slips are written after every check passes.
      const served = state.slips.filter((entry) => monthOf(entry.date) === month);
      const byArea = {} as Record<Area, number>;
      for (const area of AREAS) byArea[area] = 0;
      for (const entry of served) {
        const family = state.families.find((candidate) => candidate.cnic === entry.cnic);
        // Areas are checked at registration, so this is always one of the five; the guard keeps the types honest.
        if (family && (AREAS as readonly string[]).includes(family.area)) {
          byArea[family.area as Area] += 1;
        }
      }
      const stockUsed = {} as Record<Item, number>;
      for (const item of ITEMS) stockUsed[item] = 0;
      // Each served family took the package for its size (R24). Families cannot be edited in this version, so the size is stable.
      for (const entry of served) {
        const family = state.families.find((candidate) => candidate.cnic === entry.cnic);
        if (!family) continue;
        const wanted = packageFor(family.members);
        for (const item of ITEMS) stockUsed[item] += wanted[item];
      }
      // R25: only eligible families, in registration order, minus the ones that served this month.
      const servedCnics = new Set(served.map((entry) => entry.cnic));
      const notServed = state.families
        .filter((family) => family.status === "eligible" && !servedCnics.has(family.cnic))
        .map((family) => family.cnic);
      return { familiesServed: served.length, byArea, stockUsed, notServed };
    },

    getData(): DeskData {
      return state;
    },
  };
}
