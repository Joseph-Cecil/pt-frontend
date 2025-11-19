export type CylinderSize = '3kg' | '6kg' | '12.5kg' | '25kg' | '50kg';

export interface GasRequestItem {
  size: CylinderSize;
  quantity: number;
  brandPreference: string; // e.g., 'Total', 'Shell', 'Any'
  exchangeCylinder: boolean; // Does user have an empty cylinder to swap?
}

export interface GasRequestFormData {
  items: GasRequestItem[];
  deliveryAddress: string;
  phoneNumber: string;
  notes?: string;
  paymentMethod: 'cash' | 'mobile_money';
  estimatedTotal: number;
}