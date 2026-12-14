"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { createRationDesk, ITEMS } from "@/lib/ration-desk";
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

function readSaved(): { families?: unknown[]; stock?: Record<string, number> } | undefined {
  const raw = window.localStorage.getItem(STORAGE_KEY);
  return raw ? (JSON.parse(raw) as { families?: unknown[]; stock?: Record<string, number> }) : undefined;
}

export default function StockPage() {
  const [stock, setStock] = useState<Record<Item, number> | null>(null);
  const [lowItems, setLowItems] = useState<Item[]>([]);
  const [item, setItem] = useState<Item>(ITEMS[0]);
  const [quantity, setQuantity] = useState("");
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);

  // Read the saved stock only after the page is open (localStorage is not there during the first render).
  function refresh() {
    const desk = createRationDesk(readSaved());
    setStock(desk.getStock());
    setLowItems(desk.getLowStockItems());
  }

  useEffect(() => {
    refresh();
  }, []);

  function add(event: FormEvent) {
    event.preventDefault();
    const desk = createRationDesk(readSaved());
    // An empty box is not a number: Number("") would wrongly become 0.
    const amount = quantity === "" ? Number.NaN : Number(quantity);
    const result = desk.addStock(item, amount);
    if (!result.ok) {
      // Nothing changed; explain why and keep what was typed.
      setMessage({ kind: "error", text: result.error });
      refresh();
      return;
    }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(desk.getData()));
    setMessage({ kind: "ok", text: `${ITEM_LABELS[item]}: ${amount} ${UNITS[item]} added.` });
    setQuantity("");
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

      <h1>Stock</h1>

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

      <h2>Add stock</h2>
      <form onSubmit={add}>
        <p>
          <label>
            Item
            <br />
            <select value={item} onChange={(event) => setItem(event.target.value as Item)}>
              {ITEMS.map((name) => (
                <option key={name} value={name}>
                  {ITEM_LABELS[name]}
                </option>
              ))}
            </select>
          </label>
        </p>
        <p>
          <label>
            Quantity (whole number, more than 0)
            <br />
            <input
              type="number"
              value={quantity}
              onChange={(event) => setQuantity(event.target.value)}
            />
          </label>
        </p>
        <button type="submit">Add</button>
      </form>
    </main>
  );
}
