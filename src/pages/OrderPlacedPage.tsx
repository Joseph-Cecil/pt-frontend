import { Link, useParams, useSearchParams } from "react-router-dom";

const OrderPlacedPage = () => {
  const { orderId } = useParams();
  const [params] = useSearchParams();
  const code = params.get("code") || orderId || "";

  return (
    <div className="mx-auto flex max-w-md flex-col items-center text-center text-ink">
        <p className="kicker">Placed</p>
        <h1 className="mt-2 font-heading text-3xl font-semibold text-balance">
          Amee! <em>We don hear you.</em>
        </h1>
        {code && (
          <p className="mt-4 font-mono text-sm">
            Your order code · {code.slice(-8).toUpperCase()}
          </p>
        )}
        <p className="mt-3 text-sm text-ink/70">
          We go ping you on WhatsApp when the shop accepts and when the rider dey come.
        </p>
        <div className="mt-8 flex flex-col gap-3">
          <Link
            to={orderId ? `/order-status/${orderId}` : "/order-status"}
            className="flex h-11 items-center justify-center rounded-[4px] border border-gold font-heading font-semibold text-gold-deep no-underline"
          >
            Track it
          </Link>
          <Link to="/" className="text-sm text-gold-deep">
            Back home
          </Link>
        </div>
    </div>
  );
};

export default OrderPlacedPage;
