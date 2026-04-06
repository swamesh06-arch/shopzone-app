import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";

export type OrderStatus = "pending" | "confirmed" | "processing" | "picked" | "packed" | "shipped" | "delivered" | "cancelled";

export interface OrderItem {
  id: number;
  name: string;
  price: number;
  image: string;
  quantity: number;
  category: string;
}

export interface ShippingAddress {
  firstName: string;
  lastName: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  phone: string;
}

export interface Order {
  id: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  items: OrderItem[];
  total: number;
  shipping: number;
  status: OrderStatus;
  shippingAddress: ShippingAddress;
  paymentMethod: string;
  createdAt: string;
  updatedAt: string;
  notes?: string;
}

interface OrdersContextType {
  orders: Order[];
  myOrders: (userId: string) => Order[];
  placeOrder: (order: Omit<Order, "id" | "createdAt" | "updatedAt">) => Order;
  updateOrderStatus: (orderId: string, status: OrderStatus, notes?: string) => void;
  getOrderById: (orderId: string) => Order | undefined;
  allOrders: Order[];
}

const OrdersContext = createContext<OrdersContextType | null>(null);
const STORAGE_KEY = "shopzone_orders";

const seedOrders: Order[] = [
  {
    id: "SZ-1001234",
    userId: "user-seed-1",
    customerName: "Raj Kumar",
    customerEmail: "raj.kumar@gmail.com",
    items: [
      { id: 7, name: "Apple Watch Series 9 GPS 45mm", price: 41900, image: "https://images.unsplash.com/photo-1687078426457-89ce2b562eaf?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=600", quantity: 1, category: "electronics" },
      { id: 10, name: "Men's Premium Cotton Casual T-Shirt", price: 799, image: "https://images.unsplash.com/photo-1759596450534-0a960be607e1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=600", quantity: 2, category: "fashion" },
    ],
    total: 43498,
    shipping: 0,
    status: "delivered",
    shippingAddress: { firstName: "Raj", lastName: "Kumar", address: "12, MG Road", city: "Bengaluru", state: "Karnataka", pincode: "560001", phone: "9876543210" },
    paymentMethod: "Credit Card",
    createdAt: "2026-03-20T10:30:00Z",
    updatedAt: "2026-03-25T14:00:00Z",
  },
  {
    id: "SZ-1002345",
    userId: "user-seed-2",
    customerName: "Priya Sharma",
    customerEmail: "priya.sharma@gmail.com",
    items: [
      { id: 1, name: "Sony WH-1000XM5 Wireless Headphones", price: 24990, image: "https://images.unsplash.com/photo-1765279360461-e6b8199b906c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=600", quantity: 1, category: "electronics" },
    ],
    total: 24990,
    shipping: 0,
    status: "shipped",
    shippingAddress: { firstName: "Priya", lastName: "Sharma", address: "45, Connaught Place", city: "New Delhi", state: "Delhi", pincode: "110001", phone: "9123456789" },
    paymentMethod: "UPI",
    createdAt: "2026-03-28T09:15:00Z",
    updatedAt: "2026-04-01T11:00:00Z",
  },
  {
    id: "SZ-1003456",
    userId: "user-seed-3",
    customerName: "Amit Patel",
    customerEmail: "amit.patel@gmail.com",
    items: [
      { id: 3, name: "iPhone 15 Pro Max 256GB", price: 134900, image: "https://images.unsplash.com/photo-1741061963569-9d0ef54d10d2?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=600", quantity: 1, category: "electronics" },
    ],
    total: 134900,
    shipping: 0,
    status: "processing",
    shippingAddress: { firstName: "Amit", lastName: "Patel", address: "78, CG Road", city: "Ahmedabad", state: "Gujarat", pincode: "380009", phone: "9988776655" },
    paymentMethod: "Net Banking",
    createdAt: "2026-04-02T15:45:00Z",
    updatedAt: "2026-04-03T09:00:00Z",
  },
  {
    id: "SZ-1004567",
    userId: "user-seed-4",
    customerName: "Sneha Reddy",
    customerEmail: "sneha.reddy@gmail.com",
    items: [
      { id: 12, name: "Yoga Mat Premium Non-Slip 6mm", price: 1499, image: "https://images.unsplash.com/photo-1773469333571-494f1c01e411?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=600", quantity: 1, category: "sports" },
      { id: 11, name: "Atomic Habits by James Clear", price: 399, image: "https://images.unsplash.com/photo-1582203914614-e23623afc345?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=600", quantity: 1, category: "books" },
    ],
    total: 1898,
    shipping: 79,
    status: "pending",
    shippingAddress: { firstName: "Sneha", lastName: "Reddy", address: "23, Banjara Hills", city: "Hyderabad", state: "Telangana", pincode: "500034", phone: "9345678901" },
    paymentMethod: "UPI",
    createdAt: "2026-04-05T12:00:00Z",
    updatedAt: "2026-04-05T12:00:00Z",
  },
  {
    id: "SZ-1005678",
    userId: "user-seed-5",
    customerName: "Vijay Singh",
    customerEmail: "vijay.singh@gmail.com",
    items: [
      { id: 2, name: 'MacBook Pro 14" M3 Chip Laptop', price: 169900, image: "https://images.unsplash.com/photo-1625297672303-64bf96394e10?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=600", quantity: 1, category: "electronics" },
    ],
    total: 169900,
    shipping: 0,
    status: "picked",
    shippingAddress: { firstName: "Vijay", lastName: "Singh", address: "56, Rajpur Road", city: "Dehradun", state: "Uttarakhand", pincode: "248001", phone: "9456789012" },
    paymentMethod: "Credit Card",
    createdAt: "2026-04-03T08:30:00Z",
    updatedAt: "2026-04-04T16:00:00Z",
  },
  {
    id: "SZ-1006789",
    userId: "user-seed-6",
    customerName: "Meera Iyer",
    customerEmail: "meera.iyer@gmail.com",
    items: [
      { id: 4, name: "Nike Air Max 270 Running Shoes", price: 8495, image: "https://images.unsplash.com/photo-1739132268718-53d64165d29a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=600", quantity: 1, category: "sports" },
      { id: 6, name: "Samsonite Premium Travel Backpack", price: 3999, image: "https://images.unsplash.com/photo-1673505705691-ea8b4f4580e1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=600", quantity: 1, category: "fashion" },
    ],
    total: 12494,
    shipping: 0,
    status: "confirmed",
    shippingAddress: { firstName: "Meera", lastName: "Iyer", address: "34, Anna Nagar", city: "Chennai", state: "Tamil Nadu", pincode: "600040", phone: "9567890123" },
    paymentMethod: "Debit Card",
    createdAt: "2026-04-04T17:00:00Z",
    updatedAt: "2026-04-04T18:00:00Z",
  },
  {
    id: "SZ-1007890",
    userId: "user-seed-7",
    customerName: "Arjun Nair",
    customerEmail: "arjun.nair@gmail.com",
    items: [
      { id: 8, name: "Canon EOS R6 Mark II Mirrorless Camera", price: 224990, image: "https://images.unsplash.com/photo-1653851794739-5f4eab419938?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=600", quantity: 1, category: "electronics" },
    ],
    total: 224990,
    shipping: 0,
    status: "delivered",
    shippingAddress: { firstName: "Arjun", lastName: "Nair", address: "89, MG Road", city: "Kochi", state: "Kerala", pincode: "682016", phone: "9678901234" },
    paymentMethod: "Net Banking",
    createdAt: "2026-03-15T11:00:00Z",
    updatedAt: "2026-03-20T14:00:00Z",
  },
  {
    id: "SZ-1008901",
    userId: "user-seed-8",
    customerName: "Deepika Gupta",
    customerEmail: "deepika.gupta@gmail.com",
    items: [
      { id: 5, name: "Breville Barista Express Coffee Machine", price: 54990, image: "https://images.unsplash.com/photo-1760278679190-ca627281de03?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=600", quantity: 1, category: "home" },
    ],
    total: 54990,
    shipping: 0,
    status: "packed",
    shippingAddress: { firstName: "Deepika", lastName: "Gupta", address: "67, Park Street", city: "Kolkata", state: "West Bengal", pincode: "700016", phone: "9789012345" },
    paymentMethod: "UPI",
    createdAt: "2026-04-01T13:00:00Z",
    updatedAt: "2026-04-05T10:00:00Z",
  },
];

