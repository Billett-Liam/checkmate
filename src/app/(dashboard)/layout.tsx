import SiteFooter from "@/components/SiteFooter";
import AppBar from "@/components/layout/Sidebar";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="app">
      <a className="skip" href="#main">Skip to content</a>
      <AppBar />
      <main className="app-main" id="main">{children}</main>
      <SiteFooter />
    </div>
  );
}
