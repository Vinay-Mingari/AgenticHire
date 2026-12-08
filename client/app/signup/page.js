"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { useAuthStore } from "@/store/auth";

export default function SignupPage() {
  const router = useRouter();
  const setAuth = useAuthStore((state) => state.setAuth);
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      const result = await api("/auth/signup", {
        method: "POST",
        body: JSON.stringify({ name: form.get("name"), email: form.get("email"), password: form.get("password") })
      });
      setAuth(result.token, result.user);
      router.push("/dashboard");
    } catch (err) { setError(err.message); }
  }
  return (
    <main className="container" style={{ maxWidth: 420 }}>
      <form className="card" onSubmit={submit}>
        <h1>Create recruiter account</h1>
        <label className="field">Name<input name="name" required /></label>
        <label className="field">Email<input name="email" type="email" required /></label>
        <label className="field">Password<input name="password" type="password" minLength={8} required /></label>
        {error && <p style={{ color: "#dc2626" }}>{error}</p>}
        <button className="button" type="submit">Create account</button>
      </form>
    </main>
  );
}
