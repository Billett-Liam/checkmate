import type { Metadata } from "next";
import Link from "next/link";
import { Fact, LegalHead } from "@/components/Legal";
import { LEGAL_COMPLETE } from "@/lib/legal";
import { PLANS } from "@/lib/plans";

export const metadata: Metadata = {
  title: "Terms",
  description: "The agreement between you and Checkmate: plans, payment, cancelling and fair use.",
  robots: { index: LEGAL_COMPLETE },
};

const price = (id: string) => PLANS.find((p) => p.id === id)?.price;

export default function TermsPage() {
  return (
    <>
      <LegalHead title="Terms" />
      <p>
        These terms are an agreement between you and <Fact k="operator" /> (&ldquo;we&rdquo;), who run Checkmate. Contact: <Fact k="email" />, or <Fact k="address" />. You can print or save this page.
      </p>

      <h2>What Checkmate does</h2>
      <p>You upload a PDF. Claude, an AI model made by Anthropic, estimates how much of it reads as AI-written and which passages may come from other sources.</p>
      <ul>
        <li><strong>Results are estimates and can be wrong.</strong> Human writing can be flagged, and AI writing can be missed.</li>
        <li>Checkmate is independent. It isn&apos;t connected to, or endorsed by, Turnitin, and it can&apos;t tell you what Turnitin or your university will decide.</li>
        <li>The similarity report doesn&apos;t search a database of sources. A suggested source may not exist.</li>
        <li>Only about the first 6,000 words are analysed. PDFs must be under 10MB with selectable text.</li>
      </ul>

      <h2>Your work and your responsibility</h2>
      <p>You keep all rights in your documents. You let us store and process them only to run the service for you. Please upload only work you&apos;re allowed to share.</p>
      <p>You are responsible for following your university&apos;s rules, including its rules on AI and on uploading work to other services. A low score doesn&apos;t show that work meets those rules.</p>

      <h2>Your account</h2>
      <p>You must be aged <Fact k="minimumAge" /> or over. Give accurate details, keep your password private, and tell us if you think someone else has used your account.</p>

      <h2>Plans and prices</h2>
      <ul>
        <li><strong>Free:</strong> 1 scan a day. The day resets at midnight UTC.</li>
        <li><strong>Pro:</strong> {price("pro")} a month, renewing every month until you cancel. Unlimited scans, with no minimum term beyond the month you&apos;ve paid for.</li>
        <li><strong>Credits:</strong> {price("credits")} each, for one scan. They don&apos;t expire, and are used before your free daily scan. Pro scans don&apos;t use them.</li>
      </ul>
      <p>Stripe takes payment and shows the total before you pay. A discount code applies only as Stripe shows at checkout. If a scan fails, it isn&apos;t charged. A scan that stops without finishing is returned when you next open your dashboard, at least 10 minutes after it started. A free daily scan is returned only for the day it was used.</p>
      <p>We&apos;ll give you at least 30 days&apos; notice by email before a Pro price rise, so you can cancel first.</p>

      <h2 id="cancel">Cancelling and refunds</h2>
      <p><strong>Stopping Pro:</strong> cancel from your <Link className="link" href="/dashboard/account">account page</Link> at any time. You keep Pro until the end of the month you&apos;ve paid for, and won&apos;t be charged again. If that doesn&apos;t work, email us.</p>
      <p><strong>Your 14-day right to cancel:</strong> if you&apos;re a consumer, you can cancel a purchase within 14 days of buying it, without giving a reason. Tell us by email or post, and you can use the form below. We&apos;ll refund you within 14 days of hearing from you, to the way you paid. Cancelling Pro on the account page stops renewal. To ask for a refund as well, email us.</p>
      <p><strong>If something is wrong:</strong> the service must match its description and be provided with reasonable care and skill. If it isn&apos;t, you may be entitled to a repeat scan or a refund.</p>
      <div className="notice">
        <h3>Cancellation form</h3>
        <p>To <Fact k="operator" />, <Fact k="email" />, <Fact k="address" />:</p>
        <p>I give notice that I cancel my contract for: [Pro / credits]. Ordered on: [date]. Name: [name]. Account email: [email]. Address: [address]. Date: [date]. Signature (only if on paper).</p>
      </div>

      <h2>Fair use</h2>
      <p>Don&apos;t break the law, upload harmful files, try to reach other people&apos;s data, get around scan limits, resell the service, or overload it. We may limit or suspend an account that does this. We&apos;ll tell you why and give you a chance to respond unless that would cause harm or be unlawful.</p>

      <h2>Changes, interruptions and closing</h2>
      <p>The service may sometimes be unavailable. We may change it or these terms for good reason. If a change is significant, we&apos;ll give you at least 30 days&apos; notice where we can, and you can cancel. If we close Checkmate, we&apos;ll refund unused credits and the unused part of any Pro month.</p>

      <h2>Our liability</h2>
      <p>Nothing in these terms limits liability that can&apos;t legally be limited, including for death or personal injury caused by negligence, for fraud, or your rights as a consumer.</p>
      <p>We&apos;re responsible for loss that is a foreseeable result of us breaking this agreement or not using reasonable care and skill. We aren&apos;t responsible for loss that wasn&apos;t foreseeable, or for decisions your university makes about your work, unless our breach caused that loss and it was foreseeable.</p>

      <h2>Law and disputes</h2>
      <p>The law of <Fact k="law" /> applies. You keep any consumer protections of the part of the UK where you live, and can bring a claim in its courts. Please contact us first, so we can try to resolve it.</p>
      <p>Our <Link className="link" href="/privacy">privacy page</Link> explains how we use your data.</p>
    </>
  );
}
