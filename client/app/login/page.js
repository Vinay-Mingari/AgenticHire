"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { useAuthStore } from "@/store/auth";

export default function LoginPage() {
  const router = useRouter();
  const setAuth = useAuthStore((state) => state.setAuth);
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    setError("");
    const form = new FormData(event.currentTarget);
    try {
      const result = await api("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email: form.get("email"), password: form.get("password") })
      });
      setAuth(result.token, result.user);
      router.push("/dashboard");
    } catch (err) { setError(err.message); }
  }

  return (
    <main className="container" style={{ maxWidth: 420 }}>
      <form className="card" onSubmit={submit}>
        <h1>Recruiter login</h1>
        <label className="field">Email<input name="email" type="email" required /></label>
        <label className="field">Password<input name="password" type="password" required /></label>
        {error && <p style={{ color: "#dc2626" }}>{error}</p>}
        <button className="button" type="submit">Sign in</button>
        <p><a href="/signup">Create account</a></p>
      </form>
    </main>
  );
}
