"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";

export default function AnalyticsPage() {
  const [candidates, setCandidates] = useState([]);
  const [workflows, setWorkflows] = useState([]);
  useEffect(() => {
    Promise.all([api("/candidates"), api("/workflow")])
      .then(([candidateData, workflowData]) => {
        setCandidates(candidateData);
        setWorkflows(workflowData);
      })
      .catch(console.error);
  }, []);
  const shortlisted = candidates.filter((item) => item.status === "shortlisted").length;
  const rejected = candidates.filter((item) => item.status === "rejected").length;
  const completed = workflows.filter((item) => item.status === "completed").length;
  const failed = workflows.filter((item) => item.status === "failed").length;
  const completionRate = workflows.length ? Math.round((completed / workflows.length) * 100) : 0;
  return (
    <main className="container">
      <h1>Analytics</h1>
      <div className="grid" style={{ gridTemplateColumns: "repeat(3, minmax(0, 1fr))" }}>
        <div className="card"><h2>{candidates.length}</h2><p>Applications</p></div>
        <div className="card"><h2>{shortlisted}</h2><p>Shortlisted</p></div>
        <div className="card"><h2>{rejected}</h2><p>Rejected</p></div>
        <div className="card"><h2>{completionRate}%</h2><p>Workflow completion rate</p></div>
        <div className="card"><h2>{completed}</h2><p>Completed workflows</p></div>
        <div className="card"><h2>{failed}</h2><p>Failed workflows</p></div>
      </div>
    </main>
  );
}
