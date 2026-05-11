import Sidebar from "@/components/layout/Sidebar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#0a0a0f" }}>
      <Sidebar />
      <main
        className="dashboard-main"
        style={{ flex: 1, marginLeft: 240, padding: "32px 40px" }}
      >
        {children}
      </main>
    </div>
  );
}
