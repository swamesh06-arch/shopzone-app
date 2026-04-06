import { Link, useNavigate } from "react-router";
import { Trash2, Minus, Plus, ShoppingCart, ArrowRight, Shield, Truck, Tag, X, Check } from "lucide-react";
import { useState } from "react";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { useOfferings } from "../context/OfferingsContext";
import { useProducts } from "../context/ProductsContext";
import { ProductCard } from "../components/ProductCard";
import { formatINR, FREE_SHIPPING_THRESHOLD, SHIPPING_CHARGE, calculateOrderGST } from "../utils/currency";
import { toast } from "sonner";

export function Cart() {
  const { items, removeItem, updateQuantity, totalItems, totalPrice } = useCart();
  const { applyCoupon } = useOfferings();
  const { activeProducts } = useProducts();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discount: number } | null>(null);
  const [couponError, setCouponError] = useState("");
  const [couponLoading, setCouponLoading] = useState(false);

  const shipping = totalPrice >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_CHARGE;
  const couponDiscount = appliedCoupon?.discount ?? 0;
  const gstInfo = calculateOrderGST(items.map((i) => ({ price: i.price, quantity: i.quantity, category: i.category })));
  const grandTotal = totalPrice + shipping - couponDiscount;

  const suggested = activeProducts.filter((p) => !items.some((i) => i.id === p.id)).slice(0, 4);

  const handleApplyCoupon = () => {
    const code = couponCode.trim().toUpperCase();
    if (!code) return;
    setCouponError("");
    setCouponLoading(true);
    setTimeout(() => {
      const result = applyCoupon(code, totalPrice);
      setCouponLoading(false);
      if (result.valid) {
        setAppliedCoupon({ code, discount: result.discount });
        toast.success(`Coupon applied! You saved ${formatINR(result.discount)}`);
        setCouponCode("");
      } else {
        setCouponError(result.error || "Invalid coupon code.");
        toast.error(result.error || "Invalid coupon code.");
      }
    }, 500);
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-[#EAEDED]">
        <div className="max-w-[1400px] mx-auto px-4 py-12">
          <div className="bg-white rounded-xl p-12 text-center border border-gray-200 shadow-sm max-w-lg mx-auto">
            <ShoppingCart className="h-20 w-20 text-gray-200 mx-auto mb-4" />
            <h2 className="text-gray-900 text-2xl mb-2">Your cart is empty</h2>
            <p className="text-gray-500 mb-6">Add items to get started.</p>
            <Link to="/products" className="inline-flex items-center gap-2 bg-[#FF9900] hover:bg-[#e88b00] text-[#131921] font-medium px-6 py-3 rounded-full transition-colors">
              Continue Shopping <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          {suggested.length > 0 && (
            <div className="mt-8">
              <h2 className="text-gray-900 text-xl mb-4">You might like</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {suggested.map((p) => <ProductCard key={p.id} product={p} />)}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#EAEDED]">
      <div className="max-w-[1400px] mx-auto px-4 py-5">
        <h1 className="text-gray-900 text-2xl mb-5">Shopping Cart</h1>

        <div className="flex flex-col lg:flex-row gap-5 items-start">
          {/* Cart Items */}
          <div className="flex-1 min-w-0 space-y-3">
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
              <div className="px-5 py-3 border-b border-gray-100 flex items-center justify-between">
                <span className="text-gray-500 text-sm">{totalItems} item{totalItems !== 1 ? "s" : ""} in cart</span>
                <span className="text-gray-700 text-sm font-medium">Subtotal: {formatINR(totalPrice)}</span>
              </div>

              {items.map((item, idx) => (
                <div key={item.id} className={`px-5 py-4 flex gap-4 ${idx !== items.length - 1 ? "border-b border-gray-100" : ""}`}>
                  <Link to={`/products/${item.id}`} className="shrink-0">
                    <img src={item.image} alt={item.name} className="w-20 h-20 object-cover rounded-lg border border-gray-100" />
                  </Link>
                  <div className="flex-1 min-w-0">
                    <Link to={`/products/${item.id}`}>
                      <h3 className="text-gray-900 text-sm hover:text-[#C7511F] line-clamp-2 mb-0.5">{item.name}</h3>
                    </Link>
                    <p className="text-green-600 text-xs mb-0.5">In Stock</p>
                    <p className="text-[#007185] text-xs mb-3">FREE Delivery | GST Invoice included</p>
                    <div className="flex items-center gap-3 flex-wrap">
                      <div className="flex items-center border border-gray-300 rounded">
                        <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="px-2.5 py-1.5 hover:bg-gray-100 transition-colors"><Minus className="h-3.5 w-3.5" /></button>
                        <span className="px-3 py-1.5 border-x border-gray-300 text-sm min-w-[2.5rem] text-center">{item.quantity}</span>
                        <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="px-2.5 py-1.5 hover:bg-gray-100 transition-colors"><Plus className="h-3.5 w-3.5" /></button>
                      </div>
                      <span className="text-gray-300">|</span>
                      <button onClick={() => { removeItem(item.id); toast.info("Item removed from cart"); }} className="flex items-center gap-1 text-[#C7511F] text-xs hover:underline">
                        <Trash2 className="h-3.5 w-3.5" /> Delete
                      </button>
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-gray-900 font-medium">{formatINR(item.price * item.quantity)}</p>
                    <p className="text-gray-500 text-xs">{formatINR(item.price)} each</p>
                  </div>
                </div>
              ))}

              <div className="px-5 py-3 border-t border-gray-100 text-right">
                <span className="text-gray-700 text-sm">
                  Subtotal ({totalItems} item{totalItems !== 1 ? "s" : ""}): <span className="font-bold text-gray-900">{formatINR(totalPrice)}</span>
                </span>
              </div>
            </div>

            {/* Coupon */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
              <h3 className="text-gray-900 text-sm font-medium mb-3 flex items-center gap-2">
                <Tag className="h-4 w-4 text-[#FF9900]" /> Apply Coupon
              </h3>
              {appliedCoupon ? (
                <div className="flex items-center justify-between bg-green-50 border border-green-200 rounded-lg px-3 py-2.5">
                  <div className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-green-600" />
                    <div>
                      <p className="text-green-700 text-sm font-medium">{appliedCoupon.code} applied</p>
                      <p className="text-green-600 text-xs">You save {formatINR(appliedCoupon.discount)}</p>
                    </div>
                  </div>
                  <button onClick={() => { setAppliedCoupon(null); toast.info("Coupon removed"); }} className="text-gray-400 hover:text-gray-600">
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={couponCode}
                      onChange={(e) => { setCouponCode(e.target.value.toUpperCase()); setCouponError(""); }}
                      onKeyDown={(e) => e.key === "Enter" && handleApplyCoupon()}
                      placeholder="Enter coupon code"
                      className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#FF9900] font-mono uppercase transition-all"
                    />
                    <button
                      onClick={handleApplyCoupon}
                      disabled={couponLoading || !couponCode.trim()}
                      className="bg-[#FF9900] hover:bg-[#e88b00] disabled:bg-gray-200 text-[#131921] font-medium px-4 py-2 rounded-lg text-sm transition-colors"
                    >
                      {couponLoading ? "..." : "Apply"}
                    </button>
                  </div>
                  {couponError && <p className="text-red-600 text-xs mt-1.5">{couponError}</p>}
                </div>
              )}
            </div>
          </div>

          {/* Order Summary */}
          <div className="w-full lg:w-80 shrink-0 space-y-3">
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 space-y-3">
              {!user && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-3">
                  <p className="text-xs text-blue-700">
                    <strong>Sign in required</strong> to proceed with checkout and track your orders.
                  </p>
                </div>
              )}
              <div className="flex items-center gap-2 text-green-700 text-sm">
                <Shield className="h-4 w-4" />
                <span>Your order is protected</span>
              </div>

              <div className="border-t border-gray-100 pt-3 space-y-2">
                <div className="flex justify-between text-sm text-gray-700">
                  <span>MRP Total ({totalItems} items)</span>
                  <span>{formatINR(totalPrice)}</span>
                </div>
                {appliedCoupon && (
                  <div className="flex justify-between text-sm text-green-600">
                    <span>Coupon Discount ({appliedCoupon.code})</span>
                    <span>-{formatINR(couponDiscount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm text-gray-700">
                  <span>Delivery Charges</span>
                  <span className={shipping === 0 ? "text-green-600" : ""}>
                    {shipping === 0 ? "FREE" : formatINR(shipping)}
                  </span>
                </div>
                <div className="text-xs text-gray-500 border border-dashed border-gray-200 rounded p-2 space-y-0.5">
                  <p className="text-gray-600 font-medium mb-1">GST Breakdown:</p>
                  <div className="flex justify-between"><span>Taxable Amount</span><span>{formatINR(gstInfo.taxable)}</span></div>
                  <div className="flex justify-between"><span>CGST</span><span>{formatINR(gstInfo.cgst)}</span></div>
                  <div className="flex justify-between"><span>SGST</span><span>{formatINR(gstInfo.sgst)}</span></div>
                </div>
                <div className="border-t border-gray-200 pt-2 flex justify-between font-bold text-gray-900">
                  <span>Total Amount</span>
                  <span>{formatINR(grandTotal)}</span>
                </div>
                {couponDiscount > 0 && (
                  <p className="text-green-600 text-xs">You save {formatINR(couponDiscount)} with coupon!</p>
                )}
              </div>

              {totalPrice < FREE_SHIPPING_THRESHOLD && (
                <div className="flex items-center gap-2 text-[#007185] text-xs bg-blue-50 px-3 py-2 rounded">
                  <Truck className="h-3.5 w-3.5 shrink-0" />
                  Add {formatINR(FREE_SHIPPING_THRESHOLD - totalPrice)} more for FREE delivery!
                </div>
              )}
              {totalPrice >= FREE_SHIPPING_THRESHOLD && (
                <div className="flex items-center gap-2 text-green-600 text-xs bg-green-50 px-3 py-2 rounded">
                  <Truck className="h-3.5 w-3.5 shrink-0" />
                  Your order qualifies for FREE delivery!
                </div>
              )}

              <button
                onClick={() => {
                  if (!user) {
                    toast.info("Please sign in to continue checkout");
                    navigate("/signin?redirect=/checkout");
                  } else {
                    navigate("/checkout");
                  }
                }}
                className="w-full bg-[#FF9900] hover:bg-[#e88b00] text-[#131921] font-medium py-3 rounded-full transition-colors text-sm"
              >
                {user ? `Proceed to Checkout (${totalItems} item${totalItems !== 1 ? "s" : ""})` : "Sign In to Checkout"}
              </button>
              <Link to="/products" className="block text-center text-[#007185] hover:underline text-sm">
                Continue Shopping
              </Link>
            </div>

            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
              <h4 className="text-gray-700 text-sm font-medium mb-2">Accepted Payments</h4>
              <div className="flex gap-2 flex-wrap">
                {["UPI", "Debit Card", "Credit Card", "Net Banking", "EMI", "Wallet"].map((pm) => (
                  <span key={pm} className="border border-gray-200 rounded px-2 py-0.5 text-xs text-gray-600">{pm}</span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {suggested.length > 0 && (
          <div className="mt-8">
            <h2 className="text-gray-900 text-xl mb-4">Customers also bought</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {suggested.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}