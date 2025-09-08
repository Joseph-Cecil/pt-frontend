import React from "react";

type Step = {
  selector: string;
  title: string;
  body: string;
};

const steps: Step[] = [
  {
    selector: '[data-tour="header"]',
    title: 'Welcome to Palas Town',
    body: 'Use the header to navigate. You can always tap the logo to return home.'
  },
  {
    selector: '[data-tour="cta-order"]',
    title: 'Order from shops in your area',
    body: 'Find shops by area and place a regular delivery order.'
  },
  {
    selector: '[data-tour="cta-special"]',
    title: 'Place Special Order',
    body: 'Tell us exactly what you want. We shop and deliver for you.'
  },
  {
    selector: '[data-tour="cta-mm"]',
    title: 'Request Mobile Money',
    body: 'Request deposit or withdrawal. We come to you and handle it for a small fee.'
  }
];

const STORAGE_KEY = 'pt_app_tour_seen_v2';

export default function AppTour() {
  const [index, setIndex] = React.useState<number | null>(null);
  const [rect, setRect] = React.useState<DOMRect | null>(null);

  React.useEffect(() => {
    const seen = localStorage.getItem(STORAGE_KEY);
    if (!seen) {
      // start after a brief delay to allow layout
      setTimeout(() => setIndex(0), 700);
      localStorage.setItem(STORAGE_KEY, '1');
    }
  }, []);

  React.useEffect(() => {
    if (index === null) return;
    const step = steps[index];
    if (!step) return;
    const el = document.querySelector(step.selector) as HTMLElement | null;
    if (!el) {
      // if element not on this page, skip to next step after slight delay
      const t = setTimeout(() => setIndex(prev => (prev !== null ? Math.min(prev + 1, steps.length - 1) : prev)), 500);
      return () => clearTimeout(t);
    }
    const r = el.getBoundingClientRect();
    setRect(r);
  }, [index]);

  if (index === null || !steps[index]) return null;
  const step = steps[index];

  const close = () => setIndex(null);
  const next = () => setIndex(i => (i !== null ? Math.min(i + 1, steps.length - 1) : i));
  const prev = () => setIndex(i => (i !== null ? Math.max(i - 1, 0) : i));

  return (
    <div className="fixed inset-0 z-[1000]">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/50" onClick={close} />

      {/* Highlight box */}
      {rect && (
        <div
          className="absolute border-2 border-orange-500 rounded-lg shadow-[0_0_0_9999px_rgba(0,0,0,0.5)] pointer-events-none"
          style={{
            top: `${rect.top + window.scrollY - 8}px`,
            left: `${rect.left + window.scrollX - 8}px`,
            width: `${rect.width + 16}px`,
            height: `${rect.height + 16}px`,
          }}
        />
      )}

      {/* Tooltip */}
      <div
        className="absolute bg-white rounded-lg shadow-xl p-4 w-80 max-w-[90vw]"
        style={{
          top: rect ? rect.bottom + window.scrollY + 12 : 24,
          left: rect ? rect.left + window.scrollX : 24,
        }}
      >
        <h3 className="font-semibold text-gray-900">{step.title}</h3>
        <p className="text-sm text-gray-600 mt-1">{step.body}</p>
        <div className="flex items-center justify-between mt-3">
          <button className="text-xs text-gray-500" onClick={close}>Skip</button>
          <div className="flex gap-2">
            <button className="text-xs px-3 py-1 rounded bg-gray-100 hover:bg-gray-200" onClick={prev} disabled={index === 0}>Back</button>
            {index < steps.length - 1 ? (
              <button className="text-xs px-3 py-1 rounded bg-orange-600 text-white hover:bg-orange-700" onClick={next}>Next</button>
            ) : (
              <button className="text-xs px-3 py-1 rounded bg-orange-600 text-white hover:bg-orange-700" onClick={close}>Done</button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}


