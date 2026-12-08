"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";

export default function CreateJobPage() {
  const router = useRouter();
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventEvent?.();
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      await api("/jobs", {
        method: "POST",
        body: JSON.stringify({
          title: form.get("title"),
          description: form.get("description"),
          required_skills: String(form.get("required_skills")).split(",").map((item) => item.trim()).filter(Boolean),
          preferred_skills: String(form.get("preferred_skills")).split(",").map((item) => item.trim()).filter(Boolean),
          min_experience: Number(form.get("min_experience")),
          hiring_spec_id: form.get("hiring_spec_id")
        })
      });
      router.push("/dashboard/jobs");
    } catch (err) { setError(err.message); }
  }

  return (
    <main className="container" style={{ maxWidth: 720 }}>
      <form className="card" onSubmit={submit}>
        <h1>Create job</h1>
        <label className="field">Title<input name="title" required /></label>
        <label className="field">Description<textarea name="description" rows={5} required /></label>
        <label className="field">Required skills<input name="required_skills" placeholder="React, JavaScript, CSS" /></label>
        <label className="field">Preferred skills<input name="preferred_skills" placeholder="Next.js, Tailwind CSS" /></label>
        <label className="field">Minimum experience<input name="min_experience" type="number" min="0" defaultValue="0" /></label>
        <label className="field">Hiring spec
          <select name="hiring_spec_id"><option value="frontend-developer">Frontend Developer</option></select>
        </label>
        {error && <p style={{ color: "#dc2626" }}>{error}</p>}
        <button className="button" type="submit">Create job</button>
      </form>
    </main>
  );
}
