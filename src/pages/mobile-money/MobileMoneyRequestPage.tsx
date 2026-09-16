import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useAuth } from "@/auth/AuthProvider";
import { useCreateMobileMoneyRequest } from "@/api/MyUserApi";
import { apiFetch } from "@/api/apiFetch";

const NETWORKS = ["MTN", "Telecel", "AT"] as const;
const QUICK = [100, 200, 500, 1000];
const inputClass =
  "mt-1 h-11 w-full rounded-[4px] border border-divider bg-white px-3 text-ink outline-none focus-visible:ring-2 focus-visible:ring-gold";

const MobileMoneyRequestPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated, isInitialized } = useAuth();
  const { createRequest } = useCreateMobileMoneyRequest();

  const [type, setType] = useState<"deposit" | "withdraw">("withdraw");
  const [network, setNetwork] = useState<(typeof NETWORKS)[number]>("MTN");
  const [amount, setAmount] = useState("");
  const [phoneNumber, setPhoneNumber] = useState(user?.phoneNumber || "");
  const [customerName, setCustomerName] = useState(user?.name || "");
  const [notes, setNotes] = useState("");
  const [fee, setFee] = useState(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isInitialized) return;
    if (!isAuthenticated) {
      const returnTo = location.pathname + location.search;
      navigate(`/login?returnTo=${encodeURIComponent(returnTo)}`);
    }
  }, [isInitialized, isAuthenticated, navigate, location]);

  useEffect(() => {
    const n = Number(amount);
    if (!n) {
      setFee(0);
      return;
    }
    let cancelled = false;
    apiFetch(`/api/mobile-money/quote?amount=${encodeURIComponent(String(n))}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((body) => {
        if (!cancelled && body) setFee(Number(body.feeGhs) || 0);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [amount]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !/^0\d{9}$/.test(phoneNumber) || Number(amount) <= 0) {
      toast.error("Name, a Ghana number starting with 0, and an amount are required");
      return;
    }
    setLoading(true);
    try {
      await createRequest({
        type,
        network,
        amount: Number(amount),
        notes,
        phoneNumber,
        customerName,
      });
      toast.success("Request sent");
      navigate("/mobile-money/status");
    } catch {
      toast.error("Could not submit. Try again.");
    } finally {
      setLoading(false);
    }
  };

  if (!isInitialized || !isAuthenticated) return null;

  return (
    <div className="mx-auto max-w-xl text-ink">
        <p className="kicker">Mobile money</p>
        <h1 className="font-heading text-3xl font-semibold text-balance">
          {type === "withdraw" ? "Cash out at your door" : "Agent go collect the cash"}
        </h1>
        <p className="mt-2 text-sm text-ink/70">
          {type === "withdraw"
            ? "Agent comes with the cash. You confirm the MoMo on your phone."
            : "Agent takes cash from you and sends it to the number."}{" "}
          Usually under 30 minutes in North Accra.
        </p>

        <form onSubmit={submit} className="mt-6 space-y-5">
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                ["withdraw", "Cash out"],
                ["deposit", "Cash in"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setType(id)}
                className={`h-11 rounded-[4px] border font-heading font-semibold ${
                  type === id ? "border-gold text-gold-deep" : "border-divider text-ink/70"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div>
            <p className="text-sm">Network</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {NETWORKS.map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setNetwork(n)}
                  className={`chip ${network === n ? "border-gold text-gold-deep" : ""}`}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>

          <label className="block text-sm">
            Amount (₵)
            <input
              value={amount}
              onChange={(e) => setAmount(e.target.value.replace(/[^\d.]/g, ""))}
              className={inputClass}
              inputMode="decimal"
            />
            <div className="mt-2 flex flex-wrap gap-2">
              {QUICK.map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setAmount(String(n))}
                  className={`rounded-[4px] border px-3 py-1.5 text-sm ${
                    Number(amount) === n ? "border-gold text-gold-deep" : "border-divider"
                  }`}
                >
                  ₵{n}
                </button>
              ))}
            </div>
          </label>

          <div className="rounded-[4px] border border-divider bg-white p-4 text-sm">
            <div className="flex justify-between">
              <span>Amount</span>
              <span className="tabular-nums">₵{Number(amount || 0).toFixed(2)}</span>
            </div>
            <div className="mt-1 flex justify-between">
              <span>Agent fee</span>
              <span className="tabular-nums text-gold-deep">₵{fee.toFixed(2)}</span>
            </div>
          </div>

          <label className="block text-sm">
            Name
            <input value={customerName} onChange={(e) => setCustomerName(e.target.value)} className={inputClass} />
          </label>
          <label className="block text-sm">
            WhatsApp / MoMo number
            <input
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              className={inputClass}
              inputMode="tel"
            />
          </label>
          <label className="block text-sm">
            Note (optional)
            <input value={notes} onChange={(e) => setNotes(e.target.value)} className={inputClass} />
          </label>

          <button
            type="submit"
            disabled={loading}
            className="flex h-11 w-full items-center justify-center rounded-[4px] border border-gold font-heading font-semibold text-gold-deep disabled:opacity-50"
          >
            {loading ? "Sending…" : "Request agent"}
          </button>
        </form>
    </div>
  );
};

export default MobileMoneyRequestPage;
