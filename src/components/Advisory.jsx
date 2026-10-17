import { useState } from "react";
import { audiences, faqs, phases, reasons } from "../data";

export default function Advisory() {
  const [open, setOpen] = useState(0);

  return (
    <section id="advisory">
      <div className="mint advisory-hero">
        <div className="wrap">
          <div className="hero-grid tight">
            <h2>RWA advisory for businesses building the future of finance</h2>
            <div>
              <p style={{ paddingBottom: 20 }}>We support organizations exploring the opportunities and challenges of real-world asset tokenization.</p>
              <div className="btn-row">
                <a className="btn dark" href="/launch">
                  Book a consultation <span>→</span>
                </a>
                <a className="btn dark" href="/launch">
                  Submit your project <span>→</span>
                </a>
              </div>
            </div>
          </div>
          <div className="audience-grid">
            {audiences.map((item) => (
              <article key={item.title}>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </article>
            ))}
          </div>
        </div>
      </div>

      <div className="mint process">
        <div className="wrap">
          <div className="section-intro ink">
            <p className="eyebrow dark">Advisory process</p>
            <h2>From initial assessment to implementation</h2>
          </div>
          <div className="rows">
            {phases.map((phase) => (
              <article key={phase.n}>
                <span>{phase.n}</span>
                <h3>{phase.title}</h3>
                <p>{phase.body}</p>
              </article>
            ))}
          </div>

          <article className="case">
            <div>
              <p className="kicker">Illustrative scenario</p>
              <h3>Turning financial opportunities into structured digital assets</h3>
            </div>
            <div>
              <p>
                Explore how a large-scale financial asset portfolio could be assessed, structured, and
                prepared for digital representation through a disciplined RWA framework. This is an
                illustrative scenario. It is not a completed client engagement, and no portfolio value
                is published until it is verified.
              </p>
            </div>
          </article>

          <div className="section-intro ink">
            <p className="eyebrow dark">Approach</p>
            <h2>Why build with us?</h2>
          </div>
          <div className="reason-grid">
            {reasons.map((reason) => (
              <article key={reason.title}>
                <h3>{reason.title}</h3>
                <p>{reason.body}</p>
              </article>
            ))}
          </div>
        </div>
      </div>

      <div className="mint faq">
        <div className="wrap">
          <div className="hero-grid tight">
            <h2>Frequently asked questions</h2>
            <p>Every project is different. Tell us about your asset and the team will come back with a clear view of what is possible.</p>
          </div>
          <div className="faq-list">
            {faqs.map((item, index) => {
              const isOpen = open === index;
              return (
                <article key={item.q}>
                  <button type="button" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? -1 : index)}>
                    <span>{item.q}</span>
                    <i>{isOpen ? "–" : "+"}</i>
                  </button>
                  {isOpen && <p>{item.a}</p>}
                </article>
              );
            })}
          </div>

          <div className="cta-band">
            <div>
              <h2>Bring your assets on-chain</h2>
              <p>
                Tell us about your asset, company, project, or capital raise. The consultancy team
                will review readiness and identify the path toward tokenization.
              </p>
            </div>
            <div className="btn-row">
              <a className="btn dark" href="/launch">
                Submit your project for review <span>→</span>
              </a>
              <a className="btn dark" href="/launch">
                Book a discovery call
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
