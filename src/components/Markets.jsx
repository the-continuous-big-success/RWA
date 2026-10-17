import { news, selectSteps } from "../data";

export default function Markets() {
  return (
    <section className="markets" id="markets">
      <div className="select">
        <div className="wrap select-head">
          <div>
            <p className="eyebrow light">Evaluation</p>
            <h2>Quality comes before tokenization</h2>
          </div>
          <p>
            Not every asset is suitable for tokenization. Eligibility, documentation, financial
            characteristics, and operational risks are reviewed before an asset progresses. Acceptance
            statistics are published only when they are measured.
          </p>
        </div>
        <div className="select-row wrap">
          {selectSteps.map((step) => (
            <article key={step.n}>
              <span>{step.n}</span>
              <h3>{step.title}</h3>
              <p>{step.body}</p>
            </article>
          ))}
        </div>
      </div>

      <div className="wrap news">
        <div className="section-intro">
          <p className="eyebrow">Insights</p>
          <h2>Industry insights and news</h2>
          <p>Follow developments in real-world asset tokenization, blockchain infrastructure, digital finance, and AI-powered financial technology. Publication logos appear only after confirmed coverage.</p>
        </div>
        <div className="news-list">
          {news.map((item) => (
            <article key={item.title}>
              <div>
                <p className="kicker">{item.tag}</p>
                <h3>{item.title}</h3>
              </div>
              <p>{item.body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
