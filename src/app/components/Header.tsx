import { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router";
import {
  ShoppingCart, Search, Menu, X, MapPin, ChevronDown,
  User, Package, LogOut, LayoutDashboard, Heart, Phone
} from "lucide-react";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

const NAV_LINKS = [
  { label: "Smartphones",     path: "/products?category=smartphones" },
  { label: "Laptops",         path: "/products?category=laptops" },
  { label: "Televisions",     path: "/products?category=televisions" },
  { label: "Refrigerators",   path: "/products?category=refrigerators" },
  { label: "ACs",             path: "/products?category=air_conditioners" },
  { label: "Washing Machines",path: "/products?category=washing_machines" },
  { label: "Audio",           path: "/products?category=audio" },
  { label: "Cameras",         path: "/products?category=cameras" },
  { label: "Smartwatches",    path: "/products?category=smartwatches" },
  { label: "Accessories",     path: "/products?category=accessories" },
];

export function Header() {
  const { totalItems } = useCart();
  const { user, signOut, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const accountRef = useRef<HTMLDivElement>(null);

  // Close account menu on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) {
        setAccountMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery("");
    }
  };

  const handleSignOut = () => {
    signOut();
    setAccountMenuOpen(false);
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-50 w-full">
      {/* Top Bar */}
      <div className="bg-[#131921] text-white">
        <div className="max-w-[1400px] mx-auto px-3 py-2 flex items-center gap-2">
          {/* Logo */}
          <Link to="/" className="flex items-center mr-1 p-1 rounded hover:outline hover:outline-1 hover:outline-white shrink-0">
            <div className="text-white select-none leading-none">
              <span className="text-xl font-extrabold tracking-tight">shop</span>
              <span className="text-[#FF9900] text-xl font-extrabold tracking-tight">zone</span>
            </div>
          </Link>

          {/* Deliver To */}
          <div className="hidden lg:flex flex-col items-start cursor-pointer p-1 rounded hover:outline hover:outline-1 hover:outline-white shrink-0">
            <span className="text-[#ccc] text-[10px]">Deliver to</span>
            <div className="flex items-center gap-0.5">
              <MapPin className="h-3 w-3" />
              <span className="text-white text-xs font-bold">India</span>
            </div>
          </div>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className="flex flex-1 h-10 rounded-md overflow-hidden mx-1">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search electronics, mobiles, appliances..."
              className="flex-1 px-3 bg-white text-gray-900 text-sm outline-none min-w-0 placeholder:text-gray-400"
            />
            <button
              type="submit"
              className="bg-[#FF9900] hover:bg-[#e88b00] px-4 flex items-center justify-center transition-colors shrink-0"
            >
              <Search className="h-5 w-5 text-gray-900" />
            </button>
          </form>

          {/* Account */}
          <div ref={accountRef} className="relative hidden sm:block shrink-0">
            <button
              onClick={() => setAccountMenuOpen(!accountMenuOpen)}
              className="flex flex-col items-start cursor-pointer p-1.5 rounded hover:outline hover:outline-1 hover:outline-white"
            >
              <span className="text-[#ccc] text-[10px]">
                {user ? `Hello, ${user.name.split(" ")[0]}` : "Hello, sign in"}
              </span>
              <div className="flex items-center gap-0.5">
                <span className="text-white text-xs font-bold">Account</span>
                <ChevronDown className="h-3 w-3" />
              </div>
            </button>

            {accountMenuOpen && (
              <div className="absolute right-0 top-full mt-1 w-52 bg-white rounded-lg shadow-xl border border-gray-200 py-1 z-50">
                {user ? (
                  <>
                    <div className="px-4 py-2 border-b border-gray-100">
                      <p className="text-gray-900 text-sm font-medium truncate">{user.name}</p>
                      <p className="text-gray-500 text-xs truncate">{user.email}</p>
                    </div>
                    {isAdmin && (
                      <Link
                        to="/admin"
                        onClick={() => setAccountMenuOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                      >
                        <LayoutDashboard className="h-4 w-4 text-[#FF9900]" />
                        Admin Panel
                      </Link>
                    )}
                    <Link
                      to="/my-orders"
                      onClick={() => setAccountMenuOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                      <Package className="h-4 w-4 text-gray-500" />
                      My Orders
                    </Link>
                    <button
                      onClick={handleSignOut}
                      className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors"
                    >
                      <LogOut className="h-4 w-4" />
                      Sign Out
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      to="/signin"
                      onClick={() => setAccountMenuOpen(false)}
                      className="block px-4 py-2.5 text-sm text-white bg-[#FF9900] hover:bg-[#e88b00] text-center font-medium transition-colors"
                    >
                      Sign In
                    </Link>
                    <div className="px-4 py-2 text-xs text-gray-600 text-center">
                      New customer?{" "}
                      <Link
                        to="/register"
                        onClick={() => setAccountMenuOpen(false)}
                        className="text-[#007185] hover:underline font-medium"
                      >
                        Register here
                      </Link>
                    </div>
                    <div className="border-t border-gray-100 mt-1 pt-1">
                      <Link
                        to="/my-orders"
                        onClick={() => setAccountMenuOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                      >
                        <Package className="h-4 w-4 text-gray-500" />
                        My Orders
                      </Link>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Orders */}
          <Link to="/my-orders" className="hidden md:flex flex-col items-start cursor-pointer p-1 rounded hover:outline hover:outline-1 hover:outline-white shrink-0">
            <span className="text-[#ccc] text-[10px]">Returns</span>
            <span className="text-white text-xs font-bold">& Orders</span>
          </Link>

          {/* Cart */}
          <Link to="/cart" className="flex items-end gap-1 p-1 rounded hover:outline hover:outline-1 hover:outline-white relative shrink-0">
            <div className="relative">
              <ShoppingCart className="h-8 w-8 text-white" />
              <span className="absolute -top-1 -right-1 bg-[#FF9900] text-[#131921] text-[10px] font-bold rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-0.5">
                {totalItems}
              </span>
            </div>
            <span className="text-white text-xs font-bold hidden sm:inline">Cart</span>
          </Link>

          {/* Mobile hamburger */}
          <button
            className="md:hidden p-1 text-white"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Nav Bar – category links */}
      <div className="bg-[#232F3E] text-white">
        <div className="max-w-[1400px] mx-auto px-3 py-1.5 flex items-center gap-0.5 overflow-x-auto">
          <Link to="/products" className="flex items-center gap-1 px-2 py-1 rounded hover:outline hover:outline-1 hover:outline-white text-xs whitespace-nowrap shrink-0">
            <Menu className="h-3.5 w-3.5" />
            All
          </Link>
          {NAV_LINKS.map((item) => (
            <Link
              key={item.label}
              to={item.path}
              className="px-2 py-1 rounded hover:outline hover:outline-1 hover:outline-white text-xs whitespace-nowrap shrink-0"
            >
              {item.label}
            </Link>
          ))}
          {user && (
            <Link
              to="/my-orders"
              className="px-2 py-1 rounded hover:outline hover:outline-1 hover:outline-white text-xs whitespace-nowrap shrink-0 text-[#FF9900]"
            >
              My Orders
            </Link>
          )}
          {isAdmin && (
            <Link
              to="/admin"
              className="px-2 py-1 rounded hover:outline hover:outline-1 hover:outline-white text-xs whitespace-nowrap shrink-0 text-[#FF9900] font-medium"
            >
              ⚙ Admin
            </Link>
          )}
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="bg-[#232F3E] text-white px-4 py-4 flex flex-col gap-3 md:hidden border-t border-[#131921]">
          {user ? (
            <>
              <div className="flex items-center gap-2 pb-2 border-b border-[#37475A]">
                <div className="w-8 h-8 rounded-full bg-[#FF9900] text-[#131921] flex items-center justify-center text-sm font-bold">
                  {user.avatar || user.name[0]}
                </div>
                <div>
                  <p className="text-sm font-medium">{user.name}</p>
                  <p className="text-[11px] text-gray-400">{user.email}</p>
                </div>
              </div>
              {isAdmin && (
                <Link to="/admin" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-2 text-sm text-[#FF9900]">
                  <LayoutDashboard className="h-4 w-4" /> Admin Panel
                </Link>
              )}
              <Link to="/my-orders" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-2 text-sm">
                <Package className="h-4 w-4" /> My Orders
              </Link>
              <button onClick={() => { handleSignOut(); setMobileMenuOpen(false); }} className="flex items-center gap-2 text-sm text-red-400">
                <LogOut className="h-4 w-4" /> Sign Out
              </button>
            </>
          ) : (
            <>
              <Link to="/signin" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-2 text-sm">
                <User className="h-4 w-4" /> Sign In
              </Link>
              <Link to="/register" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-2 text-sm">
                <User className="h-4 w-4" /> Create Account
              </Link>
            </>
          )}
          <div className="border-t border-[#37475A] pt-2">
            <p className="text-[11px] text-gray-400 mb-2 uppercase tracking-wide">Categories</p>
            <div className="grid grid-cols-2 gap-1.5">
              {NAV_LINKS.map((item) => (
                <Link
                  key={item.label}
                  to={item.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-sm text-gray-300 hover:text-white py-1"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
          <div className="border-t border-[#37475A] pt-2 flex items-center gap-2 text-xs text-gray-400">
            <Phone className="h-3.5 w-3.5" />
            Support: 1800-123-4567 (Toll Free)
          </div>
        </div>
      )}
    </header>
  );
}
