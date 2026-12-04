import Link from "next/link";
import Brand from "@/components/Brand";
import SiteFooter from "@/components/SiteFooter";
import Tick from "@/components/Tick";
import { PLANS } from "@/lib/plans";

// Invented text, labelled as a sample wherever it appears.
const SAMPLE = [
  { p: 91, type: "ai", text: "Furthermore, it is important to note that social media has fundamentally transformed the way in which individuals communicate." },
  { p: 56, type: "possible_ai", text: "These platforms offer both significant opportunities and considerable challenges for modern society." },
  { p: 12, type: "human", text: "My gran still rings the landline, and half the families I interviewed in Hull did the same." },
  { p: 8, type: "human", text: "Two of them kept the number only because it was on a shop sign." },
  { p: 84, type: "ai", text: "Overall, it is clear that digital communication plays a crucial role in shaping contemporary relationships." },
  { p: 15, type: "human", text: "What surprised me was how many people apologised for calling at all." },
  { p: 47, type: "possible_ai", text: "This highlights the importance of considering both perspectives when evaluating the evidence." },
];

const FAQS = [
  {
    question: "How close is the score to Turnitin's?",
    answer:
      "In our private side-by-side tests, Checkmate's AI score was typically within 5% of Turnitin's. Your result may differ: Checkmate is independent, isn't affiliated with Turnitin, and no AI detector is always right. Treat the score as a guide.",
  },
  {
    question: "What happens to my document?",
    answer:
      "Your PDF is stored by Checkmate and its text is sent to Claude, made by Anthropic, for analysis. Your report, including most of your document's sentences, is saved to your account until you delete it. Checkmate doesn't submit your document to Turnitin.",
  },
  {
    question: "Which files can I upload?",
    answer:
      "PDFs with selectable text. Scanned pages can't be read yet. Word (.docx) support is coming soon.",
  },
  {
    question: "How long does a scan take?",
    answer:
      "Usually 30–60 seconds, depending on length. Long documents can take up to 2 minutes. Each scan analyses up to the first 6,000 words.",
  },
  {
    question: "What is a false positive?",
    answer:
      "A sentence flagged as AI-written that a person actually wrote. Formal academic writing can trigger one. Every report includes a false positive risk rating to help you interpret the score.",
  },
  {
    question: "Can I use it for any subject?",
    answer:
      "Yes, you can upload work from any subject. The AI check looks at writing patterns. Formulaic or technical writing may be harder to judge, so check the confidence level in your report.",
  },
];

const CTA: Record<string, string> = {
  free: "Start free",
  pro: "Sign up for Pro",
  credits: "Sign up to buy a credit",
};

