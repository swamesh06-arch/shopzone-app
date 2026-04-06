import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";

export interface Coupon {
  id: string;
  code: string;
  discount: number; // percentage
  minOrder: number;
  expiryDate: string;
  active: boolean;
  usageCount: number;
  description: string;
}

export interface Announcement {
  id: string;
  message: string;
  type: "info" | "success" | "warning";
  active: boolean;
}

export interface FeaturedCategory {
  id: string;
  categoryId: string;
  label: string;
  badge: string;
  active: boolean;
}

interface OfferingsContextType {
  coupons: Coupon[];
  announcements: Announcement[];
  addCoupon: (coupon: Omit<Coupon, "id" | "usageCount">) => void;
  updateCoupon: (id: string, updates: Partial<Coupon>) => void;
  deleteCoupon: (id: string) => void;
  applyCoupon: (code: string, orderTotal: number) => { valid: boolean; discount: number; error?: string };
  addAnnouncement: (ann: Omit<Announcement, "id">) => void;
  updateAnnouncement: (id: string, updates: Partial<Announcement>) => void;
  deleteAnnouncement: (id: string) => void;
  activeAnnouncement: Announcement | null;
}

const OfferingsContext = createContext<OfferingsContextType | null>(null);
const STORAGE_KEY = "shopzone_offerings";

const defaultCoupons: Coupon[] = [
  { id: "c1", code: "WELCOME10", discount: 10, minOrder: 999, expiryDate: "2026-12-31", active: true, usageCount: 45, description: "10% off on your first order" },
  { id: "c2", code: "SAVE20", discount: 20, minOrder: 4999, expiryDate: "2026-06-30", active: true, usageCount: 23, description: "20% off on orders above ₹4,999" },
  { id: "c3", code: "FLAT500", discount: 15, minOrder: 9999, expiryDate: "2026-05-31", active: true, usageCount: 12, description: "15% off on orders above ₹9,999" },
  { id: "c4", code: "TECH15", discount: 15, minOrder: 9999, expiryDate: "2026-04-30", active: false, usageCount: 67, description: "15% off on electronics" },
];

const defaultAnnouncements: Announcement[] = [
  { id: "a1", message: "🎉 Free delivery on orders above ₹499! Use code WELCOME10 for 10% off your first order.", type: "success", active: true },
];

export function OfferingsProvider({ children }: { children: ReactNode }) {
  const [coupons, setCoupons] = useState<Coupon[]>(() => {
    try {
      const stored = localStorage.getItem(`${STORAGE_KEY}_coupons`);
      return stored ? JSON.parse(stored) : defaultCoupons;
    } catch {
      return defaultCoupons;
    }
  });

  const [announcements, setAnnouncements] = useState<Announcement[]>(() => {
    try {
      const stored = localStorage.getItem(`${STORAGE_KEY}_ann`);
      return stored ? JSON.parse(stored) : defaultAnnouncements;
    } catch {
      return defaultAnnouncements;
    }
  });

  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY}_coupons`, JSON.stringify(coupons));
  }, [coupons]);

  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY}_ann`, JSON.stringify(announcements));
  }, [announcements]);

  const addCoupon = (couponData: Omit<Coupon, "id" | "usageCount">) => {
    const newCoupon: Coupon = { ...couponData, id: `c-${Date.now()}`, usageCount: 0 };
    setCoupons((prev) => [...prev, newCoupon]);
  };

  const updateCoupon = (id: string, updates: Partial<Coupon>) => {
    setCoupons((prev) => prev.map((c) => (c.id === id ? { ...c, ...updates } : c)));
  };

  const deleteCoupon = (id: string) => {
    setCoupons((prev) => prev.filter((c) => c.id !== id));
  };

  const applyCoupon = (code: string, orderTotal: number) => {
    const coupon = coupons.find((c) => c.code.toUpperCase() === code.toUpperCase());
    if (!coupon) return { valid: false, discount: 0, error: "Invalid coupon code." };
    if (!coupon.active) return { valid: false, discount: 0, error: "This coupon is no longer active." };
    if (new Date(coupon.expiryDate) < new Date()) return { valid: false, discount: 0, error: "This coupon has expired." };
    if (orderTotal < coupon.minOrder) return { valid: false, discount: 0, error: `Minimum order of ₹${coupon.minOrder.toLocaleString("en-IN")} required.` };
    const discountAmount = Math.round((orderTotal * coupon.discount) / 100);
    setCoupons((prev) => prev.map((c) => (c.id === coupon.id ? { ...c, usageCount: c.usageCount + 1 } : c)));
    return { valid: true, discount: discountAmount };
  };

  const addAnnouncement = (ann: Omit<Announcement, "id">) => {
    setAnnouncements((prev) => [...prev, { ...ann, id: `a-${Date.now()}` }]);
  };

  const updateAnnouncement = (id: string, updates: Partial<Announcement>) => {
    setAnnouncements((prev) => prev.map((a) => (a.id === id ? { ...a, ...updates } : a)));
  };

  const deleteAnnouncement = (id: string) => {
    setAnnouncements((prev) => prev.filter((a) => a.id !== id));
  };

  const activeAnnouncement = announcements.find((a) => a.active) ?? null;

  return (
    <OfferingsContext.Provider value={{ coupons, announcements, addCoupon, updateCoupon, deleteCoupon, applyCoupon, addAnnouncement, updateAnnouncement, deleteAnnouncement, activeAnnouncement }}>
      {children}
    </OfferingsContext.Provider>
  );
}

export function useOfferings() {
  const ctx = useContext(OfferingsContext);
  if (!ctx) throw new Error("useOfferings must be used inside OfferingsProvider");
  return ctx;
}
