import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** "12A, Church Road, Tesano" — skips parts WhatsApp customers often leave blank. */
export function formatAddress(a?: {
  houseNumber?: string | null
  streetName?: string | null
  areaName?: string | null
} | null) {
  if (!a) return ""
  return [a.houseNumber, a.streetName, a.areaName]
    .map((part) => part?.trim())
    .filter(Boolean)
    .join(", ")
}
