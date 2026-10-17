import { useMemo, useState } from "react";
import ProductFrame from "./ProductFrame";
import { PageTitle } from "./ProductNav";
import TierBoard from "./TierBoard";

const UNIVERSE = [
  ["Loans", "evaluation", "Financial assets under review for structured digital representation.", "Under evaluation"],
  ["Invoices", "evaluation", "Short-dated receivables, reviewed with the originator’s documentation.", "Under evaluation"],
  ["Receivables", "evaluation", "Eligible receivables with visible cash flows.", "Under evaluation"],
  ["Private credit", "development", "Private credit structures being designed into the workflow.", "In development"],
  ["Structured debt", "planned", "Longer-term product scope.", "Planned"],
  ["Real estate", "planned", "Traditional category on the longer-term roadmap. Not live.", "Planned"],
  ["Commodities", "planned", "Traditional category on the longer-term roadmap. Not live.", "Planned"],
  ["Infrastructure", "planned", "Traditional category on the longer-term roadmap. Not live.", "Planned"],
  ["Private equity", "planned", "Traditional category on the longer-term roadmap. Not live.", "Planned"],
];

const POOLS = [
  ["Private credit pool", "Private credit", "upcoming"],
  ["Receivables pool", "Loans and invoices", "upcoming"],
  ["Real estate pool", "Real estate", "upcoming"],
];

const NEWS = [
  ["Platform updates", "The web platform continues around financial asset onboarding, tokenization workflows, and AI-assisted intelligence."],
  ["RWA research", "Research covers real-world asset tokenization, blockchain infrastructure, and digital finance."],
  ["Ecosystem partnerships", "Partnerships are announced after they are confirmed."],
  ["Asset onboarding", "Onboarding processes are being validated with originators."],
  ["Product development", "The current phase is the web MVP."],
  ["Technology and infrastructure", "Backend architecture and blockchain integration options are under review."],
];

function IssuerForm() {
  const [sent, setSent] = useState(false);
  const [record, setRecord] = useState(null);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    company: "",
    registration: "",
    contact: "",
    email: "",
    website: "",
    country: "",
    category: "",
    portfolio: "",
    objectives: "",
    documents: "",
  });
  const set = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    const message = [
      `Registration number: ${form.registration || "—"}`,
      `Website: ${form.website || "—"}`,
      `Country / jurisdiction: ${form.country || "—"}`,
      `Asset category: ${form.category || "—"}`,
      `Estimated asset portfolio: ${form.portfolio || "—"}`,
      "",
      form.objectives,
      "",
      form.documents
        ? `Supporting documentation links: ${form.documents}`
        : "Supporting documentation: to be sent by reply. This form does not store files.",
    ].join("\n");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.contact,
          email: form.email,
          company: form.company,
          topic: "Issuer application",
          message,
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "Could not send the application.");
      const assetResponse = await fetch("/api/assets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.contact,
          email: form.email,
          company: form.company,
          website: form.website,
          country: form.country,
          registration: form.registration,
          category: form.category,
          value: form.portfolio,
          description: form.objectives,
          documents: form.documents,
        }),
      });
      const asset = await assetResponse.json().catch(() => ({}));
      if (!assetResponse.ok) throw new Error(asset.error || "The asset record could not be created.");
      setRecord(asset);
      setSent(true);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <form id="apply" className="card form-grid section-gap" onSubmit={submit}>
      <h2>Bring your assets to the digital finance ecosystem</h2>
      <p className="muted">
        Asset originators, financial institutions, lenders, and enterprises can discuss digital asset
        structures for eligible instruments, including loans and invoices. The review covers eligibility,
        ownership, financial and risk characteristics, tokenization architecture, monitoring, and possible integrations.
      </p>
      {sent ? (
        <p className="ok">
          Application received{record ? ` as ${record.id}, status ${record.status}, score ${record.assessment?.creditScore}.` : "."} Documents can be sent in the reply.
        </p>
      ) : (
        <>
          {[
            ["company", "Company name", true],
            ["registration", "Company registration number", false],
            ["contact", "Contact person", true],
            ["website", "Website", false],
            ["country", "Country / jurisdiction", false],
            ["category", "Asset category", false],
            ["portfolio", "Estimated asset portfolio", false],
          ].map(([key, label, required]) => (
            <label key={key} className="field">
              <span>{label}</span>
              <input required={required} type={key === "email" ? "email" : "text"} value={form[key]} onChange={set(key)} />
            </label>
          ))}
          <label className="field">
            <span>Business email</span>
            <input required type="email" value={form.email} onChange={set("email")} />
          </label>
          <label className="field">
            <span>Tokenization objectives</span>
            <textarea required rows={4} value={form.objectives} onChange={set("objectives")} />
          </label>
          <label className="field">
            <span>Supporting documentation</span>
            <textarea rows={3} value={form.documents} onChange={set("documents")} placeholder="Paste links. Files are not uploaded here." />
          </label>
          {error && <p className="form-error">{error}</p>}
          <button className="btn solid" type="submit">Submit an issuer application</button>
        </>
      )}
    </form>
  );
}

