import { Link, useSearchParams } from "react-router-dom";
import { ChevronRight, ClipboardList, FileText, LifeBuoy, MessageCircle, Receipt, ShieldCheck, type LucideIcon } from "lucide-react";
import { ServiceShell } from "@/components/service/ServiceUi";
import { redButtonClass } from "@/lib/formStyles";
import { cn } from "@/lib/utils";

const SUPPORT_WA = "https://wa.me/233543737012";

const LINKS: { to: string; label: string; icon: LucideIcon }[] = [
  { to: "/order-status", label: "Track my orders", icon: ClipboardList },
  { to: "/on-whatsapp", label: "Order on WhatsApp", icon: MessageCircle },
  { to: "/terms", label: "Terms, in plain words", icon: FileText },
  { to: "/privacy", label: "Privacy", icon: ShieldCheck },
];

const HelpPage = () => {
  const [params] = useSearchParams();
  const orderId = params.get("orderId") || params.get("order");
  const text = orderId
    ? `Ago help — order ${orderId}`
    : "Ago help — I need assistance";

  return (
    <ServiceShell
      kicker="Help"
      title="Talk to a"
      highlight="human."
      intro="WhatsApp is fastest. If you have an order open, we attach the code so we no go ask twice."
      icon={LifeBuoy}
    >
      <section className="mt-5 rounded-[22px] border border-ago-line p-5 lg:p-6">
        {orderId && (
          <p className="mb-4 flex items-center gap-2 rounded-2xl bg-ago-sun-tint px-4 py-3 text-[15px]">
            <Receipt className="size-4 shrink-0 text-ago-sun-deep" aria-hidden />
            About order <span className="font-mono font-bold">{orderId}</span>
          </p>
        )}
        <a
          href={`${SUPPORT_WA}?text=${encodeURIComponent(text)}`}
          className={cn(redButtonClass, "gap-2 no-underline hover:text-white")}
        >
          <MessageCircle className="size-5" aria-hidden />
          WhatsApp 0543 737 012
        </a>
        <p className="mt-3 text-center text-sm text-ago-muted">
          Or call{" "}
          <a href="tel:0543737012" className="font-bold text-ago-green no-underline hover:text-ago-green-deep">
            0543 737 012
          </a>
        </p>
      </section>

      <nav aria-label="Help topics" className="mt-5 overflow-hidden rounded-[22px] border border-ago-line">
        {LINKS.map(({ to, label, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            className="flex items-center gap-3 border-b border-ago-line px-4 py-3 font-bold text-ago-ink no-underline transition-colors last:border-b-0 hover:bg-ago-sand hover:text-ago-ink"
          >
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-ago-green-tint text-ago-green-deep">
              <Icon className="size-5" aria-hidden />
            </span>
            <span className="flex-1">{label}</span>
            <ChevronRight className="size-5 text-ago-muted" aria-hidden />
          </Link>
        ))}
      </nav>
    </ServiceShell>
  );
};

export default HelpPage;
