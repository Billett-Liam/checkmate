import Link from "next/link";
import Brand from "@/components/Brand";

export default function NotFound() {
  return (
    <main className="auth">
      <Brand />
      <div className="auth-page">
        <h1>Page not found</h1>
        <p>The link may be old or mistyped.</p>
        <p className="auth-foot">
          <Link className="btn btn-primary" href="/home">Go to the home page</Link>
        </p>
      </div>
    </main>
  );
}
