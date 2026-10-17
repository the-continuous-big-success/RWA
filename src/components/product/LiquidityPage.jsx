import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import ProductFrame from "./ProductFrame";
import { PageTitle } from "./ProductNav";
import { useWallet } from "../../wallet";

import { AreaChart, ColumnChart, Ring, seriesFrom } from "./Charts";
import WalletGate from "./WalletGate";

const VIEWS = ["overview", "dashboard", "otc", "admin", "resources", "apply"];

const WHY = [
  ["01", "Predictable inventory", "Limited monthly releases are allocated through structured partner windows, giving you visibility into future inventory availability."],
  ["02", "Institutional economics", "Mandates combine fixed compensation, liquidity-performance incentives and agreed inventory facilities."],
  ["03", "Transparent supply", "Tokenomics, release schedules and relevant treasury information are available inside the partner portal."],
  ["04", "Long-term mandates", "We prioritize strategic liquidity relationships over short-term volume programs."],
];

const UTILITY = [
  ["01", "RWA Chain", "$RWAINC is the native token of RWA Chain, the infrastructure layer connecting real-world production, asset structuring and capital formation — alongside the live tokenization platform, launchpad, tokenized stocks and marketplace."],
  ["02", "Tier-1 ecosystem", "Ecosystem partners across the RWA stack include LayerZero, Base, CertiK, Gate and Kairon Labs."],
  ["03", "Institutional pipeline", "A US$300M tokenization advisory mandate for PRC new-energy mobility assets, covered by AP News, Business Insider and Bitcoin.com."],
  ["04", "Listings roadmap", "Live on KuCoin, Gate and MEXC with Aerodrome liquidity on Base — and further Tier-1 venue discussions in progress, each a future mandate for partners."],
];

const MEASURE = [
  ["Spread", "Competitive two-sided pricing"],
  ["Depth", "Minimum two-sided depth within ±4.5% of mid — bid and ask"],
  ["Quote uptime", "Reliable market availability"],
  ["Execution quality", "Reduced slippage for participants"],
  ["Venue coverage", "Consistent liquidity across markets"],
];

const SNAP = [
  ["Price", "$0.001297", "+4.75% (24h)"],
  ["Market cap", "$637.6K", "Circulating × price"],
  ["Unlocked market cap", "$1.07M", "Unlocked supply × price"],
  ["FDV", "$1.30M", "Max supply × price"],
  ["Volume (24h)", "$18.7K", "Across tracked venues"],
  ["Vol / market cap", "2.93%", "Turnover"],
  ["Liquidity / market cap", "10.22%", "Pool liquidity $65.2K"],
  ["Holders", "74.7K", "On-chain addresses"],
  ["Circulating supply", "491.6M", "$RWAINC"],
  ["Total supply", "992.5M", "$RWAINC"],
  ["Max supply", "1B", "$RWAINC"],
  ["Monthly release", "10M", "≈ $13.0K at live price"],
];

const MANDATES = [
  ["Highest commitment", "Strategic Partner", ["Multiple venues", "Larger inventory facility", "Higher liquidity targets", "Longer mandate (6–12 months)", "Enhanced economics"], "Apply as Strategic", true],
  ["Standard mandate", "Core Partner", ["Selected venues", "Standard inventory allocation", "Standard performance requirements", "3–6 month mandate"], "Apply as Core", false],
  ["Focused mandate", "Specialist Partner", ["Specific exchange or region", "Smaller allocation", "Targeted liquidity requirements", "3 month mandate"], "Apply as Specialist", false],
];

const FLOW = [
  ["01", "Application", "Capabilities & scope"],
  ["02", "Due diligence", "Compliance review"],
  ["03", "Commercial terms", "Mandate economics"],
  ["04", "Mandate signed", "Contract execution"],
  ["05", "Venue setup", "Accounts & access"],
  ["06", "Initial allocation", "Inventory released"],
  ["07", "Liquidity live", "Quoting begins"],
  ["08", "Monthly review", "Performance & renewal"],
];

