import { useEffect } from "react";
import { NavLink } from "react-router-dom";
import { productLinks } from "../../data";
import { useWallet } from "../../wallet";
import Icon from "./Icons";

export function Mark() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <path fill="#3b82f6" d="M4 20c7-1 10-8 12-16 2.4 8 6 12 12 14-6.2 1.4-10 5-12 12-2.2-6.2-6.2-9-12-10Z" />
    </svg>
  );
}

export function PageTitle({ title }) {
  useEffect(() => {
    const previous = document.title;
    document.title = title;
    return () => {
      document.title = previous;
    };
  }, [title]);
  return null;
}

export default function ProductNav({ dusk, onToggle }) {
  const { account, setOpen, disconnect } = useWallet();

  return (
    <header className="pnav">
      <div className="pnav-inner">
        <NavLink className="brand" to="/">
          <Mark />
          RWA
        </NavLink>
        <nav className="pnav-links" aria-label="Products">
          {productLinks.map((item) => (
            <NavLink key={item.to} to={item.to}>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="pnav-actions">
          {account ? (
            <button className="btn solid dark" type="button" onClick={disconnect}>
              {account}
            </button>
          ) : (
            <button className="btn solid dark" type="button" onClick={() => setOpen(true)}>
              Connect Wallet
            </button>
          )}
          <button className="icon-btn" type="button" aria-pressed={dusk} aria-label="Toggle surface tone" onClick={onToggle}>
            <Icon name={dusk ? "moon" : "sun"} />
          </button>
        </div>
      </div>
    </header>
  );
}
