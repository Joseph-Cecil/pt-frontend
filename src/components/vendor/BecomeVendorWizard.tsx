import { useMemo, useState } from "react";
import { toast } from "sonner";
import {
  useCreateMyRestaurant,
} from "@/api/MyRestaurantApi";

const STEPS = ["Photo", "Details", "Menu & MoMo", "Review"] as const;

const CATEGORIES = ["Chop bar", "Provisions", "Pharmacy", "Other"] as const;
const MOMO_NETWORKS = ["MTN", "Telecel", "AT"] as const;

const fieldClass =
  "mt-1 w-full min-w-0 max-w-full rounded-[20px] border border-ago-line bg-white px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ago-green";

type Props = {
  onCreated?: () => void;
};

/**
 * Screen 15 — 4-step become-a-vendor flow. Photo first; shops keep 100% of item sales.
 * Admin still verifies; this never sets verified.
 */
const BecomeVendorWizard = ({ onCreated }: Props) => {
  const { createRestaurant, isLoading } = useCreateMyRestaurant();
  const [step, setStep] = useState(0);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [areaName, setAreaName] = useState("");
  const [location, setLocation] = useState("");
  const [category, setCategory] = useState<string>(CATEGORIES[0]);
  const [prepMins, setPrepMins] = useState(20);
  const [itemName, setItemName] = useState("");
  const [itemPrice, setItemPrice] = useState("");
  const [menu, setMenu] = useState<{ name: string; price: number }[]>([]);
  const [momoNetwork, setMomoNetwork] = useState<string>(MOMO_NETWORKS[0]);
  const [momoNumber, setMomoNumber] = useState("");
  const [momoName, setMomoName] = useState("");

  const canNext = useMemo(() => {
    if (step === 0) return Boolean(imageFile);
    if (step === 1) return name.trim() && phone.trim().length >= 10 && areaName.trim() && location.trim();
    if (step === 2) return menu.length > 0 && momoNumber.trim().length >= 10 && momoName.trim();
    return true;
  }, [step, imageFile, name, phone, areaName, location, menu, momoNumber, momoName]);

  const addItem = () => {
    const price = Number(itemPrice);
    if (!itemName.trim() || !Number.isFinite(price) || price <= 0) {
      toast.error("Add a name and price");
      return;
    }
    setMenu((m) => [...m, { name: itemName.trim(), price }]);
    setItemName("");
    setItemPrice("");
  };

  const submit = () => {
    if (!imageFile) return;
    const fd = new FormData();
    fd.append("restaurantName", name.trim());
    fd.append("phoneNumber", phone.trim());
    fd.append("areaName", areaName.trim());
    fd.append("location", location.trim());
    fd.append("estimateDeliveryTime", String(prepMins));
    fd.append("prepTimeMinutes", String(prepMins));
    fd.append("category", category);
    fd.append("cuisines[0]", category);
    menu.forEach((item, i) => {
      fd.append(`menuItems[${i}][name]`, item.name);
      fd.append(`menuItems[${i}][price]`, String(item.price));
    });
    fd.append(
      "momoPayout",
      JSON.stringify({
        network: momoNetwork,
        number: momoNumber.trim(),
        accountName: momoName.trim(),
      })
    );
    fd.append("imageFile", imageFile);
    createRestaurant(fd, {
      onSuccess: () => {
        toast.success("Shop submitted — we verify before you go live");
        onCreated?.();
      },
    });
  };

  return (
    <div className="mx-auto w-full max-w-lg overflow-x-hidden bg-white px-4 py-8 text-ago-ink">
      <p className="kicker">Become a partner</p>
      <h1 className="mt-2 font-heading text-3xl font-semibold text-balance">
        Open your shop on Ago
      </h1>
      <p className="mt-2 text-sm text-ago-muted">
        Customers pay for items; Ago sends that money to your MoMo per order. Delivery fees go to
        the rider. Ago’s cut is a <strong className="text-ago-ink">weekly fee</strong> set by admin.
        If it goes unpaid, an admin may deactivate your shop. New shops stay hidden until admin
        verifies them.
      </p>

      <ol className="mt-6 flex gap-2 text-xs">
        {STEPS.map((label, i) => (
          <li
            key={label}
            className={`min-w-0 flex-1 border-b-2 pb-2 text-center ${
              i === step ? "border-ago-green text-ago-green-deep" : "border-ago-line text-ago-muted"
            }`}
          >
            <span className="block truncate">{label}</span>
          </li>
        ))}
      </ol>

      <div className="mt-8 min-w-0 space-y-4">
        {step === 0 && (
          <>
            <p className="text-sm">Shop photo first — customers judge by the plate.</p>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="block w-full max-w-full text-base"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                setImageFile(f);
                setPreview(URL.createObjectURL(f));
              }}
            />
            {preview ? (
              <div className="plate mt-3 max-h-48 overflow-hidden">
                <img src={preview} alt="Shop preview" className="max-h-48 w-full object-cover" />
              </div>
            ) : (
              <div className="plate mt-3 flex h-36 items-center justify-center bg-ago-sand text-sm text-ago-muted">
                Drop a shopfront photo
              </div>
            )}
          </>
        )}

        {step === 1 && (
          <>
            <label className="block min-w-0 text-sm">
              Shop name
              <input
                className={fieldClass}
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </label>
            <label className="block min-w-0 text-sm">
              WhatsApp / phone
              <input
                className={fieldClass}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="024…"
                inputMode="tel"
              />
            </label>
            <label className="block min-w-0 text-sm">
              Neighbourhood
              <input
                className={fieldClass}
                value={areaName}
                onChange={(e) => setAreaName(e.target.value)}
                placeholder="Madina"
              />
            </label>
            <label className="block min-w-0 text-sm">
              Landmark / location
              <input
                className={fieldClass}
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </label>
            <fieldset className="min-w-0">
              <legend className="text-sm">Category</legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {CATEGORIES.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCategory(c)}
                    className={`rounded-xl border px-3 py-2 text-sm ${
                      category === c
                        ? "border-ago-green text-ago-green-deep"
                        : "border-ago-line text-ago-muted"
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </fieldset>
            <label className="block min-w-0 text-sm">
              Typical prep (minutes)
              <input
                type="number"
                min={5}
                className={fieldClass}
                value={prepMins}
                onChange={(e) => setPrepMins(Number(e.target.value) || 20)}
              />
            </label>
          </>
        )}

        {step === 2 && (
          <>
            <p className="text-sm font-heading font-semibold">First menu items</p>
            <div className="space-y-2">
              <label className="block min-w-0 text-sm">
                Item name
                <input
                  className={fieldClass}
                  placeholder="e.g. Waakye"
                  value={itemName}
                  onChange={(e) => setItemName(e.target.value)}
                />
              </label>
              <div className="flex min-w-0 items-end gap-2">
                <label className="block min-w-0 flex-1 text-sm">
                  Price (₵)
                  <input
                    className={fieldClass}
                    placeholder="10.00"
                    value={itemPrice}
                    onChange={(e) => setItemPrice(e.target.value)}
                    inputMode="decimal"
                  />
                </label>
                <button
                  type="button"
                  onClick={addItem}
                  className="mb-0 shrink-0 inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-ago-green px-4 text-sm font-bold text-white transition-[transform,background-color] hover:bg-ago-green-deep active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Add
                </button>
              </div>
            </div>
            <ul className="divide-y divide-ago-line border-t border-ago-line">
              {menu.map((m, i) => (
                <li key={`${m.name}-${i}`} className="flex justify-between py-2 text-sm">
                  <span className="min-w-0 truncate pr-2">{m.name}</span>
                  <span className="shrink-0 tabular-nums">₵{m.price.toFixed(2)}</span>
                </li>
              ))}
            </ul>

            <div className="space-y-3 border-t border-ago-line pt-4">
              <div>
                <p className="font-heading text-sm font-semibold">MoMo payout</p>
                <p className="mt-1 text-xs leading-relaxed text-ago-muted">
                  This is <strong>your</strong> mobile money wallet — not for customers to pay you
                  at checkout. Ago sends each order’s item total here (no commission skim). Delivery
                  fees never go into this wallet; they go to the rider. Your weekly platform fee is
                  separate — an admin activates or deactivates your shop; nothing happens
                  automatically.
                </p>
              </div>
              <fieldset className="min-w-0">
                <legend className="text-sm">Network</legend>
                <div className="mt-2 flex flex-wrap gap-2">
                  {MOMO_NETWORKS.map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setMomoNetwork(n)}
                      className={`rounded-xl border px-3 py-2 text-sm ${
                        momoNetwork === n
                          ? "border-ago-green text-ago-green-deep"
                          : "border-ago-line text-ago-muted"
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </fieldset>
              <label className="block min-w-0 text-sm">
                MoMo number
                <input
                  className={fieldClass}
                  placeholder="024…"
                  value={momoNumber}
                  onChange={(e) => setMomoNumber(e.target.value)}
                  inputMode="tel"
                />
              </label>
              <label className="block min-w-0 text-sm">
                Account name on MoMo
                <input
                  className={fieldClass}
                  placeholder="As registered with the network"
                  value={momoName}
                  onChange={(e) => setMomoName(e.target.value)}
                />
              </label>
            </div>
          </>
        )}

        {step === 3 && (
          <div className="space-y-3 text-sm">
            <p>
              <strong>{name}</strong> · {areaName} · {category}
            </p>
            <p>
              {menu.length} menu items · Payout {momoNetwork} {momoNumber} ({momoName})
            </p>
            <p className="rounded-[20px] border border-ago-green/40 bg-white px-3 py-3 text-ago-muted">
              You receive <strong>100%</strong> of item sales on your MoMo (per order). Delivery fee
              goes to the rider. Ago charges a <strong>weekly platform fee</strong> set by admin.
              Non-payment is handled by an admin (deactivate / activate) — not automatic. After you
              submit, an admin must <strong>verify</strong> the shop before customers can see it.
            </p>
          </div>
        )}
      </div>

      <div className="mt-8 flex gap-3">
        {step > 0 && (
          <button
            type="button"
            onClick={() => setStep((s) => s - 1)}
            className="flex-1 inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-ago-sand px-4 text-sm font-bold text-ago-ink transition-[transform,background-color] hover:bg-ago-green-tint active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50"
          >
            Back
          </button>
        )}
        {step < 3 ? (
          <button
            type="button"
            disabled={!canNext}
            onClick={() => setStep((s) => s + 1)}
            className="flex-1 inline-flex min-h-12 items-center justify-center gap-1.5 rounded-xl bg-ago-green px-5 text-[15px] font-bold text-white transition-[transform,background-color] hover:bg-ago-green-deep active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50"
          >
            Continue
          </button>
        ) : (
          <button
            type="button"
            disabled={isLoading}
            onClick={submit}
            className="flex-1 inline-flex min-h-12 items-center justify-center gap-1.5 rounded-xl bg-ago-green px-5 text-[15px] font-bold text-white transition-[transform,background-color] hover:bg-ago-green-deep active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isLoading ? "Submitting…" : "Submit for review"}
          </button>
        )}
      </div>
    </div>
  );
};

export default BecomeVendorWizard;
