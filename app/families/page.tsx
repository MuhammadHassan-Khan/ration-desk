"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { AREAS, createRationDesk, maskCnic } from "@/lib/ration-desk";
import type { Family, FamilyInput, Status } from "@/lib/ration-desk";

const STORAGE_KEY = "ration-desk-data";

type SavedData = { families: Family[] };

type FormState = {
  name: string;
  cnic: string;
  phone: string;
  area: string;
  members: string;
  income: string;
};

const emptyForm: FormState = {
  name: "",
  cnic: "",
  phone: "",
  area: AREAS[0],
  members: "",
  income: "",
};

function readSaved(): SavedData | undefined {
  const raw = window.localStorage.getItem(STORAGE_KEY);
  return raw ? (JSON.parse(raw) as SavedData) : undefined;
}

function savedFamilies(): Family[] {
  return readSaved()?.families ?? [];
}

function statusLabel(status: Status): string {
  if (status === "eligible") return "Eligible";
  if (status === "review") return "Review";
  return "Not eligible";
}

export default function FamiliesPage() {
  const [form, setForm] = useState<FormState>(emptyForm);
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [families, setFamilies] = useState<Family[]>([]);
  const [decision, setDecision] = useState<{ cnic: string; supervisor: string }>({ cnic: "", supervisor: "" });
  const [decisionMessage, setDecisionMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);

  // Read the saved families only after the page is open (localStorage is not there during the first render).
  useEffect(() => {
    setFamilies(savedFamilies());
  }, []);

  function update(key: keyof FormState, value: string) {
    setForm((current) => ({ ...current, [key]: value }) as FormState);
  }

  function register(event: FormEvent) {
    event.preventDefault();
    const desk = createRationDesk(readSaved());
    const input: FamilyInput = {
      name: form.name,
      cnic: form.cnic,
      phone: form.phone,
      area: form.area,
      // An empty box is not a number: Number("") would wrongly become 0.
      members: form.members === "" ? Number.NaN : Number(form.members),
      income: form.income === "" ? Number.NaN : Number(form.income),
    };
    const result = desk.registerFamily(input);
    if (!result.ok) {
      // R10: nothing was saved, the form stays filled and every problem is shown.
      setMessage({ kind: "error", text: result.error });
      setFamilies(savedFamilies());
      return;
    }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(desk.getData()));
    setMessage({ kind: "ok", text: `Family registered. Status: ${statusLabel(result.status)}` });
    setFamilies(savedFamilies());
    setForm({ ...emptyForm, area: form.area });
  }

  /** Change 1 (R29): the date of a decision is the day the supervisor decides, not the registration day. */
  function today(): string {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  }

  /** Change 1 (R27-R29): approve or reject the family currently chosen in the supervisor section. */
  function decide(kind: "approve" | "reject") {
    const desk = createRationDesk(readSaved());
    const result = desk.decideFamily(decision.cnic, kind, decision.supervisor, today());
    if (!result.ok) {
      // Nothing changed: empty supervisor name, or a family that is not in review.
      setDecisionMessage({ kind: "error", text: result.error });
      return;
    }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(desk.getData()));
    const family = savedFamilies().find((entry) => entry.cnic === decision.cnic);
    const word = kind === "approve" ? "Approved" : "Rejected";
    setDecisionMessage({
      kind: "ok",
      text: `${word} by ${decision.supervisor.trim()} on ${today()}. ${family?.name ?? "The family"} is now ${statusLabel(result.status)}.`,
    });
    setFamilies(savedFamilies());
  }

  const reviewFamilies = families.filter((family) => family.status === "review");
  // A family that was just decided is no longer in review, so the choice clears itself.
  const selectedCnic = reviewFamilies.some((family) => family.cnic === decision.cnic) ? decision.cnic : "";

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

      <h1>Register family</h1>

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

      <form onSubmit={register}>
        <p>
          <label>
            Name of head of family
            <br />
            <input
              type="text"
              value={form.name}
              onChange={(event) => update("name", event.target.value)}
            />
          </label>
        </p>
        <p>
          <label>
            CNIC (like 42101-1234567-1)
            <br />
            <input
              type="text"
              value={form.cnic}
              onChange={(event) => update("cnic", event.target.value)}
            />
          </label>
        </p>
        <p>
          <label>
            Phone (like 03001234567)
            <br />
            <input
              type="text"
              value={form.phone}
              onChange={(event) => update("phone", event.target.value)}
            />
          </label>
        </p>
        <p>
          <label>
            Area
            <br />
            <select value={form.area} onChange={(event) => update("area", event.target.value)}>
              {AREAS.map((area) => (
                <option key={area} value={area}>
                  {area}
                </option>
              ))}
            </select>
          </label>
        </p>
        <p>
          <label>
            Family members (1 to 20)
            <br />
            <input
              type="number"
              value={form.members}
              onChange={(event) => update("members", event.target.value)}
            />
          </label>
        </p>
        <p>
          <label>
            Monthly income of the family (rupees)
            <br />
            <input
              type="number"
              value={form.income}
              onChange={(event) => update("income", event.target.value)}
            />
          </label>
        </p>
        <button type="submit">Register</button>
      </form>

      <h2>Families</h2>
      {families.length === 0 ? (
        <p>No families registered yet.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>CNIC</th>
              <th>Area</th>
              <th>Members</th>
              <th>Income</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {families.map((family) => (
              <tr key={family.cnic}>
                <td>{family.name}</td>
                <td>{maskCnic(family.cnic)}</td>
                <td>{family.area}</td>
                <td>{family.members}</td>
                <td>Rs {family.income}</td>
                <td>
                  {statusLabel(family.status)}
                  {family.approval && (
                    <>
                      <br />
                      <small>
                        {family.approval.decision === "approve" ? "Approved" : "Rejected"} by{" "}
                        {family.approval.supervisor} on {family.approval.date}
                      </small>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {reviewFamilies.length > 0 && (
        <section>
          <h2>Supervisor decision</h2>
          <p>These families are waiting for a supervisor check:</p>
          <p>
            <label>
              Family in review
              <br />
              <select
                value={selectedCnic}
                onChange={(event) => setDecision({ ...decision, cnic: event.target.value })}
              >
                <option value="">Choose a family</option>
                {reviewFamilies.map((family) => (
                  <option key={family.cnic} value={family.cnic}>
                    {family.name} - {maskCnic(family.cnic)}
                  </option>
                ))}
              </select>
            </label>
          </p>
          <p>
            <label>
              Supervisor name
              <br />
              <input
                type="text"
                value={decision.supervisor}
                onChange={(event) => setDecision({ ...decision, supervisor: event.target.value })}
              />
            </label>
          </p>
          <p>
            <button type="button" disabled={selectedCnic === ""} onClick={() => decide("approve")}>
              Approve
            </button>
            {" "}
            <button type="button" disabled={selectedCnic === ""} onClick={() => decide("reject")}>
              Reject
            </button>
          </p>
        </section>
      )}

      {decisionMessage && (
        <p
          role="status"
          style={{
            color: decisionMessage.kind === "error" ? "#a40000" : "#0a6b2d",
            border: `1px solid ${decisionMessage.kind === "error" ? "#a40000" : "#0a6b2d"}`,
            padding: "8px 12px",
          }}
        >
          {decisionMessage.text}
        </p>
      )}
    </main>
  );
}
