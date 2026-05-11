"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase";

export default function AccountPage() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("");
  const [joinedAt, setJoinedAt] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState(false);
  const [error, setError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const supabase = createClient();

  useEffect(() => {
    async function loadProfile() {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      const { data: profile } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();

      setEmail(profile?.email ?? user.email ?? "");
      setFullName(profile?.full_name ?? "");
      setRole(profile?.role ?? "user");
      setJoinedAt(profile?.created_at ?? "");
      setLoading(false);
    }
    loadProfile();
  }, []);

  async function handleSaveProfile() {
    setSaving(true);
    setError("");
    setProfileSuccess(false);

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const { error } = await supabase
      .from("profiles")
      .update({ full_name: fullName })
      .eq("id", user.id);

    if (error) {
      setError(error.message);
    } else {
      setProfileSuccess(true);
      setTimeout(() => setProfileSuccess(false), 3000);
    }
    setSaving(false);
  }

  async function handleChangePassword() {
    setChangingPassword(true);
    setPasswordError("");
    setPasswordSuccess(false);

    if (newPassword !== confirmPassword) {
      setPasswordError("Passwords do not match");
      setChangingPassword(false);
      return;
    }

    if (newPassword.length < 6) {
      setPasswordError("Password must be at least 6 characters");
      setChangingPassword(false);
      return;
    }

    const { error } = await supabase.auth.updateUser({ password: newPassword });

    if (error) {
      setPasswordError(error.message);
    } else {
      setPasswordSuccess(true);
      setNewPassword("");
      setConfirmPassword("");
      setTimeout(() => setPasswordSuccess(false), 3000);
    }
    setChangingPassword(false);
  }

  const inputStyle = {
    width: "100%",
    boxSizing: "border-box" as const,
    background: "#0d0d14",
    border: "1px solid #2a2a3d",
    borderRadius: 10,
    padding: "10px 14px",
    color: "#fff",
    fontSize: 14,
    outline: "none",
    transition: "border-color 0.15s",
  };

  const labelStyle = {
    display: "block" as const,
    color: "#9ca3af",
    fontSize: 13,
    fontWeight: 500,
    marginBottom: 6,
  };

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
          <p style={{ color: "#6b7280", fontSize: 14 }}>Loading account...</p>
          <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 600 }}>
      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <h1
          style={{
            color: "#fff",
            fontSize: 24,
            fontWeight: 700,
            margin: "0 0 4px",
            letterSpacing: "-0.5px",
          }}
        >
          Account
        </h1>
        <p style={{ color: "#6b7280", fontSize: 14, margin: 0 }}>
          Manage your profile and security settings
        </p>
      </div>

      {/* Profile card */}
      <div
        style={{
          background: "#0d0d14",
          border: "1px solid #1f1f2e",
          borderRadius: 16,
          padding: 28,
          marginBottom: 20,
        }}
      >
        {/* Avatar + info */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 16,
            marginBottom: 28,
            paddingBottom: 28,
            borderBottom: "1px solid #1f1f2e",
          }}
        >
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: "50%",
              background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 22,
              fontWeight: 700,
              color: "#fff",
              flexShrink: 0,
            }}
          >
            {(fullName || email)[0]?.toUpperCase() ?? "?"}
          </div>
          <div>
            <p
              style={{
                color: "#fff",
                fontSize: 16,
                fontWeight: 600,
                margin: "0 0 4px",
              }}
            >
              {fullName || "No name set"}
            </p>
            <p style={{ color: "#6b7280", fontSize: 13, margin: "0 0 6px" }}>
              {email}
            </p>
            <div style={{ display: "flex", gap: 8 }}>
              <span
                style={{
                  background:
                    role === "admin"
                      ? "rgba(99,102,241,0.1)"
                      : "rgba(107,114,128,0.1)",
                  color: role === "admin" ? "#818cf8" : "#9ca3af",
                  fontSize: 11,
                  fontWeight: 600,
                  padding: "2px 8px",
                  borderRadius: 20,
                  letterSpacing: "0.05em",
                }}
              >
                {role.toUpperCase()}
              </span>
              {joinedAt && (
                <span style={{ color: "#4b5563", fontSize: 12 }}>
                  Joined{" "}
                  {new Date(joinedAt).toLocaleDateString("en-GB", {
                    month: "long",
                    year: "numeric",
                  })}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Edit name */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div>
            <label style={labelStyle}>Full Name</label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Your full name"
              style={inputStyle}
              onFocus={(e) => (e.target.style.borderColor = "#6366f1")}
              onBlur={(e) => (e.target.style.borderColor = "#2a2a3d")}
            />
          </div>
          <div>
            <label style={labelStyle}>Email</label>
            <input
              type="email"
              value={email}
              disabled
              style={{ ...inputStyle, opacity: 0.5, cursor: "not-allowed" }}
            />
            <p style={{ color: "#4b5563", fontSize: 12, margin: "4px 0 0" }}>
              Email cannot be changed
            </p>
          </div>

          {error && (
            <div
              style={{
                background: "rgba(239,68,68,0.08)",
                border: "1px solid rgba(239,68,68,0.2)",
                borderRadius: 8,
                padding: "10px 14px",
                color: "#f87171",
                fontSize: 13,
              }}
            >
              {error}
            </div>
          )}

          {profileSuccess && (
            <div
              style={{
                background: "rgba(74,222,128,0.08)",
                border: "1px solid rgba(74,222,128,0.2)",
                borderRadius: 8,
                padding: "10px 14px",
                color: "#4ade80",
                fontSize: 13,
              }}
            >
              Profile updated successfully
            </div>
          )}

          <button
            onClick={handleSaveProfile}
            disabled={saving}
            style={{
              padding: "10px 24px",
              borderRadius: 10,
              background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
              border: "none",
              color: "#fff",
              fontSize: 14,
              fontWeight: 600,
              cursor: saving ? "not-allowed" : "pointer",
              opacity: saving ? 0.7 : 1,
              alignSelf: "flex-start",
            }}
          >
            {saving ? "Saving..." : "Save changes"}
          </button>
        </div>
      </div>

      {/* Password card */}
      <div
        style={{
          background: "#0d0d14",
          border: "1px solid #1f1f2e",
          borderRadius: 16,
          padding: 28,
        }}
      >
        <h2
          style={{
            color: "#fff",
            fontSize: 16,
            fontWeight: 700,
            margin: "0 0 20px",
          }}
        >
          Change Password
        </h2>

        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div>
            <label style={labelStyle}>New Password</label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="••••••••"
              style={inputStyle}
              onFocus={(e) => (e.target.style.borderColor = "#6366f1")}
              onBlur={(e) => (e.target.style.borderColor = "#2a2a3d")}
            />
          </div>
          <div>
            <label style={labelStyle}>Confirm New Password</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••"
              style={inputStyle}
              onFocus={(e) => (e.target.style.borderColor = "#6366f1")}
              onBlur={(e) => (e.target.style.borderColor = "#2a2a3d")}
            />
          </div>

          {passwordError && (
            <div
              style={{
                background: "rgba(239,68,68,0.08)",
                border: "1px solid rgba(239,68,68,0.2)",
                borderRadius: 8,
                padding: "10px 14px",
                color: "#f87171",
                fontSize: 13,
              }}
            >
              {passwordError}
            </div>
          )}

          {passwordSuccess && (
            <div
              style={{
                background: "rgba(74,222,128,0.08)",
                border: "1px solid rgba(74,222,128,0.2)",
                borderRadius: 8,
                padding: "10px 14px",
                color: "#4ade80",
                fontSize: 13,
              }}
            >
              Password changed successfully
            </div>
          )}

          <button
            onClick={handleChangePassword}
            disabled={changingPassword}
            style={{
              padding: "10px 24px",
              borderRadius: 10,
              background: "transparent",
              border: "1px solid #2a2a3d",
              color: "#9ca3af",
              fontSize: 14,
              fontWeight: 600,
              cursor: changingPassword ? "not-allowed" : "pointer",
              opacity: changingPassword ? 0.7 : 1,
              alignSelf: "flex-start",
              transition: "all 0.15s",
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLButtonElement).style.borderColor =
                "#6366f1";
              (e.currentTarget as HTMLButtonElement).style.color = "#fff";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLButtonElement).style.borderColor =
                "#2a2a3d";
              (e.currentTarget as HTMLButtonElement).style.color = "#9ca3af";
            }}
          >
            {changingPassword ? "Updating..." : "Update password"}
          </button>
        </div>
      </div>
    </div>
  );
}
