"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase";
import StatsCards from "@/components/admin/StatsCards";
import UsersTable from "@/components/admin/UsersTable";

interface User {
  id: string;
  email: string;
  full_name: string | null;
  role: string;
  created_at: string;
  submission_count: number;
}

interface AdminStats {
  totalUsers: number;
  totalSubmissions: number;
  completedSubmissions: number;
  avgAiScore: number | null;
}

export default function AdminPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [stats, setStats] = useState<AdminStats>({
    totalUsers: 0,
    totalSubmissions: 0,
    completedSubmissions: 0,
    avgAiScore: null,
  });
  const [loading, setLoading] = useState(true);
  const [unauthorized, setUnauthorized] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    async function loadAdminData() {
      // Check if admin
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        router.push("/login");
        return;
      }

      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();

      if (profile?.role !== "admin") {
        setUnauthorized(true);
        setLoading(false);
        return;
      }

      // Fetch all profiles
      const { data: profiles } = await supabase
        .from("profiles")
        .select("*")
        .order("created_at", { ascending: false });

      // Fetch all submissions
      const { data: submissions } = await supabase
        .from("submissions")
        .select("*");

      // Build users with submission counts
      const usersWithCounts: User[] = (profiles ?? []).map((p) => ({
        id: p.id,
        email: p.email,
        full_name: p.full_name,
        role: p.role,
        created_at: p.created_at,
        submission_count: (submissions ?? []).filter((s) => s.user_id === p.id)
          .length,
      }));

      // Calculate stats
      const completed = (submissions ?? []).filter(
        (s) => s.status === "complete",
      );
      const aiScores = completed
        .filter((s) => s.ai_score !== null)
        .map((s) => s.ai_score as number);
      const avgAi =
        aiScores.length > 0
          ? Math.round(aiScores.reduce((a, b) => a + b, 0) / aiScores.length)
          : null;

      setUsers(usersWithCounts);
      setStats({
        totalUsers: profiles?.length ?? 0,
        totalSubmissions: submissions?.length ?? 0,
        completedSubmissions: completed.length,
        avgAiScore: avgAi,
      });
      setLoading(false);
    }

    loadAdminData();
  }, []);

  if (loading) {
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          height: "60vh",
        }}
      >
        <div style={{ textAlign: "center" }}>
          <div
            style={{
              width: 40,
              height: 40,
              border: "3px solid #1f1f2e",
              borderTop: "3px solid #6366f1",
              borderRadius: "50%",
              animation: "spin 0.8s linear infinite",
              margin: "0 auto 16px",
            }}
          />
          <p style={{ color: "#6b7280", fontSize: 14 }}>
            Loading admin data...
          </p>
          <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
        </div>
      </div>
    );
  }

  if (unauthorized) {
    return (
      <div style={{ textAlign: "center", padding: 60 }}>
        <div
          style={{
            width: 56,
            height: 56,
            borderRadius: "50%",
            background: "rgba(239,68,68,0.1)",
            border: "1px solid rgba(239,68,68,0.2)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            margin: "0 auto 16px",
          }}
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#f87171"
            strokeWidth="2"
          >
            <circle cx="12" cy="12" r="10" />
            <path d="M15 9l-6 6M9 9l6 6" />
          </svg>
        </div>
        <h2
          style={{
            color: "#fff",
            fontSize: 20,
            fontWeight: 700,
            margin: "0 0 8px",
          }}
        >
          Access Denied
        </h2>
        <p style={{ color: "#6b7280", fontSize: 14, margin: "0 0 24px" }}>
          You don't have permission to view this page.
        </p>
        <button
          onClick={() => router.push("/dashboard")}
          style={{
            padding: "8px 20px",
            borderRadius: 8,
            background: "#6366f1",
            border: "none",
            color: "#fff",
            fontSize: 14,
            cursor: "pointer",
          }}
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            marginBottom: 4,
          }}
        >
          <h1
            style={{
              color: "#fff",
              fontSize: 24,
              fontWeight: 700,
              margin: 0,
              letterSpacing: "-0.5px",
            }}
          >
            Admin Dashboard
          </h1>
          <span
            style={{
              background: "rgba(99,102,241,0.2)",
              color: "#818cf8",
              fontSize: 11,
              fontWeight: 700,
              padding: "3px 8px",
              borderRadius: 4,
              letterSpacing: "0.05em",
            }}
          >
            ADMIN
          </span>
        </div>
        <p style={{ color: "#6b7280", fontSize: 14, margin: 0 }}>
          Overview of all users and submissions across Checkmate.
        </p>
      </div>

      {/* Stats */}
      <StatsCards
        totalUsers={stats.totalUsers}
        totalSubmissions={stats.totalSubmissions}
        completedSubmissions={stats.completedSubmissions}
        avgAiScore={stats.avgAiScore}
      />

      {/* Users table */}
      <div style={{ marginBottom: 24 }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 16,
          }}
        >
          <h2
            style={{ color: "#fff", fontSize: 18, fontWeight: 700, margin: 0 }}
          >
            All Users
          </h2>
          <span style={{ color: "#6b7280", fontSize: 13 }}>
            {users.length} user{users.length !== 1 ? "s" : ""}
          </span>
        </div>
        <UsersTable users={users} />
      </div>
    </div>
  );
}
