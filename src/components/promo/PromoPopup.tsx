import { useEffect, useState } from "react";
import { useQuery } from "react-query";
import { apiFetch } from "@/api/apiFetch";
import { didLandOnHome } from "@/lib/landing";
import type { BannerPromo } from "./PromoBannerCard";
import PromoModal from "./PromoModal";

const OPEN_DELAY_MS = 800;

/** Lives as long as the page load: a reload resets it, in-app navigation doesn't. */
let shownThisPageLoad = false;

const fetchBannerPromo = async () => {
  const res = await apiFetch("/api/promos/banner");
  if (!res.ok) throw new Error("Failed to load promo banner");
  return ((await res.json()) as { promo: BannerPromo | null }).promo;
};

/** `hold` keeps the popup waiting while another dialog is open. */
const PromoPopup = ({ hold = false }: { hold?: boolean }) => {
  const [open, setOpen] = useState(false);
  const { data: promo } = useQuery("promoBanner", fetchBannerPromo, {
    enabled: didLandOnHome() && !shownThisPageLoad,
    staleTime: 5 * 60 * 1000,
    retry: 0,
    refetchOnWindowFocus: false,
  });

  useEffect(() => {
    if (!promo || hold || !didLandOnHome() || shownThisPageLoad) return;
    const timer = window.setTimeout(() => {
      if (window.location.pathname !== "/") return;
      shownThisPageLoad = true;
      setOpen(true);
    }, OPEN_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [promo, hold]);

  // Leaving before the popup opened uses up this page load's turn, so it can't
  // appear on the way back. StrictMode's remount stays on "/" and is ignored.
  useEffect(
    () => () => {
      if (window.location.pathname !== "/") shownThisPageLoad = true;
    },
    []
  );

  if (!open || !promo) return null;
  return <PromoModal promo={promo} onClose={() => setOpen(false)} />;
};

export default PromoPopup;
