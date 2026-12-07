import { LEGAL, LEGAL_COMPLETE, type LegalKey } from "@/lib/legal";

const GAP: Record<LegalKey, string> = {
  operator: "operator's legal name",
  address: "postal address",
  email: "contact email",
  minimumAge: "minimum age",
  inactiveRetention: "how long unused accounts are kept",
  paymentRetention: "how long payment records are kept",
  hosting: "hosting provider and location",
  databaseRegion: "database region",
  transferSafeguard: "transfer safeguard",
  law: "governing law",
  updated: "date approved",
};

export function Fact({ k }: { k: LegalKey }) {
  const value = LEGAL[k].trim();
  return value ? <>{value}</> : <strong className="gap">[{GAP[k]} to be added]</strong>;
}

export function LegalHead({ title, complete = LEGAL_COMPLETE }: { title: string; complete?: boolean }) {
  return (
    <>
      <h1>{title}</h1>
      <p className="hint">Last updated: <Fact k="updated" /></p>
      {!complete && (
        <p className="notice notice-error" role="note">
          <strong>Draft.</strong> Details marked in brackets are missing. This page isn&apos;t final and shouldn&apos;t be relied on.
        </p>
      )}
    </>
  );
}