function useMonthWindow() {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(id);
  }, []);
  const date = new Date(now);
  const start = new Date(date.getFullYear(), date.getMonth(), 1);
  const end = new Date(date.getFullYear(), date.getMonth() + 1, 0, 23, 59, 59, 999);
  const diff = Math.max(0, end.getTime() - now);
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  const mins = Math.floor((diff % 3600000) / 60000);
  const long = new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric" });
  const short = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });
  return {
    label: `${days}d ${hours}h ${mins}m`,
    days,
    endLabel: long.format(end),
    rangeLabel: `${short.format(start)} – ${short.format(end)}`,
  };
}

function Overview({ onApply, countdown }) {
  return (
    <>
      <section className="liq-hero">
        <div>
          <p className="kicker">1 · Liquidity partner program</p>
          <h1>Structured access to a <em>scarce asset.</em></h1>
          <p className="muted">
            $RWAINC is the native token of RWA Chain, RWA Inc.’s blockchain infrastructure layer connecting real-world production with global capital. It powers the tokenization platform, launchpad, tokenized stocks and marketplace, with a fixed 1,000,000,000 max supply and structured monthly releases. We are building a select network of professional market makers to support healthy, reliable markets on MEXC, Gate, KuCoin and Aerodrome (Base), with predictable inventory, capital efficiency and clear economics.
          </p>
          <div className="btn-row" style={{ marginTop: 18 }}>
            <button className="btn solid" type="button" onClick={() => onApply("Strategic Partner")}>Apply for a liquidity mandate</button>
            <a className="btn" href="#program">View the program</a>
            <button className="btn" type="button" onClick={() => onApply("otc")}>OTC desk</button>
          </div>
        </div>
        <article className="blue-panel window">
          <div className="split-head">
            <p>Monthly liquidity window</p>
            <span className="pill">Applications open</span>
          </div>
          <h2>{countdown.endLabel}</h2>
          <div className="win-grid">
            <article><p className="dim">Available inventory</p><strong>10,000,000</strong><p>$RWAINC · ≈ $13.0K at live price</p></article>
            <article><p className="dim">Quote-size facility</p><strong>25,000</strong><p>USDC</p></article>
            <article><p className="dim">Partner slots</p><strong>2</strong><p>remaining</p></article>
            <article><p className="dim">Window</p><strong>{countdown.rangeLabel}</strong></article>
          </div>
          <div className="split-head" style={{ marginTop: 16 }}>
            <span>Countdown to release</span>
            <strong>{countdown.label}</strong>
          </div>
          <p>Application deadline · {countdown.endLabel}</p>
          <p className="dim">Because supply is released in limited monthly windows, allocation is reserved for selected partners that meet program requirements.</p>
        </article>
      </section>
      <div className="metrics">
        <article><p className="dim">Max supply (fixed)</p><strong>1B</strong><p className="dim">$RWAINC · native to RWA Chain</p></article>
        <article><p className="dim">Circulating supply</p><strong>≈491.6M</strong><p className="dim">Per public trackers</p></article>
        <article><p className="dim">Live venues</p><strong>3</strong><p className="dim">MEXC · Gate · KuCoin · Aerodrome (Base)</p></article>
        <article><p className="dim">Next allocation</p><strong>{countdown.days} {countdown.days === 1 ? "day" : "days"}</strong><p className="dim">{countdown.endLabel}</p></article>
      </div>

      <section id="program" className="section-gap">
        <p className="kicker">2 · Why partner with RWA Inc</p>
        <div className="split-head"><h2>A select program, not a distribution scheme</h2></div>
        <div className="why-grid">
          {WHY.map(([n, title, body]) => (
            <article key={n} className="card"><p className="kicker">{n}</p><h3>{title}</h3><p className="muted">{body}</p></article>
          ))}
        </div>
      </section>

      <section className="section-gap">
        <p className="kicker">3 · Ecosystem & traction</p>
        <div className="split-head">
          <h2>Real utility behind the token</h2>
          <p className="muted">Partners quote against a platform with live products and organic flow — not a ticker in isolation.</p>
        </div>
        <div className="why-grid">
          {UTILITY.map(([n, title, body]) => (
            <article key={n} className="card"><p className="kicker">{n}</p><h3>{title}</h3><p className="muted">{body}</p></article>
          ))}
        </div>
      </section>

      <section className="section-gap">
        <p className="kicker">4 · Market quality</p>
        <div className="split-head">
          <h2>What we measure</h2>
          <p className="muted">The program focuses on market quality, not artificial trading activity.</p>
        </div>
        <div className="measure">
          {MEASURE.map(([title, body]) => (
            <article key={title} className="card"><h3>{title}</h3><p className="muted">{body}</p></article>
          ))}
        </div>
      </section>

      <section className="section-gap">
        <p className="kicker">5 · Market data</p>
        <div className="split-head">
          <h2>Live market snapshot</h2>
          <p className="muted">Refreshed every minute for the verified token contract on the Base settlement network.</p>
        </div>
        <div className="card chart-card">
          <AreaChart
            values={seriesFrom(4, 36, 0.00105, 0.000006)}
            labels={Array.from({ length: 36 }, (_, index) => `Session ${index + 1}`)}
          />
        </div>
        <div className="snap">
          {SNAP.map(([label, value, note]) => (
            <article key={label} className="card">
              <p className="dim">{label}</p>
              <strong>{value}</strong>
              <p className={label === "Price" ? "green" : "dim"}>{note}</p>
            </article>
          ))}
        </div>
        <p className="fine-line">Source: DexScreener · updated 10:38 AM. Market data is informational and may be delayed.</p>
      </section>

      <section className="section-gap card">
        <p className="kicker">6 · Supply transparency</p>
        <div className="split-head">
          <h2>Supply calendar</h2>
          <p className="muted">Releases occur on the 25th of each month. Hatched segments are internal reserve.</p>
        </div>
        <ColumnChart
          rows={[
            { label: "Nov", value: 10, display: "10M" },
            { label: "Dec", value: 10, display: "10M" },
            { label: "Jan", value: 7, display: "7M" },
            { label: "Feb", value: 10, display: "10M" },
            { label: "Reserve", value: 1.8, display: "10%" },
          ]}
        />
        <table className="sheet">
          <tbody>
            {[
              ["Native chain", "RWA Chain · Mainnet in development"],
              ["Settlement network today", "Base (LayerZero OFT) · chain 8453"],
              ["Max supply (fixed)", "1,000,000,000 $RWAINC"],
              ["Total supply", "≈992,540,377 $RWAINC"],
              ["Circulating supply", "≈491,585,500 $RWAINC"],
              ["Non-circulating (locked / treasury)", "≈500,974,877 $RWAINC"],
              ["Reserved for liquidity program", "Confirmed per window by treasury"],
              ["Release schedule", "25th of each month · next: Nov 25, 2026"],
            ].map(([label, value]) => (
              <tr key={label}><td>{label}</td><td>{value}</td></tr>
            ))}
          </tbody>
        </table>
      </section>

      <section id="opportunities" className="section-gap">
        <p className="kicker">7 · Partner tracks</p>
        <div className="split-head">
          <h2>Three mandate structures</h2>
          <p className="muted">Scoped to your infrastructure and capital capacity.</p>
        </div>
        <div className="mandates">
          {MANDATES.map(([eyebrow, title, points, label, solid]) => (
            <article key={title} className="card">
              <p className="dim">{eyebrow}</p>
              <h3>{title}</h3>
              <ul>
                {points.map((point) => <li key={point}>{point}</li>)}
              </ul>
              <button className={solid ? "btn solid" : "btn"} type="button" onClick={() => onApply(title)}>
                {label}
              </button>
            </article>
          ))}
        </div>
      </section>

      <section className="section-gap">
        <p className="kicker">8 · Onboarding</p>
        <h2>From application to live liquidity</h2>
        <div className="flow" style={{ marginTop: 18 }}>
          {FLOW.map(([n, title, body]) => (
            <article key={n}><strong>{n}</strong><h3>{title}</h3><p className="dim">{body}</p></article>
          ))}
        </div>
      </section>
    </>
  );
}

