const tiers = [
  {
    name: "Base",
    points: ["Entry-level participation.", "Access to standard ecosystem features.", "Basic platform activity tracking."],
  },
  {
    name: "Silver",
    points: ["Higher qualifying activity requirements.", "Additional ecosystem participation benefits."],
  },
  {
    name: "Gold",
    points: ["Increased qualifying activity requirements.", "Access to eligible premium program features."],
  },
  {
    name: "Black",
    points: ["Highest qualifying participation tier.", "Access to designated ecosystem privileges, subject to program availability."],
  },
];

export default function TierBoard() {
  return (
    <div className="tier-grid">
      {tiers.map((tier) => (
        <article key={tier.name} className="card tier">
          <h3>{tier.name}</h3>
          <ul>
            {tier.points.map((point) => (
              <li key={point}>
                <span className="check">✓</span>
                {point}
              </li>
            ))}
          </ul>
        </article>
      ))}
      <p className="muted">
        Thresholds, benefits, point calculations, and eligibility are defined before a tier system is enabled.
        Qualifying criteria include staking balance, duration, eligible activity, compliance status, and program rules.
      </p>
    </div>
  );
}