export default function LaunchPage() {
  const [filter, setFilter] = useState("all");
  const items = useMemo(
    () => UNIVERSE.filter((item) => filter === "all" || item[1] === filter),
    [filter]
  );

  return (
    <ProductFrame>
      <PageTitle title="Launch — RWA Inc" />
      <section className="launch-hero">
        <div className="p-wrap">
          <h1>Discover emerging real-world asset opportunities</h1>
          <p className="muted" style={{ maxWidth: 640, margin: "0 auto" }}>
            Explore upcoming digital asset offerings, review asset information, and follow the development
            of new tokenization opportunities. Counts of projects are kept separate from assets that have
            actually been tokenized or funded. No verified counts are published yet.
          </p>
          <div className="center-actions">
            <a className="btn solid" href="#pools">View project details</a>
            <a className="btn" href="#apply">Submit an issuer application</a>
          </div>
        </div>
      </section>

      <section className="page">
        <div className="p-wrap">
          <div className="section-gap">
            <h2>Working with the RWA ecosystem</h2>
            <p className="muted">Confirmed asset originator · technology partner · financial partner · legal partner. Names are added after the relationship is confirmed. Until then, the work is evaluation, technology integration, and structured digital asset design.</p>
          </div>
        </div>
        <div className="marquee" aria-hidden="true"><p>REAL WORLD ASSETS <em>ON-CHAIN</em> · REAL WORLD ASSETS <em>ON-CHAIN</em> · </p></div>

        <div className="p-wrap">
          <h2>Upcoming asset opportunities</h2>
          <p className="muted">Project cards use this template: name, asset category, offering status, expected opening, offering period, network, and documentation. Nothing is listed as open until those fields are confirmed.</p>

          <h2 style={{ marginTop: 28 }}>Explore real-world asset categories</h2>
          <p className="muted">A class is marked Live only when it is operational on the platform. Roadmap items stay Planned or Under evaluation.</p>
          <div className="filters">
            {[
              ["all", "All"],
              ["development", "In development"],
              ["evaluation", "Under evaluation"],
              ["planned", "Planned"],
            ].map(([id, label]) => (
              <button key={id} className={filter === id ? "btn on" : "btn"} type="button" onClick={() => setFilter(id)}>{label}</button>
            ))}
          </div>
          <div className="uni">
            {items.map(([title, status, body, note]) => (
              <article key={title} className="card">
                <p className="tag">{status}</p>
                <h3>{title}</h3>
                <p className="muted">{body}</p>
                <p className="dim">{note}</p>
              </article>
            ))}
          </div>

          <div className="section-gap">
            <h2>Offering details and pricing</h2>
            <p className="muted">Each offering can show project name, token symbol, round name, price per token, minimum and maximum participation, total size, tokens available, opening and closing dates, vesting or lockup, and status. Round labels such as early access, private, strategic, or public are used only when they match the actual offering. No prices are published yet.</p>
          </div>

          <div className="section-gap">
            <h2>Project and market updates</h2>
            <p className="muted">Follow verified milestones, issuance updates, and market availability. Exchange listing, trading availability, and market performance are stated only after confirmation.</p>
          </div>

          <div id="pools" className="section-gap">
            <h2>Explore structured asset pools</h2>
            <div className="launch-pools">
              {POOLS.map((pool) => (
                <article key={pool[0]} className="card">
                  <p className="tag">Upcoming</p>
                  <h3>{pool[0]}</h3>
                  <p className="muted">Asset category: {pool[1]}</p>
                  <p className="dim">Status is set when the pool is scheduled.</p>
                  <a className="btn" href="#apply">View project details</a>
                </article>
              ))}
            </div>
          </div>

          <div className="section-gap">
            <h2>Ecosystem participation tiers</h2>
            <p className="muted">Base, Silver, Gold, and Black. Thresholds are defined before the tier system is enabled.</p>
            <div style={{ marginTop: 16 }}><TierBoard /></div>
          </div>

          <IssuerForm />

          <div className="section-gap">
            <h2>Announcements</h2>
            <article className="card" style={{ marginTop: 16 }}>
              <h3>We advance development of the AI-powered RWA finance platform</h3>
              <p className="muted">Development continues on the web platform, focusing on financial asset onboarding, tokenization workflows, AI-assisted financial intelligence, and blockchain integration. Priorities include the platform foundation and the infrastructure needed for real-world financial asset use cases.</p>
            </article>
            <div className="news-3" style={{ marginTop: 16 }}>
              {NEWS.map(([title, body]) => (
                <article key={title} className="card">
                  <h3>{title}</h3>
                  <p className="muted">{body}</p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>
    </ProductFrame>
  );
}