function Dashboard() {
  const { account } = useWallet();
  return (
    <WalletGate title="Liquidity partner dashboard" detail="Allocations, wallet operations, and mandate documents are visible after you connect a wallet.">
    <section className="section-gap">
      <p className="kicker">1 · Partner dashboard</p>
      <div className="split-head">
        <h1>Northline Trading ApS</h1>
        <span className="pill green">Mandate active</span>
      </div>
      <p className="muted">Core Partner · Mandate NL-2026-04 · MEXC & Gate · Signed Jun 12, 2026</p>
      <div className="flow" style={{ margin: "18px 0" }}>
        {["Application May 25", "Due diligence Jun 4", "Commercial terms Jun 10", "Mandate signed Jun 12", "Venue setup Jun 20", "Initial allocation Jul 16", "Liquidity live Jul 19", "Monthly review Next Oct 2"].map((item, index) => (
          <article key={item}><strong>0{index + 1}</strong><p>{item}</p></article>
        ))}
      </div>
      <div className="dash">
        <div>
          <article className="card">
            <h3>Wallet & capital operations</h3>
            <p className="muted">Connect the operational wallet named in your mandate to receive allocations, post capital and settle — on Base, in USDC and $RWAINC.</p>
            <p className="muted">Operational wallet · {account}</p>
            <div className="rows-plain">
              {[
                ["Security deposit (USDC)", "You → Program escrow"],
                ["Quote-facility draw (USDC)", "Treasury → You"],
                ["Inventory delivery ($RWAINC)", "Treasury → You"],
                ["Monthly compensation (USDC)", "Treasury → You"],
                ["Facility repayment (USDC)", "You → Treasury"],
                ["Inventory return / netting ($RWAINC)", "You → Treasury"],
              ].map(([left, right]) => (
                <div key={left}><span>{left}</span><span className="dim">{right}</span></div>
              ))}
            </div>
          </article>
          <article className="card" style={{ marginTop: 12 }}>
            <h3>Your September allocation</h3>
            <div className="win-grid">
              <article><p className="dim">Token allocation</p><strong>10,000,000</strong><p>$RWAINC</p></article>
              <article><p className="dim">Quote facility</p><strong>25,000</strong><p>USDC</p></article>
            </div>
            <div className="rows-plain">
              <div><span>Allocation window</span><span>Sep 25 – Oct 24</span></div>
              <div><span>Status</span><span className="green">Active</span></div>
              <div><span>Inventory deployed</span><span>6,300,000 $RWAINC (63%)</span></div>
              <div><span>Facility drawn</span><span>18,000 USDC (72%)</span></div>
              <div><span>Settlement</span><span>Oct 27, 2026</span></div>
            </div>
          </article>
          <article className="card" style={{ marginTop: 12 }}>
            <h3>Allocation history</h3>
            <table className="sheet">
              <tbody>
                <tr><td>September</td><td>6,000,000 · 15,000 USDC · Settled</td></tr>
                <tr><td>October</td><td>8,000,000 · 20,000 USDC · Settled</td></tr>
                <tr><td>November</td><td>10,000,000 · 25,000 USDC · Active</td></tr>
                <tr><td>December</td><td>TBD · Scheduled</td></tr>
              </tbody>
            </table>
          </article>
          <article className="card" style={{ marginTop: 12 }}>
            <h3>Documents</h3>
            <div className="doc-row"><span>Liquidity mandate NL-2026-04</span><span className="dim">Signed · Jun 12</span></div>
            <div className="doc-row"><span>Commercial terms schedule</span><span className="dim">v2 · Jun 10</span></div>
            <div className="doc-row"><span>Performance scoring methodology</span><span className="dim">Annex B</span></div>
            <div className="doc-row"><span>Release schedule 2026</span><span className="dim">Updated Sep 1</span></div>
            <div className="doc-row"><span>Risk disclosures</span><span className="dim">Current</span></div>
          </article>
        </div>
        <div>
          <article className="card">
            <h3>Liquidity quality — September</h3>
            <div className="win-grid">
              <article><p className="dim">Average spread</p><strong>1.2%</strong></article>
              <article><p className="dim">Quote uptime</p><strong>98.7%</strong></article>
              <article><p className="dim">30-day uptime</p><strong>99.1%</strong></article>
              <article><p className="dim">Depth ±4.5% (bid)</p><strong>$6,100</strong></article>
              <article><p className="dim">Depth ±4.5% (ask)</p><strong>$5,900</strong></article>
              <article><p className="dim">Venues live</p><strong>4</strong></article>
            </div>
            <div className="score">
              <Ring value={92} />
              <div style={{ flex: 1 }}>
                {[["Spread quality", "18/20"], ["Bid/ask depth", "17/20"], ["Quote uptime", "19/20"], ["Response time", "13/15"], ["Venue coverage", "12/12"], ["Inventory mgmt", "13/13"]].map(([label, score]) => (
                  <div className="doc-row" key={label}><span>{label}</span><span>{score}</span></div>
                ))}
              </div>
            </div>
            <p className="dim">Scored monthly under the methodology in Annex B of your commercial agreement.</p>
          </article>
          <article className="card" style={{ marginTop: 12 }}>
            <h3>Compensation — September</h3>
            <div className="rows-plain">
              <div><span>Base retainer</span><span>Per agreement</span></div>
              <div><span>Performance component</span><span>Accruing · score 92</span></div>
              <div><span>Strategic incentive</span><span>On track · month 3 of 6</span></div>
              <div><span>Settlement date</span><span>Oct 27, 2026</span></div>
              <div><span>Statement</span><span>August statement</span></div>
            </div>
          </article>
          <article className="card" style={{ marginTop: 12 }}>
            <h3>Announcements</h3>
            <p><strong>September allocation confirmed</strong></p>
            <p className="muted">Your September inventory allocation has been confirmed. The allocation window begins September 25.</p>
            <p style={{ marginTop: 10 }}><strong>New Tier-1 CEX launch</strong></p>
            <p className="muted">Market makers selected for the launch-liquidity mandate will receive onboarding instructions this month.</p>
            <p style={{ marginTop: 10 }}><strong>Scheduled venue maintenance</strong></p>
            <p className="muted">A trading venue has scheduled maintenance Sep 14, 02:00–04:00 UTC. Uptime obligations are paused for that window.</p>
          </article>
        </div>
      </div>
    </section>
    </WalletGate>
  );
}

