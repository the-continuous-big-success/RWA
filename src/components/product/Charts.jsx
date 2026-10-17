import { useMemo, useState } from "react";

export function candlesFrom(seed, count = 64, start = 0.00112) {
  let price = start;
  const rows = [];
  for (let index = 0; index < count; index += 1) {
    const wave = Math.sin(index / 6.5 + seed) * 0.000018 + Math.cos(index / 3.2 + seed) * 0.000011;
    const open = price;
    const close = Math.max(0.00045, open + wave);
    const high = Math.max(open, close) + Math.abs(wave) * 0.65 + 0.000004;
    const low = Math.max(0.0003, Math.min(open, close) - Math.abs(wave) * 0.55 - 0.000003);
    const volume = 6200 + (Math.sin(index * 0.7 + seed) + 1.4) * 9000;
    rows.push({ o: open, h: high, l: low, c: close, v: volume });
    price = close;
  }
  return rows;
}

export function seriesFrom(seed, count = 32, start = 0.00105, lift = 0.00001) {
  return candlesFrom(seed, count, start).map((candle, index) => candle.c + index * lift);
}

const STABLES = new Set(["USDT", "USDC", "DAI", "USD"]);

export function formatPair(value, symbol = "USD") {
  const abs = Math.abs(value);
  let text;
  if (abs >= 1000) text = value.toLocaleString(undefined, { maximumFractionDigits: 2 });
  else if (abs >= 1) text = value.toLocaleString(undefined, { maximumFractionDigits: 4 });
  else if (abs >= 0.01) text = value.toFixed(4);
  else if (abs >= 0.0001) text = value.toFixed(6);
  else text = value.toFixed(8);
  return STABLES.has(symbol) ? `$${text}` : text;
}

const FRAME_MINUTES = { "1m": 1, "5m": 5, "15m": 15, "1h": 60, "4h": 240, "1D": 1440 };

function hashSeed(text) {
  let hash = 2166136261;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function random(seed) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function pairCandles({ frame = "15m", quoteUsd = 1, network = "ethereum", symbol = "USDC" }) {
  const minutes = FRAME_MINUTES[frame] || 15;
  const count = frame === "1m" ? 120 : frame === "1D" ? 90 : 96;
  const roll = random(hashSeed(`${network}:${symbol}:${frame}`));
  const vol = 0.0035 * Math.sqrt(minutes / 15);
  const step = minutes * 60 * 1000;
  const end = Math.floor(Date.now() / step) * step;
  let usd = 0.1 + (hashSeed(network) % 17) / 1000;
  const rows = [];
  for (let index = 0; index < count; index += 1) {
    const shock = (roll() - 0.48) * vol * 2;
    const open = usd;
    const close = Math.max(0.02, open * Math.exp(0.00012 * Math.sqrt(minutes / 15) + shock));
    const upper = Math.max(open, close) * (1 + roll() * vol * 0.85);
    const lower = Math.min(open, close) * (1 - roll() * vol * 0.85);
    const base = 12000 + roll() * 48000;
    rows.push({
      t: end - (count - 1 - index) * step,
      o: open,
      h: upper,
      l: Math.max(0.01, lower),
      c: close,
      v: base * Math.sqrt(minutes),
    });
    usd = close;
  }
  const scale = quoteUsd > 0 ? quoteUsd : 1;
  return rows.map((candle) => ({
    t: candle.t,
    o: candle.o / scale,
    h: Math.max(candle.o, candle.c, candle.h) / scale,
    l: Math.min(candle.o, candle.c, candle.l) / scale,
    c: candle.c / scale,
    v: candle.v,
  }));
}

export function CandleChart({ candles, height = 320, volume = true, quote = "USD", frame = "15m" }) {
  const [hover, setHover] = useState(null);
  const pad = { l: 12, r: 96, t: 12, b: volume ? 72 : 28 };
  const width = 720;
  const plotH = height - pad.t - pad.b;
  const priceH = volume ? plotH * 0.78 : plotH;
  const highs = candles.map((candle) => candle.h);
  const lows = candles.map((candle) => candle.l);
  const max = Math.max(...highs);
  const min = Math.min(...lows);
  const span = max - min || 1;
  const slot = (width - pad.l - pad.r) / candles.length;
  const y = (value) => pad.t + ((max - value) / span) * priceH;
  const active = hover == null ? candles[candles.length - 1] : candles[hover];
  const change = ((candles[candles.length - 1].c - candles[0].o) / candles[0].o) * 100;
  const maxVol = Math.max(...candles.map((candle) => candle.v));

  const move = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * width;
    const index = Math.min(candles.length - 1, Math.max(0, Math.floor((x - pad.l) / slot)));
    setHover(index);
  };

  const grid = [0, 0.25, 0.5, 0.75, 1].map((step) => max - span * step);

  return (
    <div className="candle">
      <div className="candle-meta">
        <strong>{formatPair(active.c, quote)}</strong>
        <span className={change >= 0 ? "green" : "down"}>
          {change >= 0 ? "+" : ""}
          {change.toFixed(2)}%
        </span>
        <span className="dim">O {formatPair(active.o, quote)} H {formatPair(active.h, quote)} L {formatPair(active.l, quote)} C {formatPair(active.c, quote)}</span>
      </div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label="Price chart"
        onMouseMove={move}
        onMouseLeave={() => setHover(null)}
      >
        {grid.map((level) => (
          <g key={level}>
            <line x1={pad.l} x2={width - pad.r} y1={y(level)} y2={y(level)} className="grid-line" />
            <text x={width - pad.r + 8} y={y(level) + 4} className="axis">
              {formatPair(level, quote)}
            </text>
          </g>
        ))}
        {candles.map((candle, index) => {
          const up = candle.c >= candle.o;
          const x = pad.l + index * slot + slot / 2;
          const bodyW = Math.max(1, slot * 0.62);
          const body = Math.max(1, Math.abs(y(candle.o) - y(candle.c)));
          const top = Math.min(y(candle.o), y(candle.c));
          return (
            <g key={candle.t || index}>
              <line x1={x} x2={x} y1={y(candle.h)} y2={y(candle.l)} className={up ? "wick up" : "wick down"} />
              <rect x={x - bodyW / 2} y={top} width={bodyW} height={body} className={up ? "body up" : "body down"} rx="0.6" />
              {volume && (
                <rect
                  x={x - bodyW / 2}
                  y={pad.t + priceH + 8 + (1 - candle.v / maxVol) * 36}
                  width={bodyW}
                  height={(candle.v / maxVol) * 36}
                  className={up ? "vol up" : "vol down"}
                />
              )}
            </g>
          );
        })}
        {candles.filter((candle) => candle.t).length > 0 &&
          [0, 0.33, 0.66, 1].map((mark) => {
            const index = Math.min(candles.length - 1, Math.round((candles.length - 1) * mark));
            const stamp = new Date(candles[index].t);
            const label = frame === "1D"
              ? stamp.toLocaleDateString(undefined, { month: "short", day: "numeric" })
              : frame === "4h" || frame === "1h"
                ? stamp.toLocaleString(undefined, { month: "short", day: "numeric", hour: "2-digit" })
                : stamp.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
            const anchor = mark === 0 ? "start" : mark === 1 ? "end" : "middle";
            return (
              <text key={mark} x={pad.l + index * slot + slot / 2} y={height - 8} textAnchor={anchor} className="axis">
                {label}
              </text>
            );
          })}
        {hover != null && (
          <line x1={pad.l + hover * slot + slot / 2} x2={pad.l + hover * slot + slot / 2} y1={pad.t} y2={pad.t + priceH} className="cross" />
        )}
      </svg>
    </div>
  );
}

