import { useMemo, useState } from "react";
import ProductFrame from "./ProductFrame";
import { PageTitle } from "./ProductNav";
import { useWallet } from "../../wallet";
import { CandleChart, formatPair, pairCandles } from "./Charts";
import Icon from "./Icons";
import WalletGate from "./WalletGate";

const FRAMES = ["1m", "5m", "15m", "1h", "4h", "1D"];

const BASE_TOKEN = { symbol: "APRF", name: "APRF", mark: "A", color: "#2563eb" };

const NETWORKS = [
  {
    id: "ethereum",
    name: "Ethereum",
    fee: 1.8,
    tokens: [
      { symbol: "USDT", name: "Tether", mark: "₮", color: "#26a17b", usd: 1 },
      { symbol: "USDC", name: "USD Coin", mark: "$", color: "#2775ca", usd: 1 },
      { symbol: "ETH", name: "Ether", mark: "Ξ", color: "#627eea", usd: 3200 },
      { symbol: "DAI", name: "Dai", mark: "D", color: "#f5ac37", usd: 1 },
    ],
  },
  {
    id: "bsc",
    name: "BSC",
    fee: 0.08,
    tokens: [
      { symbol: "USDT", name: "Tether", mark: "₮", color: "#26a17b", usd: 1 },
      { symbol: "USDC", name: "USD Coin", mark: "$", color: "#2775ca", usd: 1 },
      { symbol: "BNB", name: "BNB", mark: "B", color: "#f3ba2f", usd: 600 },
      { symbol: "ETH", name: "Ether", mark: "Ξ", color: "#627eea", usd: 3200 },
    ],
  },
  {
    id: "base",
    name: "Base",
    fee: 0.04,
    tokens: [
      { symbol: "USDC", name: "USD Coin", mark: "$", color: "#2775ca", usd: 1 },
      { symbol: "ETH", name: "Ether", mark: "Ξ", color: "#627eea", usd: 3200 },
      { symbol: "USDT", name: "Tether", mark: "₮", color: "#26a17b", usd: 1 },
    ],
  },
  {
    id: "arbitrum",
    name: "Arbitrum",
    fee: 0.12,
    tokens: [
      { symbol: "USDT", name: "Tether", mark: "₮", color: "#26a17b", usd: 1 },
      { symbol: "USDC", name: "USD Coin", mark: "$", color: "#2775ca", usd: 1 },
      { symbol: "ETH", name: "Ether", mark: "Ξ", color: "#627eea", usd: 3200 },
      { symbol: "ARB", name: "Arbitrum", mark: "A", color: "#12aaff", usd: 0.8 },
    ],
  },
];

const BALANCES = { APRF: 12500, USDT: 4200, USDC: 4200, DAI: 900, ETH: 1.25, BNB: 3.4, ARB: 860 };

function formatAmount(value, digits = 4) {
  if (!Number.isFinite(value) || value <= 0) return "0.0";
  return value.toLocaleString(undefined, { maximumFractionDigits: digits });
}

function TokenMark({ token }) {
  return (
    <span className="dot" style={{ background: token.color }}>
      {token.mark}
    </span>
  );
}