function Apply({ kind }) {
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ name: "", email: "", company: "", venues: "" });
  const set = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          company: form.company,
          topic: "Liquidity mandate",
          message: `${kind} application. Venues: ${form.venues || "not specified"}`,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not send the application.");
      setSent(true);
    } catch (err) {
      setError(err.message);
    }
  };

  if (sent) return <p className="card ok">Application received for {kind}. The desk replies inside the monthly window.</p>;

  return (
    <form className="card form-grid" onSubmit={submit}>
      <p className="kicker">Apply for mandate</p>
      <h2>{kind}</h2>
      <label className="field"><span>Name</span><input required value={form.name} onChange={set("name")} /></label>
      <label className="field"><span>Work email</span><input required type="email" value={form.email} onChange={set("email")} /></label>
      <label className="field"><span>Firm</span><input value={form.company} onChange={set("company")} /></label>
      <label className="field"><span>Venues you can quote</span><input value={form.venues} onChange={set("venues")} placeholder="MEXC, Gate, KuCoin, Aerodrome" /></label>
      {error && <p className="form-error">{error}</p>}
      <button className="btn solid" type="submit">Submit application</button>
    </form>
  );
}

export default function LiquidityPage() {
  const [params, setParams] = useSearchParams();
  const requested = params.get("section") || "overview";
  const section = VIEWS.includes(requested) ? requested : "overview";
  const countdown = useMonthWindow();
  const [mandate, setMandate] = useState("Strategic Partner");

  const open = (id, kind) => {
    if (kind) setMandate(kind);
    setParams({ section: id });
    window.scrollTo(0, 0);
  };

  return (
    <ProductFrame>
      <PageTitle title="Liquidity — RWA Inc" />
      <div className="liq-sub">
        <span className="dim" style={{ marginRight: "auto" }}>Liquidity Partner Portal</span>
        {[
          ["overview", "Overview"],
          ["dashboard", "Dashboard"],
          ["otc", "OTC Desk"],
          ["admin", "Admin"],
          ["resources", "Resources"],
        ].map(([id, label]) => (
          <button key={id} type="button" className={section === id || (section === "overview" && id === "overview") ? "on" : ""} onClick={() => open(id)}>
            {label}
          </button>
        ))}
        <button className="btn solid" type="button" onClick={() => open("apply", "Strategic Partner")}>Apply for mandate</button>
      </div>
      <div className="p-wrap">
        <div className="liq-ticker">
          <span><span className="green">● $RWAINC $0.001297</span> · 24h +4.75% · Mkt cap $637.6K · FDV $1.30M · Vol 24h $18.7K</span>
          <span>Live via DexScreener · updated 10:37 AM · RWA Inc · Base · CMC · Verified contract</span>
        </div>
        {section === "overview" && (
          <Overview
            countdown={countdown}
            onApply={(kind) => {
              if (kind === "otc") open("otc");
              else open("apply", kind);
            }}
          />
        )}
        {section === "dashboard" && <Dashboard />}
        {section === "otc" && (
          <section className="section-gap">
            <p className="kicker">OTC desk</p>
            <h2>Block liquidity outside the monthly window</h2>
            <p className="muted" style={{ maxWidth: 640, margin: "8px 0 16px" }}>Size, side and settlement venue are agreed with the desk before any inventory moves. This request uses the same application inbox.</p>
            <Apply kind="OTC desk" />
          </section>
        )}
        {section === "admin" && (
          <WalletGate title="Mandate administration" detail="Active mandate, review dates, and the operational wallet are visible after you connect.">
            <section className="section-gap">
              <p className="kicker">Admin</p>
              <h2>Mandate administration</h2>
              <div className="cards-4" style={{ marginTop: 16 }}>
                <article className="card"><h3>Active mandate</h3><p className="muted">NL-2026-04 · Core Partner · Northline Trading ApS</p></article>
                <article className="card"><h3>Next review</h3><p className="muted">Monthly review scheduled for Oct 2.</p></article>
                <article className="card"><h3>Settlement</h3><p className="muted">October settlement date Oct 27, 2026.</p></article>
                <article className="card"><h3>Wallet</h3><p className="muted">Operational wallet is named in the mandate and connected from the dashboard.</p></article>
              </div>
            </section>
          </WalletGate>
        )}
        {section === "resources" && (
          <WalletGate title="Program documents" detail="Mandate templates and partner documents open after you connect a wallet.">
            <section className="section-gap">
              <p className="kicker">Resources</p>
              <h2>Program documents</h2>
              <div className="card" style={{ marginTop: 16 }}>
                {["Liquidity mandate template", "Commercial terms schedule", "Performance scoring methodology · Annex B", "Release schedule 2026", "Risk disclosures"].map((item) => (
                  <div className="doc-row" key={item}><span>{item}</span><span className="dim">Partner portal</span></div>
                ))}
              </div>
            </section>
          </WalletGate>
        )}
        {section === "apply" && (
          <section className="section-gap">
            <Apply kind={mandate} />
          </section>
        )}
      </div>
    </ProductFrame>
  );
}
