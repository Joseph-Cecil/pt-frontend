import { useEffect, useId } from "react";
import { createPortal } from "react-dom";
import { useFocusTrap } from "@/hooks/useFocusTrap";
import PromoBannerCard, { type BannerPromo } from "./PromoBannerCard";

const fireConfetti = async (isCancelled: () => boolean) => {
  const confetti = (await import("canvas-confetti")).default;
  if (isCancelled()) return;
  const cannon = {
    particleCount: 60,
    spread: 65,
    startVelocity: 48,
    ticks: 110,
    colors: ["#0E7C4A", "#FFC93C", "#FFFFFF", "#E63946"],
    zIndex: 90,
    disableForReducedMotion: true,
  };
  void confetti({ ...cannon, angle: 60, origin: { x: 0, y: 0.75 } });
  void confetti({ ...cannon, angle: 120, origin: { x: 1, y: 0.75 } });
};

/** The popup itself. Mount it to open; it knows nothing about when to show. */
const PromoModal = ({
  promo,
  onClose,
  preview,
}: {
  promo: BannerPromo;
  onClose: () => void;
  preview?: boolean;
}) => {
  const headlineId = useId();
  const panelRef = useFocusTrap<HTMLDivElement>(true, onClose);

  useEffect(() => {
    let cancelled = false;
    fireConfetti(() => cancelled).catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    const { overflow, paddingRight } = root.style;
    const scrollbar = window.innerWidth - root.clientWidth;
    root.style.overflow = "hidden";
    if (scrollbar > 0) root.style.paddingRight = `${scrollbar}px`;
    return () => {
      root.style.overflow = overflow;
      root.style.paddingRight = paddingRight;
    };
  }, []);

  return createPortal(
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/50 p-4 motion-safe:animate-in motion-safe:fade-in motion-safe:duration-200"
      role="presentation"
      onClick={onClose}
    >
      <div
        ref={panelRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby={headlineId}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[440px] motion-safe:animate-in motion-safe:zoom-in-90 motion-safe:duration-200"
      >
        <PromoBannerCard promo={promo} onClose={onClose} preview={preview} headlineId={headlineId} />
      </div>
    </div>,
    document.body
  );
};

export default PromoModal;
