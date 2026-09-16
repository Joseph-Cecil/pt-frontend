/**
 * Homepage search intents — Accra-first aliases.
 * Strong service matches go straight to the right job; everything else searches shops.
 */

export type ServiceIntent = {
  id: "gas" | "momo" | "wellness" | "rider" | "bin" | "whatsapp";
  label: string;
  hint: string;
  path: string;
};

const SERVICES: Array<ServiceIntent & { patterns: RegExp[] }> = [
  {
    id: "gas",
    label: "Gas refill",
    hint: "Fill your empty cylinder",
    path: "/gas-fill",
    patterns: [
      /^(gas|lpg|cylinder|cooking\s*gas|gas\s*refill|gas\s*fill|empty\s*cylinder)s?$/,
      /\b(gas\s*refill|fill\s*(my\s*)?(gas|cylinder)|cooking\s*gas)\b/,
    ],
  },
  {
    id: "momo",
    label: "Mobile money",
    hint: "Cash in or cash out at your door",
    path: "/mobile-money/request",
    patterns: [
      /^(momo|mo\s*mo|mobile\s*money|cash\s*out|cash\s*in|mtn\s*money|telecel\s*cash|vodafone\s*cash)$/,
      /\b(mobile\s*money|cash\s*out|cash\s*in|momo)\b/,
    ],
  },
  {
    id: "wellness",
    label: "Wellness",
    hint: "Protection & care · plain packaging",
    path: "/wellness",
    patterns: [
      /^(wellness|condom|condoms|protection|pads?|sanitary|pregnancy\s*test|intimate|discreet)$/,
      /\b(condom|pregnancy\s*test|sanitary\s*pad|wellness|protection)\b/,
    ],
  },
  {
    id: "bin",
    label: "Bin collection",
    hint: "Request a pickup",
    path: "/bin",
    patterns: [
      /^(bin|rubbish|garbage|trash|refuse|zoomlion)$/,
      /\b(bin\s*collection|rubbish|garbage)\b/,
    ],
  },
  {
    id: "rider",
    label: "Send a rider",
    hint: "Type am or leave a voice note",
    path: "/make-request",
    patterns: [
      /^(rider|send\s*a?\s*rider|errand|buy\s*for\s*me|quick\s*request)$/,
      /\b(send\s*(a\s*)?rider|buy\s*for\s*me)\b/,
    ],
  },
  {
    id: "whatsapp",
    label: "Order on WhatsApp",
    hint: "Same Ago voice in chat",
    path: "/on-whatsapp",
    patterns: [/^whats?app$/, /\border\s*on\s*whats?app\b/],
  },
];

export function normalizeSearchQuery(q: string): string {
  return q.trim().toLowerCase().replace(/\s+/g, " ");
}

/** Exact / near-exact service intent (safe to navigate immediately). */
export function matchStrongServiceIntent(q: string): ServiceIntent | null {
  const n = normalizeSearchQuery(q);
  if (!n) return null;
  for (const s of SERVICES) {
    // Prefer whole-query patterns first (index 0)
    if (s.patterns[0]?.test(n)) {
      return { id: s.id, label: s.label, hint: s.hint, path: s.path };
    }
  }
  // Short queries that are clearly a service keyword
  for (const s of SERVICES) {
    if (n.length <= 24 && s.patterns.some((p) => p.test(n))) {
      return { id: s.id, label: s.label, hint: s.hint, path: s.path };
    }
  }
  return null;
}

/** Softer matches for suggestion chips while typing. */
export function suggestServiceIntents(q: string): ServiceIntent[] {
  const n = normalizeSearchQuery(q);
  if (n.length < 2) return [];
  const out: ServiceIntent[] = [];
  for (const s of SERVICES) {
    if (s.patterns.some((p) => p.test(n))) {
      out.push({ id: s.id, label: s.label, hint: s.hint, path: s.path });
    }
  }
  return out;
}

export function riderPathForQuery(q: string): string {
  const trimmed = q.trim();
  if (!trimmed) return "/make-request";
  return `/make-request?q=${encodeURIComponent(trimmed)}`;
}

export function shopsPathForQuery(q: string): string {
  const trimmed = q.trim();
  if (!trimmed) return "/search/areaName";
  return `/search/areaName?q=${encodeURIComponent(trimmed)}`;
}
