import type { Metadata } from "next";
import Link from "next/link";
import { Fact, LegalHead } from "@/components/Legal";
import { LEGAL, PRIVACY_COMPLETE } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Privacy",
  description: "What Checkmate does with your account details and the documents you upload.",
  robots: { index: PRIVACY_COMPLETE },
};

export default function PrivacyPage() {
  return (
    <>
      <LegalHead title="Privacy" complete={PRIVACY_COMPLETE} />
      <p>
        Checkmate is run by <Fact k="operator" />, who decide how your personal data is used. Contact: <Fact k="email" />{LEGAL.address.trim() && <>, or write to <Fact k="address" /></>}.
      </p>

      <h2>In short</h2>
      <ul>
        <li>Your PDF is stored, and its text is sent to Anthropic, which makes Claude, to create your reports.</li>
        <li>Your report contains most of the sentences in your document, and stays until you delete it.</li>
        <li>An administrator of Checkmate is able to read reports.</li>
        <li>We don&apos;t submit your work to Turnitin or your university, sell your data or use advertising trackers.</li>
      </ul>

      <h2>What we collect, why, and our legal basis</h2>
      <h3>Your account</h3>
      <p>Your name, email address and the date you joined. Your password is handled by Supabase, and we can&apos;t see it. We need your email and password to give you an account. Basis: our contract with you.</p>
      <h3>Your documents and reports</h3>
      <p>The PDF and its file name, when you uploaded it, the scan&apos;s status and cost, your scores, and the report. Basis: our contract with you, because we can&apos;t check a document without it.</p>
      <p>Essays can contain sensitive details, or details about other people. Please remove anything the check doesn&apos;t need, such as names, student numbers, health information or interview participants&apos; details, before you upload.</p>
      <h3>Payments and usage</h3>
      <p>Your plan and credits (older accounts also hold the daily scan count from before free scans changed), and the Stripe customer, subscription and checkout references linked to your account. Stripe takes your payment. We don&apos;t receive your full card number. Basis: our contract with you, and our legal duty to keep financial records.</p>
      <h3>Security and fixing faults</h3>
      <p>Error logs, which can include technical references to an account or payment, and the connection records our providers keep, such as IP addresses. Our code doesn&apos;t write your document&apos;s text to our logs. Administrator access is used to run the service and deal with problems. Basis: our legitimate interest in keeping Checkmate secure and working.</p>

      <h2 id="object">Your right to object</h2>
      <p className="notice"><strong>You can object at any time</strong> to anything we do on the basis of our legitimate interests. Email <Fact k="email" /> and say what you object to.</p>

      <h2>Who receives your data</h2>
      <dl className="facts">
        <div><dt>Anthropic</dt><dd>Receives the text of your document, up to about the first 6,000 words, twice: once for each report. We don&apos;t add your name or email, but they are included if they appear in that text. Anthropic says it deletes API inputs and outputs within 30 days by default and doesn&apos;t use them to train its models by default. It lists exceptions, including keeping content flagged for breaking its usage policy for up to 2 years. See <a className="link" href="https://privacy.claude.com/en/articles/7996866-how-long-do-you-store-my-organization-s-data">Anthropic&apos;s retention page</a> and <a className="link" href="https://privacy.claude.com/en/articles/7996868-is-my-data-used-for-model-training">training page</a>.</dd></div>
        <div><dt>Supabase</dt><dd>Stores accounts, documents and reports, and handles sign-in and account emails. Region: <Fact k="databaseRegion" />.</dd></div>
        <div><dt>Stripe</dt><dd>Handles payments. We send your email address and account reference. See <a className="link" href="https://stripe.com/gb/privacy">Stripe&apos;s privacy policy</a>.</dd></div>
        <div><dt>Website hosting</dt><dd><Fact k="hosting" />.</dd></div>
        <div><dt>Email</dt><dd>Emails you send to <Fact k="email" /> are forwarded by ImprovMX to an inbox run by Google.</dd></div>
      </dl>
      <p>We may also share data where the law requires it.</p>

      <h2>Data outside the UK</h2>
      <p>Some of these providers may handle your data outside the UK, including in the United States. Protection used: <Fact k="transferSafeguard" />. Email us if you&apos;d like more detail or a copy.</p>

      <h2>How long we keep it</h2>
      <ul>
        <li><strong>Documents and reports:</strong> until you delete them. Deleting a document removes its PDF and report from our live systems. Copies in our providers&apos; backups and logs can last longer.</li>
        <li><strong>Your account:</strong> until you ask us to delete it. Unused accounts: <Fact k="inactiveRetention" />.</li>
        <li><strong>Payment records:</strong> <Fact k="paymentRetention" />. These can outlast your account.</li>
        <li><strong>Anthropic&apos;s copy:</strong> as described above. Deleting a document here doesn&apos;t delete it early.</li>
      </ul>
      <p>You can delete documents from your dashboard. To delete your account, email us.</p>

      <h2>Cookies</h2>
      <p>We use only the cookies needed to keep you signed in and secure. Stripe sets its own cookies on its checkout page. We don&apos;t use analytics or advertising cookies.</p>

      <h2>Automated estimates</h2>
      <p>Scores are automated estimates about a document. We don&apos;t use them to make decisions about you, and we don&apos;t send them to your university.</p>

      <h2>Your rights</h2>
      <p>You can ask us for a copy of your data, to correct or delete it, to limit how it&apos;s used, or to give it to you in a form you can reuse. Some rights have limits. Email <Fact k="email" />. We normally have one month to reply.</p>

      <h2>Complaints</h2>
      <p>Please tell us first, so we can try to put it right: <Fact k="email" />. You can also complain to the Information Commissioner&apos;s Office at <a className="link" href="https://ico.org.uk/make-a-complaint/">ico.org.uk/make-a-complaint</a>, on 0303 123 1113, or by post to Wycliffe House, Water Lane, Wilmslow, Cheshire SK9 5AF.</p>

      <h2>Age</h2>
      <p>Checkmate is for people aged <Fact k="minimumAge" /> or over.</p>

      <h2>Changes</h2>
      <p>If we change this page in a way that matters, we&apos;ll tell you by email or in your account before it applies. See also our <Link className="link" href="/terms">terms</Link>.</p>
    </>
  );
}
