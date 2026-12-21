import { Link, useNavigate } from "react-router-dom";
import { MessageCircle } from "lucide-react";
import { outlineButtonClass, redButtonClass } from "@/lib/formStyles";
import { cn } from "@/lib/utils";

const QUICK_LINKS = [
  { to: "/search/areaName", label: "Find shops" },
  { to: "/make-request", label: "Send a rider" },
  { to: "/order-status", label: "Track orders" },
  { to: "/help", label: "Help" },
];

const NotFoundPage = () => {
  const navigate = useNavigate();
  return (
    <div className="flex w-full flex-1 items-center justify-center bg-white px-4 py-12 font-friendly text-ago-ink">
      <div className="w-full max-w-xl">
        <section className="rounded-[28px] bg-ago-green px-5 py-10 text-center text-white sm:px-8">
          <p className="font-display text-[88px] font-extrabold leading-none tracking-[-0.05em] text-ago-sun sm:text-[120px]">
            404
          </p>
          <h1 className="mt-3 text-balance font-display text-[30px] font-extrabold leading-[1.05] tracking-[-0.03em] sm:text-4xl">
            You call Ago, <span className="text-ago-sun">but nobody dey here.</span>
          </h1>
          <p className="mx-auto mt-3 max-w-md text-pretty text-[15px]">
            The link may be broken or the page moved. Head home, or message us on WhatsApp if you dey
            offline and need help.
          </p>
        </section>

        <div className="mt-5 grid gap-2 sm:grid-cols-3">
          <Link to="/" className={cn(redButtonClass, "no-underline hover:text-white")}>
            Go home
          </Link>
          <button type="button" onClick={() => navigate(-1)} className={outlineButtonClass}>
            Go back
          </button>
          <a
            href="https://wa.me/233543737012?text=Ago%20—%20I%20need%20help%20(low%20data)"
            className="flex h-12 items-center justify-center gap-1.5 rounded-xl bg-ago-green-tint text-[15px] font-bold text-ago-green-deep no-underline hover:bg-ago-green hover:text-white"
          >
            <MessageCircle className="size-4" aria-hidden />
            WhatsApp
          </a>
        </div>

        <nav aria-label="Popular pages" className="mt-6 flex flex-wrap justify-center gap-2">
          {QUICK_LINKS.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className="inline-flex h-10 items-center rounded-full bg-ago-sand px-4 text-sm font-bold text-ago-ink no-underline hover:bg-ago-green-tint hover:text-ago-ink"
            >
              {l.label}
            </Link>
          ))}
        </nav>
      </div>
    </div>
  );
};

export default NotFoundPage;
