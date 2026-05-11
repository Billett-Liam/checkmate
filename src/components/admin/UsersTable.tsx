interface User {
  id: string;
  email: string;
  full_name: string | null;
  role: string;
  created_at: string;
  submission_count: number;
}

interface Props {
  users: User[];
}

export default function UsersTable({ users }: Props) {
  if (users.length === 0) {
    return (
      <div
        style={{
          textAlign: "center",
          padding: "60px 20px",
          border: "1px dashed #1f1f2e",
          borderRadius: 16,
          color: "#4b5563",
        }}
      >
        <p style={{ margin: 0, fontSize: 14 }}>No users found</p>
      </div>
    );
  }

  return (
    <div
      style={{
        border: "1px solid #1f1f2e",
        borderRadius: 16,
        overflow: "hidden",
      }}
    >
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr style={{ borderBottom: "1px solid #1f1f2e" }}>
            {["User", "Role", "Submissions", "Joined", "Status"].map((h) => (
              <th
                key={h}
                style={{
                  padding: "12px 20px",
                  textAlign: "left",
                  color: "#6b7280",
                  fontSize: 12,
                  fontWeight: 500,
                  background: "#0d0d14",
                  letterSpacing: "0.05em",
                }}
              >
                {h.toUpperCase()}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {users.map((user, i) => (
            <tr
              key={user.id}
              style={{
                borderBottom:
                  i < users.length - 1 ? "1px solid #1a1a2e" : "none",
                background: "#0a0a0f",
                transition: "background 0.15s",
              }}
              onMouseEnter={(e) =>
                ((e.currentTarget as HTMLTableRowElement).style.background =
                  "#0d0d14")
              }
              onMouseLeave={(e) =>
                ((e.currentTarget as HTMLTableRowElement).style.background =
                  "#0a0a0f")
              }
            >
              <td style={{ padding: "14px 20px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: "50%",
                      background: "rgba(99,102,241,0.1)",
                      border: "1px solid rgba(99,102,241,0.2)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#818cf8",
                      fontSize: 13,
                      fontWeight: 600,
                      flexShrink: 0,
                    }}
                  >
                    {(user.full_name ?? user.email)[0].toUpperCase()}
                  </div>
                  <div>
                    <p
                      style={{
                        color: "#e5e7eb",
                        fontSize: 14,
                        fontWeight: 500,
                        margin: 0,
                      }}
                    >
                      {user.full_name ?? "—"}
                    </p>
                    <p style={{ color: "#6b7280", fontSize: 12, margin: 0 }}>
                      {user.email}
                    </p>
                  </div>
                </div>
              </td>
              <td style={{ padding: "14px 20px" }}>
                <span
                  style={{
                    background:
                      user.role === "admin"
                        ? "rgba(99,102,241,0.1)"
                        : "rgba(107,114,128,0.1)",
                    color: user.role === "admin" ? "#818cf8" : "#9ca3af",
                    fontSize: 12,
                    fontWeight: 600,
                    padding: "3px 10px",
                    borderRadius: 20,
                    letterSpacing: "0.05em",
                  }}
                >
                  {user.role.toUpperCase()}
                </span>
              </td>
              <td
                style={{ padding: "14px 20px", color: "#9ca3af", fontSize: 14 }}
              >
                {user.submission_count}
              </td>
              <td
                style={{ padding: "14px 20px", color: "#6b7280", fontSize: 13 }}
              >
                {new Date(user.created_at).toLocaleDateString("en-GB", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </td>
              <td style={{ padding: "14px 20px" }}>
                <span
                  style={{
                    background: "rgba(74,222,128,0.1)",
                    color: "#4ade80",
                    fontSize: 12,
                    padding: "3px 10px",
                    borderRadius: 20,
                  }}
                >
                  Active
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