export function AreaChart({ values, height = 140, labels, format }) {
  const [hover, setHover] = useState(null);
  const width = 640;
  const pad = 16;
  const max = Math.max(...values);
  const min = Math.min(...values);
  const span = max - min || 1;
  const x = (index) => pad + (index / (values.length - 1)) * (width - pad * 2);
  const y = (value) => 12 + ((max - value) / span) * (height - 28);
  const line = values.map((value, index) => `${index === 0 ? "M" : "L"} ${x(index)} ${y(value)}`).join(" ");
  const fill = `${line} L ${x(values.length - 1)} ${height - 8} L ${x(0)} ${height - 8} Z`;
  const active = hover == null ? values.length - 1 : hover;

  return (
    <div className="area">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        onMouseMove={(event) => {
          const rect = event.currentTarget.getBoundingClientRect();
          const ratio = (event.clientX - rect.left) / rect.width;
          setHover(Math.round(ratio * (values.length - 1)));
        }}
        onMouseLeave={() => setHover(null)}
        role="img"
        aria-label="Area chart"
      >
        <path d={fill} className="area-fill" />
        <path d={line} className="area-line" />
        <circle cx={x(active)} cy={y(values[active])} r="4" className="area-dot" />
      </svg>
      <div className="area-foot">
        <span>{labels ? labels[active] : `Point ${active + 1}`}</span>
        <strong>{format ? format(values[active]) : values[active] < 2 ? `$${values[active].toFixed(6)}` : values[active].toLocaleString()}</strong>
      </div>
    </div>
  );
}

export function Sparkline({ seed = 1, up = true }) {
  const values = useMemo(() => seriesFrom(seed, 18, up ? 0.8 : 1.2, up ? 0.02 : -0.015), [seed, up]);
  const max = Math.max(...values);
  const min = Math.min(...values);
  const span = max - min || 1;
  const d = values
    .map((value, index) => `${index === 0 ? "M" : "L"} ${(index / (values.length - 1)) * 120} ${28 - ((value - min) / span) * 24}`)
    .join(" ");
  return (
    <svg className="spark" viewBox="0 0 120 32" aria-hidden="true">
      <path d={d} className={up ? "area-line" : "area-line down"} />
    </svg>
  );
}

export function Ring({ value, max = 100 }) {
  const radius = 34;
  const circ = 2 * Math.PI * radius;
  const offset = circ * (1 - value / max);
  return (
    <div className="ring" aria-label={`Score ${value} of ${max}`}>
      <svg viewBox="0 0 84 84">
        <circle cx="42" cy="42" r={radius} className="ring-track" />
        <circle cx="42" cy="42" r={radius} className="ring-value" strokeDasharray={circ} strokeDashoffset={offset} />
      </svg>
      <strong>{value}</strong>
    </div>
  );
}

export function ColumnChart({ rows }) {
  const max = Math.max(...rows.map((row) => row.value));
  return (
    <div className="vbars" role="img" aria-label="Column chart">
      {rows.map((row) => (
        <div key={row.label}>
          <span>{row.display}</span>
          <div className="vbar">
            <span style={{ height: `${(row.value / max) * 100}%` }} />
          </div>
          <em>{row.label}</em>
        </div>
      ))}
    </div>
  );
}
