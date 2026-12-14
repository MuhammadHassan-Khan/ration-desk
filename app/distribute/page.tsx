"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { createRationDesk, maskCnic, ITEMS, packageFor } from "@/lib/ration-desk";
import type { Item } from "@/lib/ration-desk";

const STORAGE_KEY = "ration-desk-data";

const UNITS: Record<Item, string> = {
  flour: "kg",
  rice: "kg",
  sugar: "kg",
  oil: "litres",
  daal: "kg",
};

const ITEM_LABELS: Record<Item, string> = {
  flour: "Flour",
  rice: "Rice",
  sugar: "Sugar",
  oil: "Oil",
  daal: "Daal",
};

type SavedData = { families?: unknown[]; stock?: Record<string, number>; collected?: Record<string, string>; slips?: unknown[] };

type SlipView = {
  slip: string;
  name: string;
  cnic: string;
  area: string;
  date: string;
  size: "Small" | "Large";
  items: Record<Item, number>;
};

function readSaved(): SavedData | undefined {
  const raw = window.localStorage.getItem(STORAGE_KEY);
  return raw ? (JSON.parse(raw) as SavedData) : undefined;
}

function today(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

export default function DistributePage() {
  const [cnic, setCnic] = useState("");
  const [date, setDate] = useState("");
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [slip, setSlip] = useState<SlipView | null>(null);
  const [stock, setStock] = useState<Record<Item, number> | null>(null);
  const [lowItems, setLowItems] = useState<Item[]>([]);

  function refresh() {
    const desk = createRationDesk(readSaved());
    setStock(desk.getStock());
    setLowItems(desk.getLowStockItems());
  }

  // The date defaults to today only after the page is open (the server has no "today" for this visitor).
  useEffect(() => {
    setDate(today());
    refresh();
  }, []);

  function giveRation(event: FormEvent) {
    event.preventDefault();
    const saved = readSaved();
    const desk = createRationDesk(saved);
    const result = desk.distribute(cnic.trim(), date);
    if (!result.ok) {
      // One clear reason, and nothing changes (no save).
      setMessage({ kind: "error", text: result.error });
      setSlip(null);
      refresh();
      return;
    }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(desk.getData()));

    // Build the slip from the data we already had plus the package that was given.
    const family = (saved?.families ?? []) as {
      name: string;
      cnic: string;
      area: string;
      members: number;
    }[];
    const found = family.find((entry) => entry.cnic === cnic.trim());
    const items = packageFor(found?.members ?? 4);
    setSlip({
      slip: result.slip,
      name: found?.name ?? "",
      cnic: found?.cnic ?? cnic.trim(),
      area: found?.area ?? "",
      date,
      size: (found?.members ?? 4) >= 5 ? "Large" : "Small",
      items,
    });
    setMessage({ kind: "ok", text: "Ration given." });
    setCnic("");
    refresh();
  }

  return (
    <main>
      <nav>
        <Link href="/">Home</Link>
        {" | "}
        <Link href="/families">Register family</Link>
        {" | "}
        <Link href="/stock">Stock</Link>
        {" | "}
        <Link href="/distribute">Distribution day</Link>
        {" | "}
        <Link href="/report">Monthly report</Link>
      </nav>

      <h1>Distribution day</h1>

      {message && (
        <p
          role="status"
          style={{
            color: message.kind === "error" ? "#a40000" : "#0a6b2d",
            border: `1px solid ${message.kind === "error" ? "#a40000" : "#0a6b2d"}`,
            padding: "8px 12px",
          }}
        >
          {message.text}
        </p>
      )}

      <form onSubmit={giveRation}>
        <p>
          <label>
            CNIC of the family (like 42101-1234567-1)
            <br />
            <input type="text" value={cnic} onChange={(event) => setCnic(event.target.value)} />
          </label>
        </p>
        <p>
          <label>
            Date
            <br />
            <input type="date" value={date} onChange={(event) => setDate(event.target.value)} />
          </label>
        </p>
        <button type="submit">Give ration</button>
      </form>

      {slip && (
        <div
          style={{ border: "1px solid #1c2430", padding: "12px 16px", marginTop: "16px" }}
          aria-label="Slip"
        >
          <h2>Slip {slip.slip}</h2>
          <p>
            {slip.name} — {maskCnic(slip.cnic)}
            <br />
            Area: {slip.area}
            <br />
            Date: {slip.date}
            <br />
            Package: {slip.size}
          </p>
          <ul>
            {ITEMS.map((item) => (
              <li key={item}>
                {ITEM_LABELS[item]}: {slip.items[item]} {UNITS[item]}
              </li>
            ))}
          </ul>
        </div>
      )}

      <h2>Stock now</h2>
      {stock === null ? (
        <p>Loading stock...</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Item</th>
              <th>In store</th>
              <th>Warning</th>
            </tr>
          </thead>
          <tbody>
            {ITEMS.map((name) => (
              <tr key={name}>
                <td>{ITEM_LABELS[name]}</td>
                <td>
                  {stock[name]} {UNITS[name]}
                </td>
                <td style={{ color: lowItems.includes(name) ? "#a40000" : "#0a6b2d" }}>
                  {lowItems.includes(name) ? "Running low" : "OK"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  );
}
