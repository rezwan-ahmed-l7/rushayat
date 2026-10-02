/**
 * Mock order history for the customer account area.
 *
 * The server is the source of truth for order data.
 * Until Supabase is connected this file acts as a stand-in
 * for the UI to display a realistic customer order history.
 *
 * The shape mirrors `OrderSummary` in `@/lib/types`.
 *
 * Payment status and order status are intentionally kept
 * SEPARATE — see planning/01 §31.
 */

import type { OrderSummary } from "../types";

function minutesAgo(min: number): string {
  return new Date(Date.now() - min * 60_000).toISOString();
}

function daysAgo(days: number): string {
  return new Date(Date.now() - days * 24 * 60 * 60_000).toISOString();
}

export const mockOrders: OrderSummary[] = [
  {
    orderNumber: "RSH-1042",
    createdAt: daysAgo(2),
    items: [
      {
        slug: "heart-locket-necklace",
        name: "Heart Locket Necklace",
        image:
          "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=600&q=80",
        unitPrice: 1250,
        quantity: 1,
        lineTotal: 1250,
      },
      {
        slug: "pearl-bracelet",
        name: "Pearl Bracelet",
        image:
          "https://images.unsplash.com/photo-1573408301185-9146fe634ad0?auto=format&fit=crop&w=600&q=80",
        unitPrice: 1100,
        quantity: 1,
        lineTotal: 1100,
      },
    ],
    subtotal: 2350,
    discount: 0,
    deliveryCharge: 80,
    deliveryArea: "Inside Dhaka",
    finalAmount: 2430,
    paymentArrangement: "FULL_BKASH",
    paymentAllocations: [
      {
        method: "BKASH",
        purpose: "PRODUCT_AND_DELIVERY",
        expectedAmount: 2430,
      },
    ],
    paymentRecords: [
      {
        id: "pay-1",
        method: "BKASH",
        purpose: "PRODUCT_AND_DELIVERY",
        expectedAmount: 2430,
        paidAmount: 2430,
        senderNumber: "01XXXXXXXXX",
        transactionId: "TRX-9F8A2C1D",
        status: "VERIFIED",
        createdAt: daysAgo(2),
        verifiedAt: daysAgo(1),
      },
    ],
    address: {
      recipientName: "Sample Customer",
      phone: "+8801700000000",
      division: "Dhaka",
      district: "Dhaka",
      area: "Dhanmondi",
      fullAddress: "House 12, Road 7, Dhanmondi",
      landmark: "Near City Hospital",
    },
    orderStatus: "PROCESSING",
    shipment: {
      courier: "CarryBee",
      status: "PICKED_UP",
      updatedAt: minutesAgo(60 * 12),
    },
  },
  {
    orderNumber: "RSH-1019",
    createdAt: daysAgo(11),
    items: [
      {
        slug: "elegant-hand-bag",
        name: "Elegant Hand Bag",
        image:
          "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=600&q=80",
        unitPrice: 1850,
        quantity: 1,
        lineTotal: 1850,
      },
    ],
    subtotal: 1850,
    discount: 150,
    deliveryCharge: 130,
    deliveryArea: "Outside Dhaka",
    finalAmount: 1830,
    paymentArrangement: "PARTIAL_BKASH_COD",
    paymentAllocations: [
      { method: "BKASH", purpose: "DELIVERY_ONLY", expectedAmount: 130 },
      { method: "COD", purpose: "PRODUCT_ONLY", expectedAmount: 1700 },
    ],
    paymentRecords: [
      {
        id: "pay-2",
        method: "BKASH",
        purpose: "DELIVERY_ONLY",
        expectedAmount: 130,
        paidAmount: 130,
        senderNumber: "01XXXXXXXXX",
        transactionId: "TRX-7K3D72B1C",
        status: "VERIFIED",
        createdAt: daysAgo(11),
        verifiedAt: daysAgo(11),
      },
      {
        id: "pay-3",
        method: "COD",
        purpose: "PRODUCT_ONLY",
        expectedAmount: 1700,
        status: "PENDING",
        createdAt: daysAgo(11),
      },
    ],
    address: {
      recipientName: "Family Member",
      phone: "+8801800000000",
      division: "Chattogram",
      district: "Chattogram",
      area: "Khulshi",
      fullAddress: "House 4, Road 2, Khulshi",
    },
    orderStatus: "SHIPPED",
    shipment: {
      courier: "CarryBee",
      trackingId: "CB-78451203",
      status: "IN_TRANSIT",
      updatedAt: minutesAgo(120),
    },
  },
  {
    orderNumber: "RSH-0961",
    createdAt: daysAgo(28),
    items: [
      {
        slug: "eternal-solitaire-ring",
        name: "Eternal Solitaire Ring",
        image:
          "https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=600&q=80",
        unitPrice: 3250,
        quantity: 1,
        lineTotal: 3250,
      },
    ],
    subtotal: 3250,
    discount: 0,
    deliveryCharge: 80,
    deliveryArea: "Inside Dhaka",
    finalAmount: 3330,
    paymentArrangement: "FULL_BKASH",
    paymentAllocations: [
      {
        method: "BKASH",
        purpose: "PRODUCT_AND_DELIVERY",
        expectedAmount: 3330,
      },
    ],
    paymentRecords: [
      {
        id: "pay-4",
        method: "BKASH",
        purpose: "PRODUCT_AND_DELIVERY",
        expectedAmount: 3330,
        paidAmount: 3330,
        senderNumber: "01XXXXXXXXX",
        transactionId: "TRX-2B7Q9X1M",
        status: "VERIFIED",
        createdAt: daysAgo(28),
        verifiedAt: daysAgo(28),
      },
    ],
    address: {
      recipientName: "Sample Customer",
      phone: "+8801700000000",
      division: "Dhaka",
      district: "Dhaka",
      area: "Mohammadpur",
      fullAddress: "Town Hall Market, Level 3",
    },
    orderStatus: "DELIVERED",
    shipment: {
      courier: "CarryBee",
      trackingId: "CB-77990021",
      status: "DELIVERED",
      updatedAt: daysAgo(26),
    },
  },
];

export function getMockOrderByNumber(orderNumber: string): OrderSummary | null {
  return mockOrders.find((order) => order.orderNumber === orderNumber) ?? null;
}