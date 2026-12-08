"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";

export default function JobsPage() {
  const [jobs, setJobs] = useState([]);
  useEffect(() => { api("/jobs").then(setJobs).catch(console.error); }, []);
  return (
    <main className="container">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h1>Jobs</h1>
        <Link href="/dashboard/jobs/create"><button className="button">Create job</button></Link>
      </div>
      <div className="grid">
        {jobs.map((job) => (
          <div className="card" key={job._id}>
            <h2>{job.title}</h2>
            <p>{job.description}</p>
            <span className="status">{job.status}</span>
            <div style={{ marginTop: 12 }}>
              <Link href={`/jobs/${job._id}/apply`}>Public apply link</Link>
            </div>
          </div>
        ))}
        {jobs.length === 0 && <div className="card">No jobs yet.</div>}
      </div>
    </main>
  );
}
