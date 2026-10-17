import { useWallet } from "../../wallet";

export default function WalletGate({ title, detail, children }) {
  const { account, setOpen } = useWallet();
  if (account) return children;
  return (
    <div className="card wallet-gate">
      <h3>{title}</h3>
      <p className="muted">{detail}</p>
      <button className="btn solid" type="button" onClick={() => setOpen(true)}>
        Connect wallet
      </button>
    </div>
  );
}
