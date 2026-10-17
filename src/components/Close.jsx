import { roadmap, stats } from "../data";

export default function Close() {
  return (
    <>
      <section className="stats-band">
        <div className="wrap">
          <p className="eyebrow">Operating picture</p>
          <h2>The numbers behind the ecosystem</h2>
          <p>Measured operating figures will replace these statements once they are documented.</p>
          <div className="stat-row">
            {stats.map((item) => (
              <p key={item.label}>
                <strong>{item.value}</strong>
                <span>{item.label}</span>
              </p>
            ))}
          </div>
        </div>
      </section>

      <section className="roadmap" id="roadmap">
        <div className="wrap">
          <div className="hero-grid tight">
            <div>
              <p className="eyebrow dark">2026</p>
              <h2>Building toward the future of RWA finance</h2>
            </div>
            <p>The year is sequenced from product foundation through MVP, architecture, and the next expansion phase.</p>
          </div>
          <div className="road-grid">
            {roadmap.map((item) => (
              <article key={item.q}>
                <span>{item.q}</span>
                <h3>{item.title}</h3>
                <ul>
                  {item.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="statement">
        <div className="wrap">
          <p className="wordmark">
            RWA<i />
          </p>
          <h2>The future of finance is connected to the real world.</h2>
          <p>
            Real-world assets represent a significant opportunity to connect traditional financial value
            with emerging digital infrastructure. We are working toward a more intelligent, transparent,
            and accessible approach to RWA finance.
          </p>
        </div>
      </section>

      <footer className="footer">
        <div className="wrap">
          <div className="ready">
            <div>
              <h2>AI-powered RWA finance.</h2>
              <p>Connecting real-world financial assets with blockchain infrastructure and AI-powered financial intelligence.</p>
            </div>
            <div className="btn-row">
              <a className="btn solid" href="#platform">Explore the platform</a>
              <a className="btn" href="#intake">Submit an asset</a>
              <a className="btn" href="/liquidity">Become a partner</a>
              <a className="btn" href="#intake">Contact our team</a>
            </div>
          </div>
          <p className="fine">
            Digital assets, tokenization, lending, and other financial activities involve legal,
            operational, market, and counterparty risks. Information on this website is for general
            informational purposes and does not constitute investment, legal, tax, or financial advice.
            Product availability and eligibility are subject to applicable laws, regulatory requirements,
            and product-specific terms.
          </p>
        </div>
      </footer>
    </>
  );
}
