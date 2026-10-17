import { createContext, useContext, useState } from "react";

const WalletContext = createContext(null);

function readAccount() {
  try {
    return sessionStorage.getItem("rwa-wallet");
  } catch {
    return null;
  }
}

export function WalletProvider({ children }) {
  const [open, setOpen] = useState(false);
  const [account, setAccount] = useState(readAccount);

  const connect = (kind) => {
    const value = kind === "browser" ? "0x4C2a…91F0" : "0x91b0…7a22";
    sessionStorage.setItem("rwa-wallet", value);
    setAccount(value);
    setOpen(false);
  };

  const disconnect = () => {
    sessionStorage.removeItem("rwa-wallet");
    setAccount(null);
  };

  return (
    <WalletContext.Provider value={{ open, setOpen, account, connect, disconnect }}>
      {children}
      {open && (
        <div className="wallet-modal" role="dialog" aria-label="Connect wallet">
          <button className="wallet-backdrop" type="button" aria-label="Close" onClick={() => setOpen(false)} />
          <div className="wallet-card">
            <div className="wallet-card-top">
              <h2>Connect wallet</h2>
              <button className="icon-btn" type="button" onClick={() => setOpen(false)}>
                ×
              </button>
            </div>
            <p>Choose how this browser session should identify your wallet. Nothing is signed on-chain here.</p>
            <button className="btn solid" type="button" onClick={() => connect("reown")}>
              Reown · WalletConnect
            </button>
            <button className="btn" type="button" onClick={() => connect("browser")}>
              Browser wallet
            </button>
          </div>
        </div>
      )}
    </WalletContext.Provider>
  );
}

export function useWallet() {
  return useContext(WalletContext);
}
