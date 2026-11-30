interface Props {
  totalUsers: number;
  totalSubmissions: number;
  completedSubmissions: number;
  avgAiScore: number | null;
}

export default function Stats({ totalUsers, totalSubmissions, completedSubmissions, avgAiScore }: Props) {
  const rows = [
    ["Users", totalUsers],
    ["Documents", totalSubmissions],
    ["Completed scans", completedSubmissions],
    ["Average AI score", avgAiScore === null ? "–" : `${avgAiScore}%`],
  ];
  return (
    <dl className="summary-line" style={{ marginBottom: 40 }}>
      {rows.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
    </dl>
  );
}