export function OrdersProvider({ children }: { children: ReactNode }) {
  const [orders, setOrders] = useState<Order[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) return JSON.parse(stored);
      return seedOrders;
    } catch {
      return seedOrders;
    }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
  }, [orders]);

  const placeOrder = (orderData: Omit<Order, "id" | "createdAt" | "updatedAt">) => {
    const newOrder: Order = {
      ...orderData,
      id: `SZ-${Math.floor(Math.random() * 9000000 + 1000000)}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setOrders((prev) => [newOrder, ...prev]);
    return newOrder;
  };

  const updateOrderStatus = (orderId: string, status: OrderStatus, notes?: string) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? { ...o, status, notes: notes ?? o.notes, updatedAt: new Date().toISOString() }
          : o
      )
    );
  };

  const getOrderById = (orderId: string) => orders.find((o) => o.id === orderId);
  const myOrders = (userId: string) => orders.filter((o) => o.userId === userId);

  return (
    <OrdersContext.Provider value={{ orders, myOrders, placeOrder, updateOrderStatus, getOrderById, allOrders: orders }}>
      {children}
    </OrdersContext.Provider>
  );
}

export function useOrders() {
  const ctx = useContext(OrdersContext);
  if (!ctx) throw new Error("useOrders must be used inside OrdersProvider");
  return ctx;
}
