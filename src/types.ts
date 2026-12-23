export type User = {
    avatar: any;
    profilePicture: any;
    role: string;
    _id: string;
    email?: string;
    name: string;
    phoneNumber: string;
    whatsappNumber?: string;
    authMethod?: "password" | "whatsapp_otp";
    phoneVerifiedAt?: string | null;
    areaName: string;
    streetName: string;
    houseNumber: string
    homeAreaId?: string
    clusterId?: string
    completedOrdersCount?: number
    freeDeliveryCredits?: number
    referralCode?: string
}

export type MenuItem = {
    _id:string;
    name: string;
    price: number;
    imageUrl?: string;
    description?: string;
    soldOut?: boolean;
    soldOutUntil?: string | null;
    category?: string;
}

export type Restaurant = {
    description: any;
    tags: any;
    phoneNumber: string;
    _id: string;
    user: string;
    restaurantName: string;
    areaName: string;
    location: string;
    estimateDeliveryTime: number;
    areaId?: string;
    deliveryAreaIds?: string[];
    category?: string;
    isOpen?: boolean;
    soldOut?: boolean;
    sponsored?: boolean;
    verified?: boolean;
    disabled?: boolean;
    prepTimeMinutes?: number;
    avgPrepMinutes?: number;
    acceptRate?: number;
    rejectionRate?: number;
    openingHours?: { open?: string; close?: string; days?: string[] };
    momoPayout?: { network?: string; number?: string; accountName?: string };
    cuisines: string[];
    menuItems: MenuItem[];
    imageUrl: string;
    lastUpdated: string;
}

export type SearchState = {
    searchQuery: string;
    page: number;
    selectedCuisines: string[];
    sortOption: string;
}

export type OrderStatus = "pending" | "placed" | "received" | "preparing" | "readyForPickup" | "seen" | "inProgress" | "outForDelivery" | "paid" | "delivered"

export type Order = {
    updatedAt: string;
    deliveryPersonnel: any;
    paidAmount: any;
    _id: string;
    restaurant: Restaurant;
    user: User;
    cartItems: {
        price: any;
        menuItemId: string;
        name: string;
        quantity: string;
    }[];
    deliveryDetails: {
        email: string;
        name: string;
        phoneNumber: string;
        areaName: string;
        streetName: string;
        houseNumber: string;
    };
    /** Items subtotal only — excludes delivery and service fees. */
    totalAmount: number;
    deliveryFee?: number;
    serviceFee?: number;
    /** What the customer owes: totalAmount + deliveryFee + serviceFee. */
    grandTotal?: number;
    tipGhs?: number;
    /** True while the shop still has to confirm prices of customer-added items. */
    awaitingPriceConfirmation?: boolean;
    status: OrderStatus;
    createdAt: string;
    restaurantId: string;
    channel?: "app" | "whatsapp";
    whatsappThreadId?: string | null;
    rating?: { score: number; comment?: string };
    riderRating?: { score: number; comment?: string };
    rejection?: { rejectedAt?: string; reason?: string };
    cancellation?: {
      cancelledAt?: string;
      cancelledBy?: string;
      reason?: string;
      refundGhs?: number;
    };
}

export type AdminOrder = {
    _id: string;
    restaurant: Restaurant;
    user: User;
    cartItems: {
        menuItemId: string;
        name: string;
        quantity: string;
    }[];
    deliveryDetails: {
        name: string;
        phoneNumber: string;
        areaName: string;
        streetName: string;
        houseNumber: string;
    };
    /** Items subtotal only — excludes delivery and service fees. */
    totalAmount: number;
    deliveryFee?: number;
    serviceFee?: number;
    /** What the customer owes: totalAmount + deliveryFee + serviceFee. */
    grandTotal?: number;
    status: OrderStatus;
    createdAt: string;
    restaurantId: string;
}

export type RestaurantSearchResponse = {
    data: Restaurant[];
    pagination: {
        total: number;
        page:number;
        pages: number;
    }
}