export default function HomePage() {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header className="site-head">
        <div className="wrap">
          <Brand />
          <nav className="site-links" aria-label="Page sections">
            <a href="#report">The report</a>
            <a href="#how-it-works">How it works</a>
            <a href="#pricing">Pricing</a>
            <a href="#faq">FAQ</a>
          </nav>
          <div className="head-end">
            <Link className="sign-in" href="/login">Sign in</Link>
            <Link className="btn btn-primary" href="/signup">Start free</Link>
          </div>
        </div>
      </header>

      <main id="main">
        <section className="hero">
          <div className="wrap">
            <h1>Check your work before your professor does</h1>
            <div className="hero-copy">
              <p>
                See which sentences may be flagged as AI-written, with an
                independent estimate of your Turnitin AI score.
              </p>
              <Link className="btn btn-primary" href="/signup">Check a document free</Link>
              <p className="hint">Your first scan is free. No credit card required.</p>
            </div>
            <figure className="draft">
              <figcaption className="draft-head">
                <strong>Sample report (invented essay)</strong>
                <span>Percentages are AI probability per sentence</span>
              </figcaption>
              <div className="key">
                <span><span className="mark mark-ai">Pink</span> likely to be flagged</span>
                <span><span className="mark mark-possible_ai">Yellow</span> possible</span>
                <span>Unmarked: reads as human</span>
              </div>
              <ol>
                {SAMPLE.map((s, i) => (
                  <li key={s.p}>
                    <span className="pct">{s.p}%</span>
                    <span>
                      <span className={s.type === "human" ? undefined : `mark mark-${s.type}`} style={{ "--i": i } as React.CSSProperties}>{s.text}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </figure>
          </div>
        </section>

        <section className="section" id="report">
          <div className="wrap">
            <h2>See which sentences may be flagged</h2>
            <p className="lede">Every scan includes an AI report and a similarity report.</p>
            <figure className="revise">
              <figcaption>Sample report summary (invented essay)</figcaption>
              <div className="revise-row">
                <p className="note"><strong>AI score.</strong> How much of the document reads as AI-written. In our private tests, scores were typically within 5% of Turnitin&apos;s AI score.</p>
                <p className="score">38%</p>
              </div>
              <div className="revise-row">
                <p className="note"><strong>Sentence highlights.</strong> Each marked sentence has its own AI probability.</p>
                <blockquote><span className="mark mark-possible_ai">These platforms offer both significant opportunities and considerable challenges for modern society.</span></blockquote>
              </div>
              <div className="revise-row">
                <p className="note"><strong>Confidence and risk.</strong> How much weight to give the score.</p>
                <blockquote>Medium confidence, medium false positive risk</blockquote>
              </div>
            </figure>
            <dl className="facts">
              <div><dt>Similarity estimate</dt><dd>Claude highlights passages that may come from other sources and suggests likely origins. It doesn&apos;t search a source database.</dd></div>
              <div><dt>How your files are handled</dt><dd>Your text is sent to Claude, made by Anthropic, for analysis. Your PDF and report are kept in Checkmate&apos;s storage until you delete them.</dd></div>
            </dl>
          </div>
        </section>

        <section className="section" id="how-it-works">
          <div className="wrap">
            <h2>Check a draft while there&apos;s still time to revise it</h2>
            <p className="lede">Upload a PDF from your dashboard. Most documents take 30–60 seconds, and long ones up to 2 minutes.</p>
            <figure className="revise">
              <figcaption>Sample revision (invented essay)</figcaption>
              <div className="revise-row">
                <p className="note"><strong>91% AI probability.</strong> A general statement with no source or example from the essay.</p>
                <blockquote><span className="mark mark-ai">Furthermore, it is important to note that social media has fundamentally transformed the way in which individuals communicate.</span></blockquote>
              </div>
              <div className="revise-row">
                <p className="note"><strong>The student&apos;s revision.</strong> Replaced with what their own interviews found.</p>
                <blockquote>Of the fourteen families I interviewed in Hull, nine now arrange visits in a group chat, and three told me they no longer know each other&apos;s numbers.</blockquote>
              </div>
            </figure>
            <p className="lede">The report marks the sentences. What to change, and how, stays your decision. The margin notes here are ours: reports give a probability for each sentence, not a reason.</p>
          </div>
        </section>

        <section className="section on-yellow" id="pricing">
          <div className="wrap">
            <h2>Choose your plan</h2>
            <p className="lede">Every plan includes both reports. Choose how often you need to check.</p>
            <div className="plans">
              <div className="plans-grid">
                {PLANS.map((p) => (
                  <div className="plan-card" key={p.id}>
                    <div>
                      <h3>{p.name}</h3>
                      <p className="plan-desc">{p.description}</p>
                      <p className="plan-price">{p.price}<small> {p.period}</small></p>
                    </div>
                    <ul className="plan-features">
                      {p.features.map((f) => <li key={f.text} className={f.included ? undefined : "off"}><Tick on={f.included} />{f.text}</li>)}
                    </ul>
                    <div className="plan-action">
                      <Link className={`btn ${p.id === "pro" ? "btn-primary" : "btn-secondary"}`} href={p.id === "free" ? "/signup" : `/signup?plan=${p.id}`}>{CTA[p.id]}</Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="section" id="faq">
          <div className="wrap">
            <h2>Questions before you upload</h2>
            <div className="faq">
              {FAQS.map((f) => (
                <details key={f.question} id={f.question === "What happens to my document?" ? "your-files" : undefined} open={f.question === "What happens to my document?"}>
                  <summary>{f.question}<svg viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="M2 4.5l5 5 5-5" /></svg></summary>
                  <p>
                    {f.answer}
                    {f.question === "What happens to my document?" && <> <Link className="link" href="/privacy">Read the privacy page</Link>.</>}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="section close">
          <div className="wrap">
            <h2>Find the pink sentences first</h2>
            <Link className="btn btn-primary" href="/signup">Check a document free</Link>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
