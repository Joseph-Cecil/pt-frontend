// components/Footer.tsx

import { Link } from "react-router-dom";

function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="mt-16 border-t border-divider bg-paper text-ink">
      <div className="container mx-auto px-4 py-10">
        <p className="font-heading text-2xl font-semibold">
          <span className="text-ink">AgO</span>
          <span className="text-gold">Deliver</span>
        </p>
        <p className="mt-2 text-pretty text-sm text-ink/70">
          Say Ago. <em>We bring am.</em>
        </p>

        <nav
          aria-label="Footer"
          className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm"
        >
          <Link to="/manage-shop" className="text-gold-deep no-underline hover:underline">
            Become a partner
          </Link>
          <Link to="/ride-with-us" className="text-gold-deep no-underline hover:underline">
            Ride with us
          </Link>
          <Link to="/help" className="text-gold-deep no-underline hover:underline">
            Help
          </Link>
          <Link to="/terms" className="text-gold-deep no-underline hover:underline">
            Terms
          </Link>
          <Link to="/privacy" className="text-gold-deep no-underline hover:underline">
            Privacy
          </Link>
          <a href="tel:0543737012" className="text-gold-deep no-underline hover:underline">
            Call 0543737012
          </a>
        </nav>

        <p className="mt-8 text-xs text-ink/50">
          © {currentYear} AGO Deliver
        </p>
      </div>
    </footer>
  );
}

export default Footer;
