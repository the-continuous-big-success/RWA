import { useMemo, useState } from "react";
import ProductFrame from "./ProductFrame";
import { PageTitle } from "./ProductNav";
import TierBoard from "./TierBoard";
import { useWallet } from "../../wallet";
import { ColumnChart } from "./Charts";
import WalletGate from "./WalletGate";

const POOLS = [
  { id: "90", name: "90 Days New", mult: "1.15x Multiplier", apr: 9, lock: "90 days", days: 90, total: "20M RWA", fill: 29, remaining: "14.1M RWA" },
  { id: "180", name: "180 Days New", mult: "1.35x Multiplier", apr: 13, lock: "180 days", days: 180, total: "20M RWA", fill: 31, remaining: "13.7M RWA" },
  { id: "365", name: "365 Days New", mult: "1.75x Multiplier", apr: 20, lock: "365 days", days: 365, total: "40M RWA", fill: 76, remaining: "9.6M RWA" },
];

export default function StakingPage() {
  const { account, setOpen } = useWallet();
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState(null);
  const [amount, setAmount] = useState("");
  const [stakes, setStakes] = useState({});

  const pools = useMemo(
    () => POOLS.filter((pool) => pool.name.toLowerCase().includes(query.trim().toLowerCase())),
    [query]
  );

  const stake = (pool) => {
    const value = Number(amount);
    if (!account) {
      setOpen(true);
      return;
    }
    if (!Number.isFinite(value) || value <= 0) return;
    const reward = value * (pool.apr / 100) * (pool.days / 365);
    setStakes((current) => ({ ...current, [pool.id]: { amount: value, reward } }));
    setAmount("");
  };

  return (
    <ProductFrame>
      <PageTitle title="Staking — RWA Inc" />
      <section className="page">
        <div className="p-wrap">
          <div className="pool-head">
            <h1>Total Pools: {pools.length}</h1>
            <form className="search" onSubmit={(event) => event.preventDefault()}>
              <input
                placeholder="Search by project name"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                aria-label="Search pools"
              />
            </form>
          </div>
          <div className="card pools">
            <div className="pool-labels">
              <span>Pool</span>
              <span>APR</span>
              <span>Look-Up term</span>
              <span>Total pool Amount</span>
              <span>Remaining</span>
              <span>Your Reward</span>
              <span>Your Stake</span>
            </div>
            {pools.map((pool) => {
              const position = stakes[pool.id];
              const opened = openId === pool.id;
              return (
                <div key={pool.id}>
                  <div
                    className={opened ? "pool-row open" : "pool-row"}
                    role="button"
                    tabIndex={0}
                    onClick={() => {
                      if (!account) {
                        setOpen(true);
                        return;
                      }
                      setOpenId(opened ? null : pool.id);
                    }}
                    onKeyDown={(event) => {
                      if (event.key !== "Enter" && event.key !== " ") return;
                      event.preventDefault();
                      if (!account) {
                        setOpen(true);
                        return;
                      }
                      setOpenId(opened ? null : pool.id);
                    }}
                  >
                    <div className="pool-name">
                      <span className="dot">R</span>
                      <div>
                        <strong>{pool.name}</strong>
                        <div className="dim">{pool.mult}</div>
                      </div>
                    </div>
                    <span>{pool.apr}%</span>
                    <span>{pool.lock}</span>
                    <div>
                      <strong>{pool.total}</strong>
                      <div className="bar" aria-hidden="true"><span style={{ width: `${pool.fill}%` }} /></div>
                      <span className="dim">{pool.fill}%</span>
                    </div>
                    <span>{pool.remaining}</span>
                    <span>{account && position ? position.reward.toLocaleString(undefined, { maximumFractionDigits: 2 }) : "—"}</span>
                    <span>{account && position ? position.amount.toLocaleString() : "—"}</span>
                  </div>
                  {opened && account && (
                    <form
                      className="stake-box"
                      onSubmit={(event) => {
                        event.preventDefault();
                        stake(pool);
                      }}
                    >
                      <input
                        inputMode="decimal"
                        placeholder="Amount of RWA to stake"
                        aria-label={`Stake amount for ${pool.name}`}
                        value={amount}
                        onChange={(event) => setAmount(event.target.value)}
                      />
                      <button className="btn solid" type="submit">Stake</button>
                    </form>
                  )}
                </div>
              );
            })}
            {pools.length === 0 && <p className="muted" style={{ padding: 16 }}>No pools match that name.</p>}
          </div>
          {!account && (
            <p className="muted" style={{ marginTop: 10 }}>
              Your stake and rewards stay hidden. Open a pool to connect a wallet and stake.
            </p>
          )}
          <div className="card chart-card stake-chart">
            <div className="split-head">
              <h2>APR by lockup</h2>
              <p className="muted">Longer terms pay a higher rate. Reward shown is before tier multipliers.</p>
            </div>
            <ColumnChart
              rows={POOLS.map((pool) => ({ label: pool.lock.replace(" days", "d"), value: pool.apr, display: `${pool.apr}%` }))}
            />
          </div>
          <WalletGate title="Your staking position" detail="Pool terms stay visible. Your stake, rewards, and tier position open after you connect a wallet.">
            <p className="example">
              Example. 1,000 $RWAINC in the 365-day pool = 2,000 Tier Points. Points stack across pools, and your total decides your tier below.
            </p>
            <TierBoard />
          </WalletGate>
          <div className="tier-actions">
            <a className="btn solid" href="#pools" onClick={(event) => { event.preventDefault(); document.querySelector(".pools")?.scrollIntoView({ behavior: "smooth" }); }}>
              Explore pools
            </a>
            <a className="btn" href="#staking-faq">Staking FAQ</a>
          </div>
          <div className="footnotes">
            <span className="green">✓</span> Fixed lock-up per pool, shown before you stake
            <span><span className="green">✓</span> Longer terms earn higher APR and bigger multipliers</span>
            <span><span className="green">✓</span> Contracts multi-audited by Hacken</span>
          </div>
          <div id="staking-faq" className="section-gap">
            <p className="kicker">Staking FAQ</p>
            <h2>Before you stake</h2>
            <div className="cards-4" style={{ marginTop: 14 }}>
              <article className="card"><h3>Is the lock fixed?</h3><p className="muted">Yes. Each pool shows its look-up term before you confirm a stake.</p></article>
              <article className="card"><h3>How do points work?</h3><p className="muted">Points stack across pools. The 365-day pool counts 2 points per token in the example above.</p></article>
              <article className="card"><h3>Who audits the pools?</h3><p className="muted">Pool contracts are multi-audited by Hacken.</p></article>
            </div>
          </div>
        </div>
      </section>
    </ProductFrame>
  );
}
