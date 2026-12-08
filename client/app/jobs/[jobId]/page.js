import Link from "next/link";
import { API_URL } from "@/lib/api";

export default async function PublicJobPage({ params }) {
  const { jobId } = await params;
  const response = await fetch(`${API_URL}/public/jobs/${jobId}`, { cache: "no-store" });
  if (!response.ok) return <main className="container"><div className="card">Job not found.</div></main>;
  const payload = await response.json();
  const job = payload.data;
  return (
    <main className="container" style={{ maxWidth: 720 }}>
      <div className="card">
        <h1>{job.title}</h1>
        <p>{job.description}</p>
        <h3>Required skills</h3>
        <p>{job.required_skills?.join(", ") || "Not specified"}</p>
        <Link href={`/jobs/${jobId}/apply`}><button className="button">Apply now</button></Link>
      </div>
    </main>
  );
}
