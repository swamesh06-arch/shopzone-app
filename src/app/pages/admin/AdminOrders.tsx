import { useState } from "react";
import { Search, Eye, X, ChevronDown, Package, Truck, CheckCircle, Clock, RotateCcw, Box, XCircle, FileText } from "lucide-react";
import { useOrders, OrderStatus, Order } from "../../context/OrdersContext";
import { formatINR } from "../../utils/currency";
import { toast } from "sonner";
import { Link } from "react-router";

const ALL_STATUSES: OrderStatus[] = ["pending", "confirmed", "processing", "picked", "packed", "shipped", "delivered", "cancelled"];

const statusConfig: Record<OrderStatus, { label: string; color: string; next?: OrderStatus[] }> = {
  pending: { label: "Pending", color: "text-yellow-700 bg-yellow-50 border-yellow-200", next: ["confirmed", "cancelled"] },
  confirmed: { label: "Confirmed", color: "text-blue-700 bg-blue-50 border-blue-200", next: ["processing", "cancelled"] },
  processing: { label: "Processing", color: "text-indigo-700 bg-indigo-50 border-indigo-200", next: ["picked", "cancelled"] },
  picked: { label: "Picked", color: "text-purple-700 bg-purple-50 border-purple-200", next: ["packed"] },
  packed: { label: "Packed", color: "text-pink-700 bg-pink-50 border-pink-200", next: ["shipped"] },
  shipped: { label: "Shipped", color: "text-orange-700 bg-orange-50 border-orange-200", next: ["delivered"] },
  delivered: { label: "Delivered", color: "text-green-700 bg-green-50 border-green-200" },
  cancelled: { label: "Cancelled", color: "text-red-700 bg-red-50 border-red-200" },
};

