"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";

export default function CandidatesPage() {
  const [candidates, setCandidates] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  useEffect(() => { api("/candidates").then(setCandidates).catch(console.error); }, []);
  const selected = candidates.find((candidate) => candidate._id === selectedId);
  return (
    <main className="container">
      <h1>Candidates</h1>
      <div className="grid">
        {candidates.map((candidate) => (
          <button className="card candidate-card" key={candidate._id} onClick={() => setSelectedId(candidate._id)} aria-pressed={selectedId === candidate._id}>
            <h2>{candidate.name}</h2>
            <p>{candidate.email}</p>
            <p>Match score: {candidate.match_score == null ? "Pending" : `${candidate.match_score}%`}</p>
            <span className="status">{candidate.status}</span>
            {candidate.missing_skills?.length > 0 && <p>Missing required skills: {candidate.missing_skills.join(", ")}</p>}
            <span className="review-link">Review screening evidence →</span>
          </button>
        ))}
        {candidates.length === 0 && <div className="card">No applications yet.</div>}
      </div>
      {selected && <section className="card review-panel" aria-live="polite">
        <div className="review-heading">
          <div><p className="eyebrow">SCREENING REVIEW</p><h2>{selected.name}</h2></div>
          <button className="button secondary" onClick={() => setSelectedId(null)}>Close</button>
        </div>
        <p className="review-note">This score helps prioritize applications. It does not make a hiring decision. Check each criterion against the original resume before taking action.</p>
        <h3>Criteria and resume evidence</h3>
        {selected.screening_explanation?.criteria?.length ? <div className="criteria-list">
          {selected.screening_explanation.criteria.map((criterion) => <article className="criterion" key={`${criterion.category}-${criterion.criterion}`}>
            <div className="criterion-title"><strong>{criterion.criterion}</strong><span className={criterion.met ? "criterion-met" : "criterion-missing"}>{criterion.met ? "Evidence found" : "Not found"}</span></div>
            {criterion.evidence ? <blockquote>“{criterion.evidence}”</blockquote> : <p className="muted">No matching evidence found in the extracted resume text.</p>}
          </article>)}
        </div> : <p className="muted">A screening explanation is not available for this application yet. It will appear after matching completes.</p>}
        {selected.screening_explanation?.breakdown && <>
          <h3>Score breakdown</h3>
          <dl className="score-breakdown">{Object.entries(selected.screening_explanation.breakdown).map(([key, value]) => <div key={key}><dt>{key.replaceAll("_", " ")}</dt><dd>{value.available === false ? "Not used; no policy context" : `${value.score ?? "—"}% · ${Math.round((value.weight || 0) * 100)}% weight`}</dd></div>)}</dl>
        </>}
        <p className="muted">{selected.screening_explanation?.evidence_note || "Resume parsing can miss relevant experience. Review the original resume and use consistent, job-related criteria."}</p>
      </section>}
    </main>
  );
}
