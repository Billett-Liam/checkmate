import Link from "next/link";
import Brand from "@/components/Brand";
import SiteFooter from "@/components/SiteFooter";

export default function LegalLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header className="site-head">
        <div className="wrap">
          <Brand />
          <div className="head-end"><Link className="sign-in" href="/dashboard">Your documents</Link></div>
        </div>
      </header>
      <main className="wrap" id="main"><article className="legal">{children}</article></main>
      <SiteFooter />
    </>
  );
}
