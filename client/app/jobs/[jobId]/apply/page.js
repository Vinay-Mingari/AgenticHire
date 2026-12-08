"use client";
import { use } from "react";
import { useState } from "react";
import { API_URL } from "@/lib/api";

export default function ApplyPage({ params }) {
  const { jobId } = use(params);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    setError("");
    const form = new FormData(event.currentTarget);
    form.append("jobId", jobId);
    try {
      const response = await fetch(`${API_URL}/candidates/upload`, { method: "POST", body: form });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error?.message || payload.error || "Upload failed");
      setResult(payload.data);
    } catch (err) { setError(err.message); }
  }

  return (
    <main className="container" style={{ maxWidth: 720 }}>
      <form className="card" onSubmit={submit}>
        <h1>Apply for this role</h1>
        <label className="field">Name<input name="name" required /></label>
        <label className="field">Email<input name="email" type="email" required /></label>
        <label className="field">Phone<input name="phone" /></label>
        <label className="field">Resume PDF<input name="resume" type="file" accept=".pdf,application/pdf" required /></label>
        {error && <p style={{ color: "#dc2626" }}>{error}</p>}
        {result && <p className="status">Application submitted. Workflow {result.workflowId} is processing.</p>}
        <button className="button" type="submit">Submit application</button>
      </form>
    </main>
  );
}
