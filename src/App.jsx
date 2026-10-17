import { useEffect } from "react";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import Header from "./components/Header";
import Hero from "./components/Hero";
import Products from "./components/Products";
import Markets from "./components/Markets";
import Projects from "./components/Projects";
import Advisory from "./components/Advisory";
import Close from "./components/Close";
import TradePage from "./components/product/TradePage";
import LiquidityPage from "./components/product/LiquidityPage";
import StakingPage from "./components/product/StakingPage";
import LendPage from "./components/product/LendPage";
import LaunchPage from "./components/product/LaunchPage";
import { WalletProvider } from "./wallet";

function HomePage() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <Products />
        <Markets />
        <Projects />
        <Advisory />
        <Close />
      </main>
    </>
  );
}

function ScrollTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <WalletProvider>
        <ScrollTop />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/trade" element={<TradePage />} />
          <Route path="/liquidity" element={<LiquidityPage />} />
          <Route path="/staking" element={<StakingPage />} />
          <Route path="/lend" element={<LendPage />} />
          <Route path="/launch" element={<LaunchPage />} />
        </Routes>
      </WalletProvider>
    </BrowserRouter>
  );
}
