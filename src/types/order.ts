export interface Order {
    _id: string;
    staticOrder: string;
    name: string;
    phoneNumber: number;
    location?: string;
    deliveryLocation: string;
    additionalInfo?: string;
    status: 'pending' | 'processing' | 'delivering' | 'delivered' | 'cancelled';
    createdAt: string;
    updatedAt: string;
  }
  
  export interface CreateOrderRequest {
    staticOrder: string;
    name: string;
    phoneNumber: number;
    location: string;
    deliveryLocation: string;
    additionalInfo: string;
  }
  
  export interface TrackingState {
    phone: string;
    orders: Order[];
    isTracking: boolean;
    hasPhoneParam: boolean;
    hasSearched: boolean;
  }
  
  export interface OrderCreationState {
    isCreating: boolean;
    showSuccess: boolean;
    createdOrderId: string | null;
  }