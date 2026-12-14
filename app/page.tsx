import Link from "next/link";

export default function Home() {
  return (
    <main>
      <h1>Ration Desk</h1>
      <p>A welfare desk in Karachi: register families and hand out the monthly ration.</p>
      <nav>
        <Link href="/families">Register family</Link>
        {" | "}
        <Link href="/stock">Stock</Link>
        {" | "}
        <Link href="/distribute">Distribution day</Link>
        {" | "}
        <Link href="/report">Monthly report</Link>
      </nav>
    </main>
  );
}
