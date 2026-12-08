"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";

export default function CandidatesPage() {
  const [candidates, setCandidates] = useState([]);
  useEffect(() => { api("/candidates").then(setCandidates).catch(console.error); }, []);
  return (
    <main className="container">
      <h1>Candidates</h1>
      <div className="grid">
        {candidates.map((candidate) => (
          <div className="card" key={candidate._id}>
            <h2>{candidate.name}</h2>
            <p>{candidate.email}</p>
            <p>Match score: {candidate.match_score ?? "Pending"}</p>
            <span className="status">{candidate.status}</span>
          </div>
        ))}
        {candidates.length === 0 && <div className="card">No applications yet.</div>}
      </div>
    </main>
  );
}
