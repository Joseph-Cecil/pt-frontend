export type WellnessCategory = 'condoms' | 'contraceptives' | 'tests' | 'lubricants';

export interface WellnessProduct {
  id: string;
  name: string;
  brand: string;
  price: number;
  category: WellnessCategory;
  image?: string; // Optional if you want images later
  description?: string;
}

export interface CartItem extends WellnessProduct {
  quantity: number;
}

export interface WellnessRequestPayload {
  items: {
    productId: string;
    name: string;
    quantity: number;
  }[];
  deliveryAddress: string;
  phoneNumber: string;
  isDiscretePackaging: boolean; // Critical for this category
  notes?: string;
  totalAmount: number;
}