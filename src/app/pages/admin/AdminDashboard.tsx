import { Package, ShoppingBag, Users, TrendingUp, Clock, CheckCircle, Truck, AlertCircle } from "lucide-react";
import { useOrders, OrderStatus } from "../../context/OrdersContext";
import { useProducts } from "../../context/ProductsContext";
import { formatINR } from "../../utils/currency";
import { Link } from "react-router";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

const statusColors: Record<OrderStatus, string> = {
  pending: "text-yellow-600 bg-yellow-50 border-yellow-200",
  confirmed: "text-blue-600 bg-blue-50 border-blue-200",
  processing: "text-indigo-600 bg-indigo-50 border-indigo-200",
  picked: "text-purple-600 bg-purple-50 border-purple-200",
  packed: "text-pink-600 bg-pink-50 border-pink-200",
  shipped: "text-orange-600 bg-orange-50 border-orange-200",
  delivered: "text-green-600 bg-green-50 border-green-200",
  cancelled: "text-red-600 bg-red-50 border-red-200",
};

// Generate last 7 days chart data from orders
function generateChartData(orders: ReturnType<typeof useOrders>["allOrders"]) {
  const days: { date: string; revenue: number; orders: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split("T")[0];
    const dayOrders = orders.filter((o) => o.createdAt.startsWith(dateStr) && o.status !== "cancelled");
    days.push({
      date: d.toLocaleDateString("en-IN", { month: "short", day: "numeric" }),
      revenue: dayOrders.reduce((sum, o) => sum + o.total, 0),
      orders: dayOrders.length,
    });
  }
  return days;
}

export function AdminDashboard() {
  const { allOrders } = useOrders();
  const { products } = useProducts();

  const totalRevenue = allOrders.filter((o) => o.status === "delivered").reduce((sum, o) => sum + o.total, 0);
  const totalOrders = allOrders.length;
  const pendingOrders = allOrders.filter((o) => o.status === "pending").length;
  const deliveredOrders = allOrders.filter((o) => o.status === "delivered").length;
  const uniqueCustomers = new Set(allOrders.map((o) => o.userId)).size;

  const chartData = generateChartData(allOrders);

  const recentOrders = [...allOrders].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 6);

  const ordersByStatus = Object.entries(
    allOrders.reduce((acc, o) => { acc[o.status] = (acc[o.status] || 0) + 1; return acc; }, {} as Record<string, number>)
  );

  const stats = [
    { label: "Total Revenue", value: formatINR(totalRevenue), icon: TrendingUp, color: "text-green-600", bg: "bg-green-50" },
    { label: "Total Orders", value: totalOrders.toString(), icon: Package, color: "text-blue-600", bg: "bg-blue-50" },
    { label: "Pending Orders", value: pendingOrders.toString(), icon: Clock, color: "text-yellow-600", bg: "bg-yellow-50" },
    { label: "Customers", value: uniqueCustomers.toString(), icon: Users, color: "text-purple-600", bg: "bg-purple-50" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-gray-900 text-2xl">Dashboard</h1>
        <p className="text-gray-500 text-sm mt-0.5">Welcome back! Here's what's happening in your store.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <div key={stat.label} className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-gray-500 text-xs mb-1">{stat.label}</p>
                <p className="text-gray-900 text-xl font-semibold">{stat.value}</p>
              </div>
              <div className={`${stat.bg} ${stat.color} p-2 rounded-lg`}>
                <stat.icon className="h-5 w-5" />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Revenue Chart */}
        <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm lg:col-span-2">
          <h2 className="text-gray-900 font-medium mb-4">Revenue — Last 7 Days</h2>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={chartData} barSize={28}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#9ca3af" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "#9ca3af" }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} />
              <Tooltip
                formatter={(value: number) => [formatINR(value), "Revenue"]}
                contentStyle={{ borderRadius: "8px", border: "1px solid #e5e7eb", fontSize: "12px" }}
              />
              <Bar dataKey="revenue" fill="#FF9900" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Order Status Breakdown */}
        <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
          <h2 className="text-gray-900 font-medium mb-4">Orders by Status</h2>
          <div className="space-y-2">
            {ordersByStatus.map(([status, count]) => (
              <div key={status} className="flex items-center justify-between">
                <span className={`text-xs font-medium px-2 py-0.5 rounded-full border capitalize ${statusColors[status as OrderStatus] || "text-gray-600 bg-gray-50 border-gray-200"}`}>
                  {status}
                </span>
                <div className="flex items-center gap-2">
                  <div className="w-16 bg-gray-100 rounded-full h-1.5 overflow-hidden">
                    <div className="bg-[#FF9900] h-full rounded-full" style={{ width: `${(count / totalOrders) * 100}%` }} />
                  </div>
                  <span className="text-gray-700 text-xs font-medium w-4 text-right">{count}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h2 className="text-gray-900 font-medium">Recent Orders</h2>
          <Link to="/admin/orders" className="text-[#007185] text-sm hover:underline">View all</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                {["Order ID", "Customer", "Date", "Items", "Amount", "Status", "Action"].map((h) => (
                  <th key={h} className="text-left px-4 py-3 text-xs text-gray-500 font-medium whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {recentOrders.map((order) => (
                <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3 font-mono text-xs text-gray-700">{order.id}</td>
                  <td className="px-4 py-3 text-gray-900 whitespace-nowrap">{order.customerName}</td>
                  <td className="px-4 py-3 text-gray-500 text-xs whitespace-nowrap">
                    {new Date(order.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                  </td>
                  <td className="px-4 py-3 text-gray-700 text-xs">{order.items.length} item{order.items.length !== 1 ? "s" : ""}</td>
                  <td className="px-4 py-3 text-gray-900 font-medium whitespace-nowrap">{formatINR(order.total + order.shipping)}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full border capitalize ${statusColors[order.status]}`}>
                      {order.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <Link to="/admin/orders" className="text-[#007185] text-xs hover:underline">Manage</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
