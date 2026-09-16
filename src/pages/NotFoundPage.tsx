import { Link, useNavigate } from "react-router-dom";

const NotFoundPage = () => {
  const navigate = useNavigate();
  return (
    <div className="flex min-h-[70vh] items-center justify-center bg-paper px-4 py-16 text-ink">
      <div className="w-full max-w-xl text-center">
        <p className="kicker">404</p>
        <h1 className="mt-3 font-heading text-3xl font-semibold text-balance sm:text-4xl">
          You call Ago, <em>but nobody dey here.</em>
        </h1>
        <p className="mx-auto mt-3 max-w-md text-pretty text-sm text-ink/70">
          The link may be broken or the page moved. Head home, or message us on WhatsApp if you dey offline and need help.
        </p>
        <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row">
          <Link
            to="/"
            className="inline-flex h-11 items-center justify-center rounded-[4px] border border-gold px-5 font-heading font-semibold text-gold-deep no-underline"
          >
            Go home
          </Link>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex h-11 items-center justify-center rounded-[4px] border border-divider px-5 font-heading"
          >
            Go back
          </button>
          <a
            href="https://wa.me/233543737012?text=Ago%20—%20I%20need%20help%20(low%20data)"
            className="inline-flex h-11 items-center justify-center rounded-[4px] border border-divider px-5 font-heading text-ink no-underline"
          >
            WhatsApp (low data)
          </a>
        </div>
        <div className="mt-10 flex flex-wrap justify-center gap-x-4 gap-y-2 text-sm">
          <Link to="/search/areaName" className="text-gold-deep">
            Find shops
          </Link>
          <Link to="/make-request" className="text-gold-deep">
            Send a rider
          </Link>
          <Link to="/order-status" className="text-gold-deep">
            Track orders
          </Link>
          <Link to="/help" className="text-gold-deep">
            Help
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFoundPage;
