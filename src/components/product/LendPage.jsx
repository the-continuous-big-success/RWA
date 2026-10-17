import { useState } from "react";
import ProductFrame from "./ProductFrame";
import { PageTitle } from "./ProductNav";
import { AreaChart } from "./Charts";
import AssetRegistry from "./AssetRegistry";

const STEPS = [
  ["01", "Verify your identity", "Complete KYC and add your email. It is a condition of the agreement."],
  ["02", "Sign the agreement", "Enter the amount and repayment wallet, then sign online. It takes a minute."],
  ["03", "Send your tokens", "Transfer to the RWA  wallet on Base within 7 days of signing."],
  ["04", "Loan accepted", "RWA  confirms by email. Your 365-day term starts that day."],
  ["05", "Receive 135%", "On the maturity date, 135% is sent to your repayment wallet."],
];

const TERMS = [
  ["Borrower", "RWA , British Virgin Islands (company no. 2122488)"],
  ["Return", "35% APY on the loaned tokens, paid in full at maturity"],
  ["Term", "365 days from the Funding Date, the day the company accepts your loan"],
  ["Funding deadline", "7 days after you sign the agreement"],
  ["Early withdrawal", "Not possible. The company also cannot repay early without your consent."],
  ["Repayment fees", "Network fees for the repayment are paid by the company"],
  ["If not accepted", "Your tokens are sent back to your wallet, with the reason by email"],
  ["Repayment commitment", "A direct contractual obligation of RWA  to repay you in full at maturity, governed by BVI law"],
  ["Governing law", "British Virgin Islands"],
];

const FAQS = [
  ["Where does the 35% come from?", "The tokens lent through the platform fund our sales efforts to win new tokenization clients. Those clients place very large deals, so each new client earns enough to cover the cost of winning them plus the 35% owed to lenders. In short, the 35% is our cost of capital, paid from the business those funds help bring in."],
  ["What exactly am I doing when I lend?", "You transfer RWAINC or USDC to RWA  for a fixed 365-day term and receive the same token back, plus 35%, at maturity."],
  ["When do I get paid?", "On the maturity date. 135% of what you lent is sent to the repayment wallet you named."],
  ["Can I withdraw early?", "No. Early withdrawal is not available, and the company cannot repay early without your consent."],
  ["When does the term start?", "When RWA  confirms the loan by email. That confirmation is the Funding Date, and the 365-day term starts then."],
  ["What if my loan is not accepted?", "The tokens are returned to your wallet, with the reason sent by email."],
  ["Do I need KYC?", "Yes. Identity verification and an email address are conditions of the agreement."],
  ["How do tier points work?", "Every lent token counts 1.75× toward your tier from the day your transfer is confirmed. Points stack with staking."],
  ["Does lending count for Diamond and the airdrop?", "Yes. Lending RWAINC or USDC counts toward Diamond status and the monthly Diamond airdrop."],
  ["Who pays the network fees?", "Network fees for the repayment transfer are paid by the company."],
  ["How is my loan protected?", "You sign a Token Loan Agreement, and the transfer, refund, and repayment are recorded on Base before the platform treats them as confirmed. The obligation is governed by BVI law."],
];

export default function LendPage() {
  const [open, setOpen] = useState(0);

  return (
    <ProductFrame>
      <PageTitle title="Lend — RWA Inc" />
      <section className="page">
        <div className="p-wrap">
          <div className="lend-hero">
            <p className="kicker">Why lend</p>
            <h1>35% APY, plus everything your tokens already earn you</h1>
            <p className="muted" style={{ maxWidth: 640 }}>
              Your loan is a signed agreement with RWA  Your return is set in the agreement and paid in tokens, and lent tokens keep counting for your tier and Diamond status.
            </p>
          </div>
          <AssetRegistry />
          <div className="lend-grid">
            <article className="card apy">
              <p className="kicker">APY</p>
              <strong>35%</strong>
              <p className="muted">Lend 100 and receive 135 after 365 days, paid in the token you lent. The amount is fixed in your agreement, so it never depends on price.</p>
              <AreaChart
                values={[100, 102.4, 104.9, 107.5, 110.2, 113, 115.9, 118.9, 122, 125.2, 128.5, 132, 135]}
                labels={["Start", "M1", "M2", "M3", "M4", "M5", "M6", "M7", "M8", "M9", "M10", "M11", "Day 365"]}
                format={(value) => `${value} tokens`}
              />
            </article>
            <div className="mini-grid">
              <article className="card points">
                <p className="kicker">Tier points</p>
                <em>1.75×</em>
                <p className="muted">Every lent token counts 1.75× toward your tier from the day your transfer is confirmed.</p>
                <div className="chips">
                  {["Base", "Bronze", "Silver", "Gold", "Platinum", "Diamond"].map((tier) => (
                    <span key={tier} className={tier === "Diamond" ? "on" : ""}>{tier}</span>
                  ))}
                </div>
              </article>
              <article className="card">
                <h3>Counts toward Diamond</h3>
                <p className="muted">Lend RWAINC or USDC counts for Diamond status and the monthly Diamond airdrop.</p>
              </article>
              <article className="card">
                <h3>Paid in the same token</h3>
                <p className="muted">Lend RWAINC or USDC, get RWAINC or USDC back. No swaps, no conversion at maturity.</p>
              </article>
              <article className="card">
                <h3>Verified on-chain</h3>
                <p className="muted">Every transfer, refund and repayment is checked on Base before the platform records it.</p>
              </article>
              <article className="card">
                <h3>Signed agreement</h3>
                <p className="muted">A Token Loan Agreement with RWA  under BVI law, signed online with your verified name.</p>
              </article>
            </div>
          </div>

          <div className="section-gap">
            <p className="kicker">How it works</p>
            <h2>From signing to repayment in five steps</h2>
            <div className="steps-5">
              {STEPS.map(([n, title, body]) => (
                <article key={n}>
                  <div className="step-no">{n}</div>
                  <h3>{title}</h3>
                  <p className="muted">{body}</p>
                </article>
              ))}
            </div>
            <p className="card" style={{ marginTop: 16 }}>Tier points start as soon as your transfer is confirmed, before acceptance, and stop when the loan is repaid.</p>
          </div>

          <div className="section-gap">
            <p className="kicker">Terms at a glance</p>
            <h2>What you agree to</h2>
            <p className="muted">The key points of the Token Loan Agreement. The full agreement is shown to you before you sign.</p>
            <div className="card terms" style={{ marginTop: 16 }}>
              {TERMS.map(([label, body]) => (
                <article key={label}>
                  <span>{label}</span>
                  <p>{body}</p>
                </article>
              ))}
            </div>
          </div>

          <div className="card faq-board section-gap">
            <div>
              <p className="kicker">FAQ</p>
              <h2>Questions, answered</h2>
              <p className="muted">Still unsure? Write to legal@rwa.inc.</p>
            </div>
            <div>
              {FAQS.map(([question, answer], index) => {
                const isOpen = open === index;
                return (
                  <div key={question}>
                    <button className={isOpen ? "open" : ""} type="button" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? -1 : index)}>
                      {question}
                      <span>{isOpen ? "–" : "+"}</span>
                    </button>
                    {isOpen && <p className="muted" style={{ padding: "0 8px 12px" }}>{answer}</p>}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </ProductFrame>
  );
}
