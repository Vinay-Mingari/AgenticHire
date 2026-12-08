"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";

export default function DashboardPage() {
  const [counts, setCounts] = useState({ jobs: 0, candidates: 0 });
  useEffect(() => {
    Promise.all([api("/jobs"), api("/candidates")])
      .then(([jobs, candidates]) => setCounts({ jobs: jobs.length, candidates: candidates.length }))
      .catch(() => {});
  }, []);
  return (
    <main className="container">
      <h1>Recruiter dashboard</h1>
      <div className="grid" style={{ gridTemplateColumns: "repeat(2, minmax(0, 1fr))" }}>
        <div className="card"><h2>{counts.jobs}</h2><p>Open jobs</p></div>
        <div className="card"><h2>{counts.candidates}</h2><p>Candidates</p></div>
      </div>
    </main>
  );
}
