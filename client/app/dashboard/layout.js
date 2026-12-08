"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/auth";

export default function DashboardLayout({ children }) {
  const router = useRouter();
  const token = useAuthStore((state) => state.token);
  useEffect(() => {
    if (!token) router.replace("/login");
  }, [token, router]);
  if (!token) return null;
  return (
    <>
      <nav className="nav">
        <strong>AgenticHire</strong>
        <Link href="/dashboard">Overview</Link>
        <Link href="/dashboard/jobs">Jobs</Link>
        <Link href="/dashboard/candidates">Candidates</Link>
        <Link href="/dashboard/workflows">Workflows</Link>
        <Link href="/dashboard/analytics">Analytics</Link>
      </nav>
      {children}
    </>
  );
}
