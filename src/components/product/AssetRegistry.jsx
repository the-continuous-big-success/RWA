import { useEffect, useState } from "react";
import { useWallet } from "../../wallet";

async function readJson(response) {
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.error || "The asset registry did not respond.");
  return body;
}

export default function AssetRegistry() {
  const { account, setOpen } = useWallet();
  const [assets, setAssets] = useState([]);
  const [error, setError] = useState("");
  const [amounts, setAmounts] = useState({});

  const load = async () => {
    const body = await readJson(await fetch("/api/assets"));
    setAssets(body.assets || []);
  };

  useEffect(() => {
    load().catch((err) => setError(err.message));
  }, []);

  const run = async (id, action, payload) => {
    setError("");
    try {
      await readJson(await fetch(`/api/assets/${id}/${action}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload || {}),
      }));
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="section-gap">
      <p className="kicker">Asset registry</p>
      <h2>On-chain lifecycle, tracked from the platform</h2>
      <p className="muted" style={{ maxWidth: 720 }}>
        Submitted assets are hashed, scored, and prepared for the AssetRegistry and PaymentDistributor contracts.
        A registry address publishes the on-chain record. Until then, the same states are kept by the platform service.
      </p>
      {error && <p className="form-error">{error}</p>}
      {assets.length === 0 ? (
        <p className="card" style={{ marginTop: 16 }}>No assets have been submitted yet. An asset inquiry creates the first record.</p>
      ) : (
        <div className="cards-3" style={{ marginTop: 16 }}>
          {assets.map((asset) => (
            <article key={asset.id} className="card">
              <p className="kicker">{asset.status}</p>
              <h3>{asset.company}</h3>
              <p className="muted">{asset.category || "Unspecified"} · {asset.value || "Value pending"}</p>
              <p className="dim">Hash {asset.dataHash.slice(0, 14)}…</p>
              {asset.assessment && (
                <p className="muted">
                  Score {asset.assessment.creditScore} · default {(asset.assessment.defaultProbability * 100).toFixed(1)}% · {asset.assessment.standard}
                </p>
              )}
              {asset.token && <p className="muted">{asset.token.symbol} · supply {asset.token.supply}</p>}
              {(asset.status === "Assessed" || asset.status === "Tokenized" || asset.status === "Active") && !account && (
                <button className="btn solid" type="button" onClick={() => setOpen(true)}>Connect wallet</button>
              )}
              {account && asset.status === "Assessed" && (
                <button className="btn solid" type="button" onClick={() => run(asset.id, "tokenize")}>Tokenize</button>
              )}
              {account && (asset.status === "Tokenized" || asset.status === "Active") && (
                <form
                  className="token-line"
                  onSubmit={(event) => {
                    event.preventDefault();
                    run(asset.id, "repay", { amount: amounts[asset.id], kind: "interest" });
                  }}
                >
                  <input
                    inputMode="decimal"
                    placeholder="Repayment"
                    aria-label={`Repayment for ${asset.company}`}
                    value={amounts[asset.id] || ""}
                    onChange={(event) => setAmounts((current) => ({ ...current, [asset.id]: event.target.value }))}
                  />
                  <button className="btn" type="submit">Record</button>
                </form>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
