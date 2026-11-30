export interface AdminUser {
  id: string;
  email: string | null;
  full_name: string | null;
  role: string | null;
  created_at: string;
  submission_count: number;
}

export default function UsersTable({ users }: { users: AdminUser[] }) {
  if (users.length === 0) return <p>No users yet.</p>;
  return (
    <table className="table">
      <thead>
        <tr><th scope="col">Name</th><th scope="col">Email</th><th scope="col">Role</th><th scope="col">Documents</th><th scope="col">Joined</th></tr>
      </thead>
      <tbody>
        {users.map((u) => (
          <tr key={u.id}>
            <td><strong>{u.full_name || "No name"}</strong></td>
            <td data-label="Email">{u.email ?? "–"}</td>
            <td data-label="Role">{u.role ?? "user"}</td>
            <td data-label="Documents" className="num">{u.submission_count}</td>
            <td data-label="Joined">{new Date(u.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
