import { apiFetch } from "@/api/apiFetch";

export type ServedAd = {
  id: string;
  placement: "home_plate" | "shop_list" | "whatsapp_blast";
  area: string | null;
  imageUrl: string;
  headline: string;
  startsAt: string;
  endsAt: string;
  vendorId: string | null;
  restaurantName: string | null;
};

export type AdSlot = {
  weekStart: string;
  weekEnd: string;
  placement: string;
  area: string | null;
  available: boolean;
  priceGhs: number;
};

export type VendorAd = {
  _id: string;
  placement: string;
  area?: string | null;
  headline: string;
  imageUrl: string;
  startsAt: string;
  endsAt: string;
  paymentStatus: string;
  status?: string;
  priceGhs?: number;
  impressions?: number;
  clicks?: number;
  ordersAttributed?: number;
};

export const serveAd = async (
  placement: ServedAd["placement"],
  area?: string
): Promise<ServedAd | null> => {
  const params = new URLSearchParams({ placement });
  if (area) params.set("area", area);
  const res = await apiFetch(`/api/ads/serve?${params.toString()}`);
  if (!res.ok) return null;
  const data = (await res.json()) as { campaign: ServedAd | null };
  return data.campaign;
};

export const recordAdImpression = (id: string) =>
  apiFetch(`/api/ads/${id}/impression`, { method: "POST", body: "{}" });

export const recordAdClick = (id: string) =>
  apiFetch(`/api/ads/${id}/click`, { method: "POST", body: "{}" });

export const getAdSlots = async (
  placement: string,
  area?: string
): Promise<{ rateGhs: number; weeks: AdSlot[] }> => {
  const params = new URLSearchParams({ placement });
  if (area) params.set("area", area);
  const res = await apiFetch(`/api/ads/slots?${params}`);
  if (!res.ok) throw new Error("Could not load slots");
  const data = await res.json();
  const rateGhs = Number(data.rateGhs) || 0;
  const weeks = (data.weeks || []).map((w: any) => ({
    weekStart: w.weekStart,
    weekEnd: w.weekEnd,
    placement,
    area: data.area ?? null,
    available: Boolean(w.available),
    priceGhs: rateGhs,
  }));
  return { rateGhs, weeks };
};

export const listMyAds = async (): Promise<VendorAd[]> => {
  const res = await apiFetch("/api/my/ads");
  if (!res.ok) throw new Error("Could not load adverts");
  const data = await res.json();
  return data.campaigns || data || [];
};

export const bookAd = async (body: {
  placement: string;
  area?: string;
  headline: string;
  imageUrl: string;
  weekStart: string;
}) => {
  const res = await apiFetch("/api/my/ads", {
    method: "POST",
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => null);
    throw new Error(err?.message || "Could not book advert");
  }
  return res.json();
};

export const payAd = async (id: string, paymentRef: string) => {
  const res = await apiFetch(`/api/ads/${id}/pay`, {
    method: "POST",
    body: JSON.stringify({ paymentRef }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => null);
    throw new Error(err?.message || "Could not record payment");
  }
  return res.json();
};
