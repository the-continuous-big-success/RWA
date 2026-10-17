const transitions = {
  Draft: ["Verified"],
  Verified: ["Tokenized"],
  Tokenized: ["Active"],
  Active: ["Repaid", "Defaulted"],
  Repaid: [],
  Defaulted: []
};

export function assertTransitionPoolState(from, to) {
  if (!transitions[from]?.includes(to)) {
    throw new Error(`Invalid lifecycle transition: ${from} -> ${to}`);
  }
}
