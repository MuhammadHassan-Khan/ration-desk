"use client";

import { ChangeEvent, useEffect, useState } from "react";
import Link from "next/link";
import { AREAS, ITEMS, createRationDesk, maskCnic, reportToCsv } from "@/lib/ration-desk";
import type { Area, Item, MonthlyReport } from "@/lib/ration-desk";

const STORAGE_KEY = "ration-desk-data";

const AREA_LABELS: Record<Area, string> = {
  "Naya Nazimabad": "Naya Nazimabad",
  Orangi: "Orangi",
  Korangi: "Korangi",
  Lyari: "Lyari",
  Malir: "Malir",
};

const ITEM_LABELS: Record<Item, string> = {
  flour: "Flour",
  rice: "Rice",
  sugar: "Sugar",
  oil: "Oil",
  daal: "Daal",
};

const UNITS: Record<Item, string> = {
  flour: "kg",
  rice: "kg",
  sugar: "kg",
  oil: "litres",
  daal: "kg",
};

type SavedData = { families?: { name: string; cnic: string }[] };

function readSaved(): SavedData | undefined {
  const raw = window.localStorage.getItem(STORAGE_KEY);
  return raw ? (JSON.parse(raw) as SavedData) : undefined;
}

function thisMonth(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

export default function ReportPage() {
  const [month, setMonth] = useState("");
  const [report, setReport] = useState<MonthlyReport | null>(null);
  const [names, setNames] = useState<Record<string, string>>({});

  function load(chosen: string) {
    const saved = readSaved();
    const desk = createRationDesk(saved);
    setReport(desk.getMonthlyReport(chosen));
    const map: Record<string, string> = {};
    for (const family of saved?.families ?? []) map[family.cnic] = family.name;
    setNames(map);
  }

  // The month starts as today only after the page is open (the server has no "today" for this visitor).
  useEffect(() => {
    const initial = thisMonth();
    setMonth(initial);
    load(initial);
  }, []);

  function chooseMonth(event: ChangeEvent<HTMLInputElement>) {
    const chosen = event.target.value;
    setMonth(chosen);
    if (chosen !== "") load(chosen);
  }

  function downloadCsv() {
    if (!report) return;
    const csv = reportToCsv(report, month, names);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `ration-report-${month}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  const missed = (report?.notServed ?? []).map((cnic) => ({
    cnic,
    name: names[cnic] ?? "",
  }));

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

      <h1>Monthly report</h1>

      <p>
        <label>
          Month
          <br />
          <input type="month" value={month} onChange={chooseMonth} />
        </label>
      </p>

      {report === null ? (
        <p>Loading report...</p>
      ) : (
        <div>
          <h2>Families served</h2>
          <p role="status">
            {report.familiesServed} {report.familiesServed === 1 ? "family" : "families"} got ration in{" "}
            {month}.
          </p>

          <h2>By area</h2>
          <table>
            <thead>
              <tr>
                <th>Area</th>
                <th>Families served</th>
              </tr>
            </thead>
            <tbody>
              {AREAS.map((area) => (
                <tr key={area}>
                  <td>{AREA_LABELS[area]}</td>
                  <td>{report.byArea[area]}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <h2>Items used</h2>
          <table>
            <thead>
              <tr>
                <th>Item</th>
                <th>Used</th>
              </tr>
            </thead>
            <tbody>
              {ITEMS.map((item) => (
                <tr key={item}>
                  <td>{ITEM_LABELS[item]}</td>
                  <td>
                    {report.stockUsed[item]} {UNITS[item]}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <h2>Eligible families who did not collect</h2>
          {missed.length === 0 ? (
            <p>Everyone eligible collected this month. Nobody was missed.</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>CNIC</th>
                </tr>
              </thead>
              <tbody>
                {missed.map((entry) => (
                  <tr key={entry.cnic}>
                    <td>{entry.name}</td>
                    <td>{maskCnic(entry.cnic)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          <p>
            <button type="button" onClick={downloadCsv}>
              Download CSV
            </button>
          </p>
        </div>
      )}
    </main>
  );
}
