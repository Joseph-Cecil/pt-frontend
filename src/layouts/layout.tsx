import Footer from "@/components/Footer";
import Header from "@/components/Header";
import React from "react";

type Props = {
  children: React.ReactNode;
  showHero?: boolean;
};

const Layout = ({ children, showHero = false }: Props) => {
  return (
    <div className="flex flex-col min-h-screen">
      <AppTour />
      <Header />
      {/* {showHero && <Hero />} */}
      <div className="container mx-auto flex-1 py-10">{children}</div>
      <Footer />
    </div>
  );
};

export default Layout;

function AppTour() {
  const [visible, setVisible] = React.useState(false);
  React.useEffect(() => {
    const key = "pt_app_tour_seen";
    const seen = localStorage.getItem(key);
    if (!seen) {
      setTimeout(() => setVisible(true), 800);
      localStorage.setItem(key, "1");
    }
  }, []);
  if (!visible) return null;
  return (
    <div className="fixed inset-0 z-[1000] pointer-events-none">
      <div className="absolute top-4 right-4 bg-black/80 text-white rounded-lg p-4 shadow-lg max-w-xs pointer-events-auto">
        <p className="font-semibold">Welcome to Palas Town</p>
        <p className="text-sm text-gray-200 mt-1">Order food, request mobile money, and track everything live.</p>
        <button className="mt-3 text-xs bg-white text-black px-3 py-1 rounded" onClick={() => setVisible(false)}>Got it</button>
      </div>
    </div>
  );
}
