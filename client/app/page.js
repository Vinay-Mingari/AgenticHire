import Link from "next/link";

export default function HomePage() {
  return (
    <main className="container">
      <div className="card" style={{ marginTop: 80 }}>
        <h1>AgenticHire</h1>
        <p>Spec-driven multi-agent recruitment workflow platform.</p>
        <div style={{ display: "flex", gap: 12 }}>
          <Link href="/login"><button className="button">Recruiter login</button></Link>
          <Link href="/dashboard/jobs"><button className="button secondary">Open dashboard</button></Link>
        </div>
      </div>
    </main>
  );
}
