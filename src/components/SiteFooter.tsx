import Link from "next/link";

export default function SiteFooter() {
  return (
    <footer className="site-foot">
      <div className="wrap">
        <span>© 2026 Checkmate. Not affiliated with Turnitin.</span>
        <nav className="foot-links" aria-label="Legal">
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
        </nav>
      </div>
    </footer>
  );
}
