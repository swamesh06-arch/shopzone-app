import { Outlet, Link, useLocation, useNavigate } from "react-router";
import { LayoutDashboard, ShoppingBag, Package, Tag, LogOut, ChevronRight, Menu, X, Bell, Users } from "lucide-react";
import { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useOrders } from "../../context/OrdersContext";

const navItems = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { to: "/admin/orders", label: "Orders", icon: Package },
  { to: "/admin/products", label: "Products", icon: ShoppingBag },
  { to: "/admin/offerings", label: "Offerings", icon: Tag },
  { to: "/admin/users", label: "Users", icon: Users },
];

export function AdminRoot() {
  const { user, signOut, isAdmin } = useAuth();
  const { allOrders } = useOrders();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Redirect non-admin
  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="bg-white rounded-xl p-10 text-center shadow-md max-w-sm border border-gray-200">
          <div className="text-4xl mb-3">🔒</div>
          <h2 className="text-gray-900 text-xl mb-2">Admin Access Only</h2>
          <p className="text-gray-500 text-sm mb-5">You need admin privileges to access this area.</p>
          <div className="space-y-2">
            <Link to="/signin" className="block bg-[#FF9900] hover:bg-[#e88b00] text-[#131921] text-sm font-medium py-2.5 px-6 rounded-full transition-colors">Sign In as Admin</Link>
            <Link to="/" className="block text-[#007185] text-sm hover:underline">Back to Store</Link>
          </div>
        </div>
      </div>
    );
  }

  const pendingOrders = allOrders.filter((o) => o.status === "pending" || o.status === "confirmed").length;

  const isActive = (item: typeof navItems[0]) => {
    if (item.exact) return location.pathname === item.to;
    return location.pathname.startsWith(item.to);
  };

  const handleSignOut = () => { signOut(); navigate("/"); };

  return (
    <div className="flex h-screen bg-gray-100 overflow-hidden">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/40 z-40 md:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`fixed md:static inset-y-0 left-0 z-50 w-64 bg-[#131921] text-white flex flex-col transition-transform duration-300 ${sidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}`}>
        {/* Logo */}
        <div className="px-5 py-4 border-b border-[#232F3E] flex items-center justify-between">
          <div>
            <div className="text-lg"><span className="font-extrabold">shop</span><span className="text-[#FF9900] font-extrabold">zone</span></div>
            <p className="text-[10px] text-gray-400 uppercase tracking-wider mt-0.5">Admin Panel</p>
          </div>
          <button className="md:hidden text-gray-400 hover:text-white" onClick={() => setSidebarOpen(false)}>
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Admin Profile */}
        <div className="px-4 py-3 border-b border-[#232F3E]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-[#FF9900] text-[#131921] flex items-center justify-center text-sm font-bold shrink-0">
              {user?.avatar || "SA"}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium text-white line-clamp-1">{user?.name}</p>
              <p className="text-xs text-gray-400">Administrator</p>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center justify-between px-3 py-2.5 rounded-lg transition-colors text-sm ${
                isActive(item)
                  ? "bg-[#FF9900] text-[#131921] font-medium"
                  : "text-gray-300 hover:bg-[#232F3E] hover:text-white"
              }`}
            >
              <div className="flex items-center gap-3">
                <item.icon className="h-4 w-4 shrink-0" />
                {item.label}
              </div>
              {item.label === "Orders" && pendingOrders > 0 && (
                <span className="bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">{pendingOrders}</span>
              )}
            </Link>
          ))}
        </nav>

        {/* Bottom */}
        <div className="px-3 py-4 border-t border-[#232F3E] space-y-1">
          <Link to="/" className="flex items-center gap-3 px-3 py-2 text-gray-400 hover:text-white hover:bg-[#232F3E] rounded-lg text-sm transition-colors">
            <ShoppingBag className="h-4 w-4" />
            View Store
          </Link>
          <button onClick={handleSignOut} className="flex items-center gap-3 w-full px-3 py-2 text-gray-400 hover:text-red-400 hover:bg-[#232F3E] rounded-lg text-sm transition-colors">
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <header className="bg-white border-b border-gray-200 px-4 md:px-6 py-3 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <button onClick={() => setSidebarOpen(true)} className="md:hidden text-gray-500 hover:text-gray-700">
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-1 text-xs text-gray-400">
              <Link to="/admin" className="hover:text-gray-600">Admin</Link>
              {location.pathname !== "/admin" && (
                <>
                  <ChevronRight className="h-3 w-3" />
                  <span className="text-gray-600 capitalize">{location.pathname.split("/")[2]}</span>
                </>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            {pendingOrders > 0 && (
              <div className="relative">
                <Bell className="h-5 w-5 text-gray-500" />
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[9px] font-bold rounded-full w-4 h-4 flex items-center justify-center">{pendingOrders}</span>
              </div>
            )}
            <div className="w-8 h-8 rounded-full bg-[#FF9900] text-[#131921] flex items-center justify-center text-sm font-bold">
              {user?.avatar || "SA"}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
