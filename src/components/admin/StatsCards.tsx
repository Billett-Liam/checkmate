interface Props {
  totalUsers: number;
  totalSubmissions: number;
  completedSubmissions: number;
  avgAiScore: number | null;
}

export default function StatsCards({
  totalUsers,
  totalSubmissions,
  completedSubmissions,
  avgAiScore,
}: Props) {
  const stats = [
    { label: "Total Users", value: totalUsers, color: "#818cf8" },
    { label: "Total Submissions", value: totalSubmissions, color: "#4ade80" },
    { label: "Completed", value: completedSubmissions, color: "#4ade80" },
    {
      label: "Avg AI Score",
      value: avgAiScore !== null ? `${avgAiScore}%` : "—",
      color: avgAiScore && avgAiScore > 50 ? "#f87171" : "#fbbf24",
    },
  ];

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(4, 1fr)",
        gap: 16,
        marginBottom: 32,
      }}
    >
      {stats.map(({ label, value, color }) => (
        <div
          key={label}
          style={{
            background: "#0d0d14",
            border: "1px solid #1f1f2e",
            borderRadius: 12,
            padding: "16px 20px",
          }}
        >
          <p
            style={{
              color: "#6b7280",
              fontSize: 12,
              fontWeight: 500,
              margin: "0 0 6px",
              letterSpacing: "0.05em",
            }}
          >
            {label.toUpperCase()}
          </p>
          <p style={{ color, fontSize: 28, fontWeight: 700, margin: 0 }}>
            {value}
          </p>
        </div>
      ))}
    </div>
  );
}
