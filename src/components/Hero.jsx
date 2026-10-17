import { pillars, steps } from "../data";

export default function Hero() {
  return (
    <section className="hero" id="platform">
      <div className="wrap">
        <p className="eyebrow">AI-powered RWA finance</p>
        <div className="hero-grid">
          <h1>Powering the next generation of digital finance</h1>
          <p className="lede">
            Connecting financial institutions, technology providers, asset originators, and blockchain
            ecosystems to build a more accessible and transparent financial infrastructure.
          </p>
        </div>
        <h2 className="section-title">From real-world assets to digital finance</h2>

        <div className="steps">
          {steps.map((step) => (
            <article key={step.n} className="step">
              <div className="meter" aria-hidden="true">
                <span style={{ width: step.width }} />
              </div>
              <p className="kicker">{step.n}</p>
              <h2>{step.title}</h2>
              <p>{step.body}</p>
            </article>
          ))}
        </div>

        <h2 className="section-title">Three core pillars</h2>
        <div className="pillars">
          {pillars.map((pillar) => (
            <article key={pillar.title}>
              <h2>{pillar.title}</h2>
              <p>{pillar.body}</p>
            </article>
          ))}
        </div>

        <a className="btn" href="#products">
          See how the platform works <span>→</span>
        </a>
      </div>
    </section>
  );
}