export default function TradePage() {
  const { account } = useWallet();
  const [frame, setFrame] = useState("15m");
  const [networkId, setNetworkId] = useState("ethereum");
  const [quoteSymbol, setQuoteSymbol] = useState("USDC");
  const [payR, setPayR] = useState(false);
  const [amount, setAmount] = useState("");
  const [slippage, setSlippage] = useState("0.5");
  const [menu, setMenu] = useState(false);
  const [reviewed, setReviewed] = useState(false);

  const network = NETWORKS.find((item) => item.id === networkId) || NETWORKS[0];
  const quote = network.tokens.find((token) => token.symbol === quoteSymbol) || network.tokens[0];
  const candles = useMemo(
    () => pairCandles({ frame, quoteUsd: quote.usd, network: network.id, symbol: quote.symbol }),
    [frame, quote.usd, quote.symbol, network.id]
  );
  const price = candles[candles.length - 1].c;
  const pay = payR ? BASE_TOKEN : quote;
  const receive = payR ? quote : BASE_TOKEN;
  const entered = Number(amount);
  const output = Number.isFinite(entered) && entered > 0
    ? payR
      ? entered * price
      : entered / price
    : 0;
  const notion = entered > 0 ? (payR ? entered * price * quote.usd : entered * quote.usd) : 0;
  const impact = notion > 0 ? Math.min(1.8, (notion / 250000) * 0.35) : 0;
  const slip = Number(slippage) || 0;
  const minimum = output * (1 - slip / 100);
  const balance = account ? BALANCES[pay.symbol] ?? 0 : null;

  const chooseNetwork = (id) => {
    const next = NETWORKS.find((item) => item.id === id);
    setNetworkId(id);
    if (!next.tokens.some((token) => token.symbol === quoteSymbol)) setQuoteSymbol(next.tokens[0].symbol);
    setMenu(false);
    setReviewed(false);
  };

  const chooseQuote = (symbol) => {
    setQuoteSymbol(symbol);
    setMenu(false);
    setReviewed(false);
  };

  return (
    <ProductFrame>
      <PageTitle title="Trade — RWA" />
      <section className="page">
        <div className="p-wrap">
          <div className="trade-top">
            <div className="pair-id">
              <TokenMark token={BASE_TOKEN} />
              <div>
                <h1>APRF / {quote.symbol}</h1>
                <p className="dim">{network.name}</p>
              </div>
            </div>
          </div>
          <div className="trade-grid">
            <div className="chart">
              <div className="chart-main">
                <div className="tfs">
                  {FRAMES.map((item) => (
                    <button key={item} type="button" className={item === frame ? "on" : ""} onClick={() => setFrame(item)}>
                      {item}
                    </button>
                  ))}
                </div>
                <CandleChart candles={candles} quote={quote.symbol} frame={frame} />
                <div className="chart-foot">
                  <span>APRF / {quote.symbol}</span>
                  <span>{network.name} · {frame}</span>
                </div>
              </div>
            </div>
            <WalletGate title="Swap" detail="Balances, quotes, and swap review stay hidden until a wallet is connected.">
            <form
              className="swap"
              onSubmit={(event) => {
                event.preventDefault();
                if (output > 0) setReviewed(true);
              }}
            >
              <h2>Swap</h2>
              <div className="net-row" role="group" aria-label="Network">
                {NETWORKS.map((item) => (
                  <button key={item.id} type="button" className={item.id === network.id ? "on" : ""} onClick={() => chooseNetwork(item.id)}>
                    {item.name}
                  </button>
                ))}
              </div>
              <div className="swap-box">
                <label>From · {network.name}</label>
                <div className="token-line">
                  <TokenControl token={pay} open={menu && pay.symbol !== BASE_TOKEN.symbol} onOpen={() => pay.symbol !== BASE_TOKEN.symbol && setMenu((value) => !value)} onPick={chooseQuote} options={network.tokens} />
                  <input
                    inputMode="decimal"
                    placeholder="0.0"
                    value={amount}
                    onChange={(event) => {
                      setAmount(event.target.value);
                      setReviewed(false);
                    }}
                    aria-label="Amount"
                  />
                </div>
                <p className="dim">
                  Available balance {formatAmount(balance, pay.symbol === BASE_TOKEN.symbol || pay.usd === 1 ? 2 : 4)}
                </p>
              </div>
              <button
                className="icon-btn flip"
                type="button"
                aria-label="Switch tokens"
                onClick={() => {
                  setPayR((value) => !value);
                  setMenu(false);
                  setReviewed(false);
                }}
              >
                <Icon name="swap" />
              </button>
              <div className="swap-box">
                <label>To · {network.name}</label>
                <div className="token-line">
                  <TokenControl token={receive} open={menu && receive.symbol !== BASE_TOKEN.symbol} onOpen={() => receive.symbol !== BASE_TOKEN.symbol && setMenu((value) => !value)} onPick={chooseQuote} options={network.tokens} />
                  <input readOnly value={output ? formatAmount(output) : "0.0"} aria-label="Estimated output" />
                </div>
              </div>
              <p className="dim">1 APRF = {formatPair(price, quote.symbol)} {quote.symbol}</p>
              <p className="dim">Price impact {impact.toFixed(2)}% · Network fee ${network.fee.toFixed(2)} · Minimum received {formatAmount(minimum)}</p>
              <div className="net-row" role="group" aria-label="Slippage tolerance">
                {["0.1", "0.5", "1"].map((value) => (
                  <button key={value} type="button" className={slippage === value ? "on" : ""} onClick={() => setSlippage(value)}>
                    {value}%
                  </button>
                ))}
              </div>
              <button className="btn solid dark" type="submit">Review swap</button>
              {reviewed && (
                <p className="ok">
                  {formatAmount(entered, 4)} {pay.symbol} → {formatAmount(output)} {receive.symbol} on {network.name}. Confirm swap sends this quote once a venue is connected.
                </p>
              )}
            </form>
            </WalletGate>
          </div>
        </div>
      </section>
    </ProductFrame>
  );
}

function TokenControl({ token, open, onOpen, onPick, options }) {
  if (token.symbol === BASE_TOKEN.symbol) {
    return (
      <strong>
        <TokenMark token={token} />
        {token.symbol}
      </strong>
    );
  }

  return (
    <div className="token-slot">
      <button className="token-btn" type="button" aria-expanded={open} aria-label="Choose token" onClick={onOpen}>
        <TokenMark token={token} />
        {token.symbol}
      </button>
      {open && (
        <div className="token-menu" role="listbox" aria-label="Tokens">
          {options.map((option) => (
            <button key={option.symbol} type="button" className={option.symbol === token.symbol ? "on" : ""} onClick={() => onPick(option.symbol)}>
              <TokenMark token={option} />
              <span>
                {option.symbol}
                <small>{option.name}</small>
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
