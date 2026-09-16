export const ghanaWaMe = (phone?: string | null, text?: string): string | null => {
  if (!phone) return null;
  const digits = phone.replace(/\D/g, "");
  if (!digits) return null;
  let n = digits;
  if (n.startsWith("0") && n.length === 10) n = `233${n.slice(1)}`;
  const base = `https://wa.me/${n}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
};
