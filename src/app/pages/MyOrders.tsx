import { Link, useNavigate } from "react-router";
import { Package, ChevronRight, Search, Truck, CheckCircle, Clock, XCircle, RotateCcw, Box, FileText } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useOrders, OrderStatus } from "../context/OrdersContext";
import { formatINR } from "../utils/currency";
import { useState } from "react";

const statusConfig: Record<OrderStatus, { label: string; color: string; icon: typeof Package }> = {
  pending: { label: "Pending", color: "text-yellow-700 bg-yellow-50 border-yellow-200", icon: Clock },
  confirmed: { label: "Confirmed", color: "text-blue-700 bg-blue-50 border-blue-200", icon: CheckCircle },
  processing: { label: "Processing", color: "text-indigo-700 bg-indigo-50 border-indigo-200", icon: RotateCcw },
  picked: { label: "Picked", color: "text-purple-700 bg-purple-50 border-purple-200", icon: Box },
  packed: { label: "Packed", color: "text-pink-700 bg-pink-50 border-pink-200", icon: Package },
  shipped: { label: "Shipped", color: "text-orange-700 bg-orange-50 border-orange-200", icon: Truck },
  delivered: { label: "Delivered", color: "text-green-700 bg-green-50 border-green-200", icon: CheckCircle },
  cancelled: { label: "Cancelled", color: "text-red-700 bg-red-50 border-red-200", icon: XCircle },
};

export function MyOrders() {
  const { user } = useAuth();
  const { myOrders } = useOrders();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<OrderStatus | "all">("all");

  if (!user) {
    return (
      <div className="min-h-screen bg-[#EAEDED] flex items-center justify-center">
        <div className="text-center bg-white p-10 rounded-xl border border-gray-200 shadow-sm max-w-sm">
          <Package className="h-16 w-16 text-gray-300 mx-auto mb-3" />
          <h2 className="text-gray-900 text-xl mb-2">Sign in to view your orders</h2>
          <p className="text-gray-500 text-sm mb-5">Please sign in to see your order history.</p>
          <Link to="/signin?redirect=/my-orders" className="inline-block bg-[#FF9900] hover:bg-[#e88b00] text-[#131921] font-medium px-6 py-2.5 rounded-full transition-colors text-sm">
            Sign In
          </Link>
        </div>
      </div>
    );
  }

  const userOrders = myOrders(user.id);
  const filteredOrders = userOrders.filter((o) => {
    const matchSearch = search === "" || o.id.toLowerCase().includes(search.toLowerCase()) || o.items.some((i) => i.name.toLowerCase().includes(search.toLowerCase()));
    const matchStatus = filterStatus === "all" || o.status === filterStatus;
    return matchSearch && matchStatus;
  });

  return (
    <div className="min-h-screen bg-[#EAEDED]">
      <div className="max-w-[900px] mx-auto px-4 py-6">
        <h1 className="text-gray-900 text-2xl mb-6">Your Orders</h1>

        {userOrders.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-12 text-center">
            <Package className="h-20 w-20 text-gray-200 mx-auto mb-4" />
            <h2 className="text-gray-900 text-xl mb-2">No orders yet</h2>
            <p className="text-gray-500 text-sm mb-5">Start shopping to see your orders here.</p>
            <Link to="/products" className="inline-block bg-[#FF9900] hover:bg-[#e88b00] text-[#131921] font-medium px-6 py-2.5 rounded-full transition-colors text-sm">
              Start Shopping
            </Link>
          </div>
        ) : (
          <>
            {/* Search & Filter */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 mb-4 flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by order ID or product name..."
                  className="w-full border border-gray-200 rounded-lg pl-9 pr-3 py-2 text-sm outline-none focus:border-[#FF9900] transition-all"
                />
              </div>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value as OrderStatus | "all")}
                className="border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#FF9900] transition-all bg-white"
              >
                <option value="all">All Orders</option>
                {Object.entries(statusConfig).map(([key, val]) => (
                  <option key={key} value={key}>{val.label}</option>
                ))}
              </select>
            </div>

            {filteredOrders.length === 0 ? (
              <div className="bg-white rounded-xl border border-gray-200 p-8 text-center">
                <p className="text-gray-500">No orders match your search.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredOrders.map((order) => {
                  const status = statusConfig[order.status];
                  const StatusIcon = status.icon;
                  return (
                    <div key={order.id} className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                      {/* Header */}
                      <div className="px-5 py-3 bg-gray-50 border-b border-gray-200 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-4 text-xs text-gray-600 flex-wrap gap-y-1">
                          <div>
                            <span className="text-gray-400">ORDER PLACED</span>
                            <p className="text-gray-800 font-medium">
                              {new Date(order.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                            </p>
                          </div>
                          <div>
                            <span className="text-gray-400">TOTAL</span>
                            <p className="text-gray-800 font-medium">{formatINR(order.total + order.shipping)}</p>
                          </div>
                          <div>
                            <span className="text-gray-400">ORDER #</span>
                            <p className="text-gray-800 font-medium font-mono">{order.id}</p>
                          </div>
                        </div>
                        <span className={`flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full border ${status.color}`}>
                          <StatusIcon className="h-3.5 w-3.5" />
                          {status.label}
                        </span>
                      </div>

                      {/* Items */}
                      <div className="divide-y divide-gray-100">
                        {order.items.map((item) => (
                          <div key={item.id} className="px-5 py-4 flex gap-3 items-start">
                            <Link to={`/products/${item.id}`} className="shrink-0">
                              <img src={item.image} alt={item.name} className="w-16 h-16 object-cover rounded-lg border border-gray-100" />
                            </Link>
                            <div className="flex-1 min-w-0">
                              <Link to={`/products/${item.id}`}>
                                <p className="text-gray-900 text-sm hover:text-[#C7511F] line-clamp-2">{item.name}</p>
                              </Link>
                              <p className="text-gray-500 text-xs mt-0.5">Qty: {item.quantity}</p>
                              <p className="text-gray-700 text-sm mt-0.5">{formatINR(item.price)}</p>
                            </div>
                            <div className="flex flex-col gap-1.5 shrink-0">
                              <Link to={`/products/${item.id}`} className="text-[#007185] text-xs hover:underline whitespace-nowrap">
                                Buy Again
                              </Link>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Shipping info */}
                      <div className="px-5 py-3 border-t border-gray-100 bg-gray-50 flex flex-wrap items-center justify-between gap-2">
                        <p className="text-xs text-gray-500">
                          Delivered to: {order.shippingAddress.firstName} {order.shippingAddress.lastName}, {order.shippingAddress.city}
                        </p>
                        <div className="flex items-center gap-3">
                          {order.status === "delivered" && (
                            <button className="text-[#007185] text-xs hover:underline">Write a review</button>
                          )}
                          <Link
                            to={`/invoice/${order.id}`}
                            className="flex items-center gap-1 text-[#007185] text-xs hover:underline"
                          >
                            <FileText className="h-3.5 w-3.5" />
                            GST Invoice
                          </Link>
                        </div>
                        {order.notes && (
                          <p className="text-xs text-gray-500 w-full">Note: {order.notes}</p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}