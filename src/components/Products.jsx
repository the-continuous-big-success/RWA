import { partners } from "../data";

function Dashboard() {
  return (
    <img
      className="dashboard"
      src="/4f5e976da0c2.jpg"
      alt="Illustrative tokenized equities interface"
    />
  );
}

export default function Products() {
  return (
    <section className="products" id="products">
      <div className="wrap suite-head">
        <p className="display-label">Digital finance</p>
        <h2>Bringing traditional finance closer to blockchain</h2>
        <p>
          Financial markets are evolving beyond traditional infrastructure. We are exploring how
          blockchain technology can support the representation, management, and transfer of financial
          assets through structured digital asset frameworks. From private credit and receivables to
          other eligible instruments, the aim is to connect real-world financial value with transparent
          digital infrastructure.
        </p>
      </div>

      <div className="wrap product-row">
        <Dashboard />
        <div className="product-copy">
          <p className="eyebrow">Illustrative reference</p>
          <h2>Explore the future of tokenized equities</h2>
          <p>
            Tokenized equities can connect traditional equity exposure with blockchain-based
            infrastructure. Availability, ownership rights, and transfer conditions depend on the legal
            structure and issuing arrangements behind each product. The screen beside this text is an
            illustration, not a live market.
          </p>
          <a className="btn solid" href="#markets">
            Explore tokenized stocks <span>→</span>
          </a>
        </div>
      </div>

      <div className="wrap product-row reverse">
        <div className="product-copy">
          <p className="eyebrow">In development</p>
          <h2>Infrastructure for the real-world asset economy</h2>
          <p>
            The direction is an integrated RWA ecosystem where asset verification, tokenization,
            financial intelligence, and lifecycle management work together. No proprietary chain is
            described as operational until one has been developed and deployed. The diagram is a
            reference for that direction.
          </p>
          <a className="btn" href="#projects">
            Explore our ecosystem <span>→</span>
          </a>
        </div>
        <img
          className="graph-card"
          src="/3a79677336a2.jpg"
          alt="Illustrative diagram of an RWA infrastructure direction"
        />
      </div>

      <div className="wrap partners-block">
        <div className="section-intro">
          <p className="eyebrow">Ecosystem</p>
          <h2>An ecosystem built for real-world finance</h2>
          <p>
            Financial institutions, asset originators, blockchain infrastructure providers, technology
            partners, and professional service providers can support the RWA lifecycle. Only confirmed
            partners are named. Until then, the grid shows the roles we work with.
          </p>
        </div>
        <div className="partner-grid">
          {partners.map((partner) => (
            <article key={partner.name} className="partner">
              <strong>{partner.name}</strong>
              <p>{partner.body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
