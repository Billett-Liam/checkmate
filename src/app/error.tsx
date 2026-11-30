"use client";

export default function ErrorPage() {
  return (
    <main className="auth">
      <div className="auth-page">
        <h1>Something went wrong</h1>
        <p>This page couldn&apos;t be shown. Reload it to try again.</p>
        <p className="auth-foot">
          <button className="btn btn-primary" onClick={() => window.location.reload()}>
            Reload page
          </button>
        </p>
      </div>
    </main>
  );
}
