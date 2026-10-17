import { NavLink } from "react-router-dom";
import { productLinks, ticker } from "../data";

export default function Header() {
  const loop = [...ticker, ...ticker];

  return (
    <header className="site-header">
      <div className="ticker" aria-hidden="true">
        <div className="ticker-track">
          {loop.map((item, index) => (
            <span key={`${item}-${index}`}>
              <i />
              {item}
            </span>
          ))}
        </div>
      </div>

      <div className="nav wrap">
        <a className="logo" href="#platform">
          <span className="logo-mark">
            RWA<i />
          </span>
          <span className="logo-sub"></span>
        </a>
        <nav className="product-links" aria-label="Products">
          {productLinks.map((item) => (
            <NavLink key={item.to} to={item.to}>
              {item.label}
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  );
}
