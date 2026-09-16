// src/components/Logo.jsx
import { Link } from "react-router-dom";

const Logo = () => {
  return (
    <Link
      to="/"
      className="inline-flex items-center font-heading text-3xl font-semibold tracking-tight no-underline"
      aria-label="AGO Deliver homepage"
    >
      <span className="text-ink">AgO</span>
      <span className="text-gold">Deliver</span>
    </Link>
  );
};

export default Logo;
