import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Banknote } from "lucide-react";
import { useAuth } from "@/auth/AuthProvider";
import { useCreateMobileMoneyRequest } from "@/api/MyUserApi";
import { apiFetch } from "@/api/apiFetch";
import { Chip, CostSummary, OptionCard, ServiceShell, Step } from "@/components/service/ServiceUi";
import { fieldClass, labelClass, redButtonClass } from "@/lib/formStyles";
import { cn } from "@/lib/utils";

const NETWORKS = ["MTN", "Telecel", "AT"] as const;
const QUICK = [100, 200, 500, 1000];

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

  const phoneLooksWrong = phoneNumber !== "" && !/^0\d{9}$/.test(phoneNumber);

  // Inline on phones; sticky beside the form on lg+.
  const costSummary = (
    <CostSummary
      title="What it costs"
      rows={[
        [type === "withdraw" ? "Cash out" : "Cash in", `₵${Number(amount || 0).toFixed(2)}`],
        ["Agent fee", `₵${fee.toFixed(2)}`],
      ]}
    />
  );

  return (
    <ServiceShell
      aside={costSummary}
      kicker="MoMo to your door"
      title={type === "withdraw" ? "Cash out" : "Agent go"}
      highlight={type === "withdraw" ? "at your door." : "collect the cash."}
      intro={
        <>
          {type === "withdraw"
            ? "Agent comes with the cash. You confirm the MoMo on your phone."
            : "Agent takes cash from you and sends it to the number."}{" "}
          Usually under 30 minutes in North Accra.
        </>
      }
      image="/home/services/momo.webp"
      icon={Banknote}
    >
      <form onSubmit={submit} className="mt-5 space-y-4">
        <Step n={1} title="What do you need?">
          <div className="grid grid-cols-2 gap-2.5">
            <OptionCard
              selected={type === "withdraw"}
              onClick={() => setType("withdraw")}
              title="Cash out"
              sub="Agent brings cash, you send MoMo"
            />
            <OptionCard
              selected={type === "deposit"}
              onClick={() => setType("deposit")}
              title="Cash in"
              sub="You give cash, agent sends MoMo"
            />
          </div>
        </Step>

        <Step n={2} title="Network">
          <div className="flex flex-wrap gap-2">
            {NETWORKS.map((n) => (
              <Chip key={n} selected={network === n} onClick={() => setNetwork(n)}>
                {n}
              </Chip>
            ))}
          </div>
        </Step>

        <Step n={3} title="How much?">
          <div className="flex flex-wrap gap-2">
            {QUICK.map((n) => (
              <Chip key={n} selected={Number(amount) === n} onClick={() => setAmount(String(n))}>
                ₵{n}
              </Chip>
            ))}
          </div>
          <label className={cn(labelClass, "mt-4")}>
            Amount (₵)
            <div className="relative">
              <span className="pointer-events-none absolute left-4 top-1/2 mt-1 -translate-y-1/2 font-bold text-ago-muted">
                ₵
              </span>
              <input
                value={amount}
                onChange={(e) => setAmount(e.target.value.replace(/[^\d.]/g, ""))}
                className={cn(fieldClass, "pl-8 font-bold tabular-nums")}
                inputMode="decimal"
                placeholder="0"
              />
            </div>
          </label>
        </Step>

        <div className="lg:hidden">{costSummary}</div>

        <Step n={4} title="Your details">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className={labelClass}>
              Name
              <input
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className={fieldClass}
                autoComplete="name"
              />
            </label>
            <label className={labelClass}>
              WhatsApp / MoMo number
              <input
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                className={cn(fieldClass, "tabular-nums", phoneLooksWrong && "border-ago-red")}
                inputMode="tel"
                autoComplete="tel"
                placeholder="024 512 8890"
                aria-invalid={phoneLooksWrong}
                aria-describedby="momo-phone-hint"
              />
              <span
                id="momo-phone-hint"
                className={cn(
                  "mt-1.5 block text-sm font-medium",
                  phoneLooksWrong ? "font-bold text-ago-red-deep" : "text-ago-muted"
                )}
              >
                10 digits, starting with 0.
              </span>
            </label>
            <label className={cn(labelClass, "sm:col-span-2")}>
              Note <span className="font-medium text-ago-muted">(optional)</span>
              <input
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className={fieldClass}
                placeholder="Landmark, or best time to come"
              />
            </label>
          </div>
        </Step>

        <button type="submit" disabled={loading} className={redButtonClass}>
          {loading ? "Sending…" : "Request agent"}
        </button>
      </form>
    </ServiceShell>
  );
};

export default MobileMoneyRequestPage;