function OrderDetailModal({ order, onClose, onUpdateStatus }: { order: Order; onClose: () => void; onUpdateStatus: (status: OrderStatus, notes?: string) => void }) {
  const [selectedStatus, setSelectedStatus] = useState<OrderStatus>(order.status);
  const [notes, setNotes] = useState(order.notes || "");
  const config = statusConfig[order.status];

  const handleUpdate = () => {
    if (selectedStatus !== order.status) {
      onUpdateStatus(selectedStatus, notes);
      toast.success(`Order ${order.id} updated to "${statusConfig[selectedStatus].label}"`);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 sticky top-0 bg-white">
          <div>
            <h2 className="text-gray-900 font-semibold">Order {order.id}</h2>
            <p className="text-gray-500 text-xs mt-0.5">Placed on {new Date(order.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X className="h-5 w-5" /></button>
        </div>

        <div className="px-6 py-5 space-y-5">
          {/* Current Status */}
          <div className="flex items-center gap-2">
            <span className={`text-sm font-medium px-3 py-1 rounded-full border ${config.color}`}>{config.label}</span>
            <span className="text-gray-400 text-xs">Last updated: {new Date(order.updatedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</span>
          </div>

          {/* Customer Info */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-gray-50 rounded-lg p-3">
              <p className="text-xs text-gray-500 mb-1">Customer</p>
              <p className="text-sm font-medium text-gray-900">{order.customerName}</p>
              <p className="text-xs text-gray-500">{order.customerEmail}</p>
              <p className="text-xs text-gray-500">+91 {order.shippingAddress.phone}</p>
            </div>
            <div className="bg-gray-50 rounded-lg p-3">
              <p className="text-xs text-gray-500 mb-1">Shipping Address</p>
              <p className="text-xs text-gray-700">
                {order.shippingAddress.address}<br />
                {order.shippingAddress.city}, {order.shippingAddress.state}<br />
                Pincode: {order.shippingAddress.pincode}
              </p>
            </div>
          </div>

          {/* Items */}
          <div>
            <p className="text-sm font-medium text-gray-900 mb-3">Order Items ({order.items.length})</p>
            <div className="space-y-2">
              {order.items.map((item) => (
                <div key={item.id} className="flex gap-3 items-center border border-gray-100 rounded-lg p-3">
                  <img src={item.image} alt={item.name} className="w-14 h-14 object-cover rounded-lg shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-900 line-clamp-1">{item.name}</p>
                    <p className="text-xs text-gray-500 capitalize">{item.category}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-medium text-gray-900">{formatINR(item.price * item.quantity)}</p>
                    <p className="text-xs text-gray-500">Qty: {item.quantity} × {formatINR(item.price)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Payment */}
          <div className="flex justify-between items-center bg-gray-50 rounded-lg p-3">
            <div className="text-sm text-gray-600 space-y-0.5">
              <p>Payment: <span className="font-medium text-gray-900">{order.paymentMethod}</span></p>
              <p>Shipping: <span className="font-medium text-gray-900">{order.shipping === 0 ? "FREE" : formatINR(order.shipping)}</span></p>
            </div>
            <div className="text-right">
              <p className="text-xs text-gray-500">Order Total</p>
              <p className="text-xl font-bold text-gray-900">{formatINR(order.total + order.shipping)}</p>
            </div>
          </div>

          {/* Update Status */}
          {config.next && config.next.length > 0 && (
            <div className="border border-gray-200 rounded-xl p-4 space-y-3">
              <p className="text-sm font-medium text-gray-900">Update Order Status</p>
              <div className="grid grid-cols-2 gap-2">
                {config.next.map((nextStatus) => (
                  <button
                    key={nextStatus}
                    onClick={() => setSelectedStatus(nextStatus)}
                    className={`p-2 text-sm rounded-lg border transition-colors ${selectedStatus === nextStatus ? `${statusConfig[nextStatus].color} border-current` : "border-gray-200 text-gray-600 hover:border-gray-300"}`}
                  >
                    {statusConfig[nextStatus].label}
                  </button>
                ))}
              </div>
              <div>
                <label className="text-xs text-gray-500 mb-1 block">Admin Notes (optional)</label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Add notes about this status update..."
                  rows={2}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#FF9900] transition-all resize-none"
                />
              </div>
              <button
                onClick={handleUpdate}
                disabled={selectedStatus === order.status}
                className="w-full bg-[#FF9900] hover:bg-[#e88b00] disabled:bg-gray-200 disabled:text-gray-400 text-[#131921] font-medium py-2 rounded-lg text-sm transition-colors"
              >
                Update to "{statusConfig[selectedStatus].label}"
              </button>
            </div>
          )}

          {order.notes && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg px-3 py-2">
              <p className="text-xs text-blue-600 font-medium mb-0.5">Admin Note:</p>
              <p className="text-xs text-blue-700">{order.notes}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function AdminOrders() {
  const { allOrders, updateOrderStatus } = useOrders();
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<OrderStatus | "all">("all");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const filtered = allOrders.filter((o) => {
    const matchSearch = !search || o.id.toLowerCase().includes(search.toLowerCase()) || o.customerName.toLowerCase().includes(search.toLowerCase()) || o.customerEmail.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === "all" || o.status === filterStatus;
    return matchSearch && matchStatus;
  }).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const handleUpdateStatus = (orderId: string, status: OrderStatus, notes?: string) => {
    updateOrderStatus(orderId, status, notes);
  };

  const quickUpdate = (order: Order, status: OrderStatus) => {
    updateOrderStatus(order.id, status);
    toast.success(`Order ${order.id} → ${statusConfig[status].label}`);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-gray-900 text-2xl">Orders</h1>
          <p className="text-gray-500 text-sm">{allOrders.length} total orders</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by order ID or customer name..."
            className="w-full border border-gray-200 rounded-lg pl-9 pr-3 py-2 text-sm outline-none focus:border-[#FF9900] transition-all"
          />
        </div>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value as OrderStatus | "all")}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#FF9900] bg-white"
        >
          <option value="all">All Status</option>
          {ALL_STATUSES.map((s) => <option key={s} value={s}>{statusConfig[s].label}</option>)}
        </select>
      </div>

      {/* Status tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {[{ value: "all", label: `All (${allOrders.length})` }, ...ALL_STATUSES.map((s) => ({ value: s, label: `${statusConfig[s].label} (${allOrders.filter((o) => o.status === s).length})` }))].map((tab) => (
          <button
            key={tab.value}
            onClick={() => setFilterStatus(tab.value as OrderStatus | "all")}
            className={`px-3 py-1.5 rounded-lg text-xs whitespace-nowrap border transition-colors ${filterStatus === tab.value ? "bg-[#FF9900] text-[#131921] border-[#FF9900] font-medium" : "bg-white text-gray-600 border-gray-200 hover:border-gray-300"}`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                {["Order ID", "Customer", "Date", "Items", "Amount", "Payment", "Status", "Actions"].map((h) => (
                  <th key={h} className="text-left px-4 py-3 text-xs text-gray-500 font-medium whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.length === 0 ? (
                <tr><td colSpan={8} className="text-center py-10 text-gray-400">No orders found</td></tr>
              ) : filtered.map((order) => (
                <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3 font-mono text-xs text-gray-700 whitespace-nowrap">{order.id}</td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <p className="text-gray-900 font-medium">{order.customerName}</p>
                    <p className="text-gray-400 text-xs">{order.customerEmail}</p>
                  </td>
                  <td className="px-4 py-3 text-gray-500 text-xs whitespace-nowrap">
                    {new Date(order.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                  </td>
                  <td className="px-4 py-3 text-gray-700 text-xs">{order.items.length} item{order.items.length !== 1 ? "s" : ""}</td>
                  <td className="px-4 py-3 font-medium text-gray-900 whitespace-nowrap">{formatINR(order.total + order.shipping)}</td>
                  <td className="px-4 py-3 text-gray-500 text-xs">{order.paymentMethod}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full border capitalize whitespace-nowrap ${statusConfig[order.status].color}`}>
                      {statusConfig[order.status].label}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setSelectedOrder(order)}
                        className="text-[#007185] hover:text-[#C7511F] text-xs hover:underline flex items-center gap-0.5"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        View
                      </button>
                      <Link
                        to={`/invoice/${order.id}`}
                        target="_blank"
                        className="text-gray-500 hover:text-gray-700 text-xs flex items-center gap-0.5 hover:underline"
                      >
                        <FileText className="h-3.5 w-3.5" />
                        Invoice
                      </Link>
                      {statusConfig[order.status].next && statusConfig[order.status].next!.length > 0 && (
                        <button
                          onClick={() => quickUpdate(order, statusConfig[order.status].next![0])}
                          className="bg-[#FF9900]/10 hover:bg-[#FF9900]/20 text-[#FF9900] text-xs px-2 py-0.5 rounded transition-colors whitespace-nowrap"
                        >
                          → {statusConfig[statusConfig[order.status].next![0]].label}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selectedOrder && (
        <OrderDetailModal
          order={selectedOrder}
          onClose={() => setSelectedOrder(null)}
          onUpdateStatus={(status, notes) => handleUpdateStatus(selectedOrder.id, status, notes)}
        />
      )}
    </div>
  );
}