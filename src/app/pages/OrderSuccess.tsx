import { Link, useLocation } from "react-router";
import { CheckCircle, Package, Truck, Home, ArrowRight, FileText } from "lucide-react";
import { useEffect, useState } from "react";
import { useOrders } from "../context/OrdersContext";

export function OrderSuccess() {
  const location = useLocation();
  const { getOrderById } = useOrders();
  const orderId = (location.state as { orderId?: string })?.orderId;
  const order = orderId ? getOrderById(orderId) : null;

  const estimatedDate = new Date();
  estimatedDate.setDate(estimatedDate.getDate() + 5);
  const dateStr = estimatedDate.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" });

  return (
    <div className="min-h-screen bg-[#EAEDED] flex items-center justify-center px-4 py-8">
      <div className="max-w-xl w-full space-y-4">
        {/* Main success card */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-[#131921] to-[#232F3E] px-6 py-8 text-center">
            <div className="flex items-center justify-center mb-3">
              <div className="w-20 h-20 rounded-full bg-[#FF9900]/20 flex items-center justify-center">
                <CheckCircle className="h-12 w-12 text-[#FF9900]" />
              </div>
            </div>
            <h1 className="text-white text-2xl mb-1">Order Confirmed! 🎉</h1>
            <p className="text-gray-300 text-sm">Thank you for shopping with ShopZone Electronics</p>
          </div>

          {/* Order Details */}
          <div className="px-6 py-4 border-b border-gray-100 space-y-2.5">
            <div className="flex justify-between items-center">
              <span className="text-gray-500 text-sm">Order ID</span>
              <span className="text-gray-900 font-mono text-sm font-bold">{order?.id || orderId || "SZ-XXXXXXX"}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-500 text-sm">Order Date</span>
              <span className="text-gray-900 text-sm">{new Date().toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-500 text-sm">Estimated Delivery</span>
              <span className="text-green-600 text-sm font-medium">{dateStr}</span>
            </div>
            {order && (
              <div className="flex justify-between items-center">
                <span className="text-gray-500 text-sm">Amount Paid</span>
                <span className="text-gray-900 text-sm font-bold">
                  {new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(order.total + order.shipping)}
                </span>
              </div>
            )}
            {order?.paymentMethod && (
              <div className="flex justify-between items-center">
                <span className="text-gray-500 text-sm">Payment Method</span>
                <span className="text-gray-700 text-sm">{order.paymentMethod}</span>
              </div>
            )}
          </div>

          {/* Order Tracking */}
          <div className="px-6 py-4 border-b border-gray-100">
            <h3 className="text-gray-900 text-sm font-medium mb-4">Order Tracking</h3>
            <div className="relative">
              <div className="absolute left-3.5 top-5 bottom-5 w-0.5 bg-gray-100" />
              {[
                { icon: CheckCircle, label: "Order Placed", sub: "Just now", active: true },
                { icon: Package, label: "Confirmed & Processing", sub: "Within 2 hours", active: false },
                { icon: Truck, label: "Out for Delivery", sub: "In 3-5 days", active: false },
                { icon: Home, label: "Delivered", sub: dateStr, active: false },
              ].map((track) => (
                <div key={track.label} className="flex items-start gap-4 mb-4 last:mb-0 relative">
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center z-10 shrink-0 mt-0.5 ${track.active ? "bg-[#FF9900]" : "bg-gray-100 border border-gray-200"}`}>
                    <track.icon className={`h-3.5 w-3.5 ${track.active ? "text-white" : "text-gray-400"}`} />
                  </div>
                  <div>
                    <p className={`text-sm ${track.active ? "text-gray-900 font-medium" : "text-gray-500"}`}>{track.label}</p>
                    <p className="text-xs text-gray-400">{track.sub}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* CTAs */}
          <div className="px-6 py-4 space-y-2.5">
            {orderId && (
              <Link
                to={`/invoice/${orderId}`}
                className="w-full border border-[#007185] text-[#007185] font-medium py-2.5 rounded-full transition-colors text-sm flex items-center justify-center gap-2 hover:bg-[#007185]/5"
              >
                <FileText className="h-4 w-4" />
                Download GST Invoice
              </Link>
            )}
            <Link
              to="/my-orders"
              className="w-full border border-gray-300 text-gray-700 font-medium py-2.5 rounded-full transition-colors text-sm flex items-center justify-center hover:bg-gray-50"
            >
              View My Orders
            </Link>
            <Link
              to="/"
              className="w-full bg-[#FF9900] hover:bg-[#e88b00] text-[#131921] font-medium py-2.5 rounded-full transition-colors text-sm flex items-center justify-center gap-2"
            >
              Continue Shopping <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="px-6 pb-4 text-center text-xs text-gray-400">
            A confirmation will be sent to your registered email. For support: 1800-123-4567 (Toll Free)
          </div>
        </div>

        {/* EMI & Promo */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 flex items-center gap-3">
          <div className="text-3xl">🎁</div>
          <div>
            <p className="text-gray-900 text-sm font-medium">Earn ShopZone Points!</p>
            <p className="text-gray-500 text-xs">You earned reward points on this purchase. Use them on your next order.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
