export type CylinderSize = "3kg" | "6kg" | "12.5kg" | "25kg" | "50kg";

/** One empty cylinder; fill by customer-chosen GHS amount. */
export interface GasRequestItem {
  size: CylinderSize;
  quantity: 1;
  brandPreference: string;
  exchangeCylinder: true;
  fillAmountGhs: number;
}

export interface GasRequestFormData {
  items: [GasRequestItem];
  deliveryAddress: string;
  phoneNumber: string;
  notes?: string;
  paymentMethod: "cash" | "mobile_money";
  estimatedTotal: number;
}
