import { useState } from "react";
import { criteria, platformProjects, qa } from "../data";

const empty = {
  name: "",
  company: "",
  email: "",
  website: "",
  country: "",
  organization: "",
  category: "",
  value: "",
  description: "",
  documents: "",
};

export default function Projects() {
  const [form, setForm] = useState(empty);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const [record, setRecord] = useState(null);

  const set = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    setStatus("sending");
    setError("");
    const message = [
      `Website: ${form.website || "—"}`,
      `Country / jurisdiction: ${form.country || "—"}`,
      `Organization type: ${form.organization || "—"}`,
      `Asset category: ${form.category || "—"}`,
      `Estimated asset value: ${form.value || "—"}`,
      "",
      form.description,
      "",
      form.documents
        ? `Supporting document links: ${form.documents}`
        : "Supporting documents: to be sent by reply. This form does not store files.",
    ].join("\n");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          company: form.company,
          topic: "Asset inquiry",
          message,
        }),
      });
      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw new Error(body.error || "The inquiry could not be sent.");
      }
      const assetResponse = await fetch("/api/assets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const asset = await assetResponse.json().catch(() => ({}));
      if (!assetResponse.ok) throw new Error(asset.error || "The asset record could not be created.");
      setRecord(asset);
      setStatus("sent");
      setForm(empty);
    } catch (err) {
      setStatus("idle");
      setError(err.message);
    }
  };

  return (
    <section id="projects">
      <div className="projects-band">
        <div className="wrap">
          <p className="mega" style={{ paddingBottom: 70 }}>Projects</p>
          <div className="split">
            <div className="split-forest">
              <h2>Building the next generation of RWA applications</h2>
              <p>
                We are developing a financial infrastructure platform designed to connect real-world
                financial assets with blockchain technology and AI-powered intelligence. The focus is
                practical financial applications, starting with asset onboarding, financial evaluation,
                tokenization workflows, and ongoing asset management.
              </p>
              <a className="btn solid dark" href="#intake" style={{ marginTop: 30 }}>
                Explore our ecosystem <span>→</span>
              </a>
            </div>
            <div className="split-lilac">
              <p>
                Product capabilities are at the web MVP stage. Named projects appear here only after
                they are confirmed.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="mint">
        <div className="wrap">
          <div className="section-intro ink">
            <p className="eyebrow dark">Evaluation</p>
            <h2>Three gates. One structured evaluation.</h2>
          </div>
          <div className="rows">
            {qa.map((item) => (
              <article key={item.n}>
                <span>{item.n}</span>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </article>
            ))}
          </div>

          <div className="section-intro ink criteria-intro">
            <p className="eyebrow dark">Private markets</p>
            <h2>A structured approach to private-market opportunities</h2>
            <p>
              Private-market assets require careful evaluation beyond headline returns. The proposed
              framework considers the points below.
            </p>
          </div>
          <div className="rows">
            {criteria.map((item) => (
              <article key={item.n}>
                <span>{item.n}</span>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </article>
            ))}
          </div>

          <div className="section-intro ink" id="intake">
            <p className="eyebrow dark">Client intake</p>
            <h2>Bring your financial assets to us</h2>
            <p>
              Are you a financial institution, lender, asset originator, or enterprise exploring RWA
              tokenization? Tell us about your assets and objectives. The team can review the
              opportunity and discuss potential structuring and technology requirements.
            </p>
          </div>
          <form className="form" onSubmit={submit}>
            {status === "sent" ? (
              <div>
                <p className="form-ok">Inquiry received. The asset is in the registry as {record?.status || "submitted"}.</p>
                {record && (
                  <p className="form-ok">
                    {record.id} · score {record.assessment?.creditScore} · hash {record.dataHash.slice(0, 18)}…
                  </p>
                )}
              </div>
            ) : (
              <>
                <label>
                  Full name
                  <input required value={form.name} onChange={set("name")} />
                </label>
                <label>
                  Company name
                  <input required value={form.company} onChange={set("company")} />
                </label>
                <label>
                  Business email
                  <input type="email" required value={form.email} onChange={set("email")} />
                </label>
                <label>
                  Company website
                  <input value={form.website} onChange={set("website")} />
                </label>
                <label>
                  Country / jurisdiction
                  <input value={form.country} onChange={set("country")} />
                </label>
                <label>
                  Organization type
                  <input value={form.organization} onChange={set("organization")} placeholder="Institution, lender, originator, enterprise" />
                </label>
                <label>
                  Asset category
                  <input value={form.category} onChange={set("category")} placeholder="Loans, invoices, receivables, other" />
                </label>
                <label>
                  Estimated asset value
                  <input value={form.value} onChange={set("value")} />
                </label>
                <label>
                  Description of opportunity
                  <textarea required rows={5} value={form.description} onChange={set("description")} />
                </label>
                <label>
                  Supporting documents
                  <textarea rows={3} value={form.documents} onChange={set("documents")} placeholder="Paste links. Files are not uploaded here." />
                </label>
                {error && <p className="form-error">{error}</p>}
                <button className="btn solid dark" type="submit" disabled={status === "sending"}>
                  {status === "sending" ? "Sending…" : "Submit an asset inquiry"}
                </button>
              </>
            )}
          </form>
        </div>
      </div>

      <div className="platform">
        <div className="wrap">
          <div className="section-intro">
            <p className="eyebrow">Platform</p>
            <h2>One platform. Multiple financial applications.</h2>
            <p>
              The platform is designed to support different stages of the real-world asset lifecycle,
              from asset evaluation to digital representation and ongoing financial monitoring.
            </p>
          </div>
          <div className="project-cards">
            {platformProjects.map((project) => (
              <article key={project.name}>
                <h3>{project.name}</h3>
                <p>{project.body}</p>
              </article>
            ))}
          </div>

          <article className="sproutly">
            <div>
              <p className="kicker">Ecosystem initiative</p>
              <h3>Sproutly</h3>
              <p>
                Sproutly is an initiative within the ecosystem exploring new applications of digital
                finance and blockchain-based asset infrastructure. Product positioning is still being
                confirmed, so this description stays at that level.
              </p>
              <a className="btn solid" href="/launch">
                Discover Sproutly <span>→</span>
              </a>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
