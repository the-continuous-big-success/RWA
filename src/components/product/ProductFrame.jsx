import { useState } from "react";
import ProductNav from "./ProductNav";
import ProductFooter from "./ProductFooter";

export default function ProductFrame({ children }) {
  const [dusk, setDusk] = useState(false);
  return (
    <div className={dusk ? "shell dusk" : "shell"}>
      <ProductNav dusk={dusk} onToggle={() => setDusk((value) => !value)} />
      <main>{children}</main>
      <ProductFooter />
    </div>
  );
}
