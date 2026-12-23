// components/Footer.tsx

import { Link } from "react-router-dom";
import Logo from "./Logo";
import { PAGE_FRAME } from "@/components/layout/PageContainer";
import { cn } from "@/lib/utils";

const COLUMNS = [
  {
    title: "Order",
    links: [
      { to: "/search/areaName", label: "Shops" },
      { to: "/make-request", label: "Send a rider" },
      { to: "/on-whatsapp", label: "Order on WhatsApp" },
    ],
  },
  {
    title: "Join us",
    links: [
      { to: "/manage-shop", label: "Sell on Ago" },
      { to: "/ride-with-us", label: "Ride with us" },
    ],
  },
  {
    title: "Help",
    links: [
      { to: "/reviews", label: "Reviews" },
      { to: "/help", label: "Help centre" },
      { to: "/terms", label: "Terms" },
      { to: "/privacy", label: "Privacy" },
    ],
  },
];

function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="mt-16 bg-ago-ink font-friendly text-white">
      <div className={cn(PAGE_FRAME, "py-12")}>
        <div className="flex flex-wrap justify-between gap-x-16 gap-y-10">
          <div className="max-w-[22rem]">
            <Logo tone="dark" className="text-[32px]" />
            <p className="mt-3 text-pretty text-[15px] leading-relaxed text-white/80">
              Anything from anyone in Accra.{" "}
              <span className="text-ago-sun">Ugo Deliver, Yeah, AgoDeliver.</span>
            </p>
            <a
              href="tel:0543737012"
              className="mt-5 inline-flex h-11 items-center rounded-full bg-ago-sun px-5 text-[15px] font-bold text-ago-ink no-underline transition-transform hover:text-ago-ink active:scale-[0.96]"
            >
              Call 0543737012
            </a>
          </div>

          <nav aria-label="Footer" className="flex flex-wrap gap-x-16 gap-y-8">
            {COLUMNS.map((col) => (
              <div key={col.title} className="flex flex-col gap-1">
                <p className="mb-1 text-xs font-bold uppercase tracking-[0.08em] text-ago-sun">
                  {col.title}
                </p>
                {col.links.map((link) => (
                  <Link
                    key={link.to}
                    to={link.to}
                    className="py-1 text-[15px] text-white no-underline hover:text-ago-sun"
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            ))}
          </nav>
        </div>

        <p className="mt-10 border-t border-white/15 pt-6 text-xs text-white/60">
          © {currentYear} AGO Deliver
        </p>
      </div>
    </footer>
  );
}

export default Footer;
