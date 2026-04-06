import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router";
import { ChevronRight, Lock, Truck, CreditCard, Check, Tag, X } from "lucide-react";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { useOrders } from "../context/OrdersContext";
import { useOfferings } from "../context/OfferingsContext";
import { formatINR, FREE_SHIPPING_THRESHOLD, SHIPPING_CHARGE, calculateOrderGST } from "../utils/currency";
import { toast } from "sonner";

type Step = "shipping" | "payment" | "review";

const INDIAN_STATES = [
  "Andhra Pradesh","Arunachal Pradesh","Assam","Bihar","Chhattisgarh","Goa","Gujarat","Haryana",
  "Himachal Pradesh","Jharkhand","Karnataka","Kerala","Madhya Pradesh","Maharashtra","Manipur",
  "Meghalaya","Mizoram","Nagaland","Odisha","Punjab","Rajasthan","Sikkim","Tamil Nadu","Telangana",
  "Tripura","Uttar Pradesh","Uttarakhand","West Bengal","Delhi","Jammu and Kashmir","Ladakh",
  "Puducherry","Chandigarh","Dadra and Nagar Haveli","Daman and Diu","Lakshadweep",
];

const PAYMENT_METHODS = [
  { id: "upi", label: "UPI (PhonePe, GPay, Paytm)", icon: "📱" },
  { id: "credit_card", label: "Credit Card", icon: "💳" },
  { id: "debit_card", label: "Debit Card", icon: "🏦" },
  { id: "net_banking", label: "Net Banking", icon: "🏛" },
  { id: "emi", label: "No-Cost EMI", icon: "📆" },
  { id: "cod", label: "Cash on Delivery", icon: "💵" },
];

export function Checkout() {
  const { items, totalPrice, totalItems, clearCart } = useCart();
  const { user } = useAuth();
  const { placeOrder } = useOrders();
  const { applyCoupon } = useOfferings();
  const navigate = useNavigate();

  // Require authentication for checkout
  useEffect(() => {
    if (!user) {
      toast.info("Please sign in to continue with checkout");
      navigate("/signin?redirect=/checkout");
    }
  }, [user, navigate]);

  const [step, setStep] = useState<Step>("shipping");
  const [shippingMethod, setShippingMethod] = useState("standard");
  const [paymentMethod, setPaymentMethod] = useState("upi");
  const [upiId, setUpiId] = useState("");

  const [shipping, setShipping] = useState({
    firstName: user?.name?.split(" ")[0] || "",
    lastName: user?.name?.split(" ").slice(1).join(" ") || "",
    address: "", city: "", state: "Karnataka", pincode: "", phone: user?.phone || "",
  });

  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discount: number } | null>(null);
  const [couponError, setCouponError] = useState("");

  const shippingCharge = totalPrice >= FREE_SHIPPING_THRESHOLD ? 0 : shippingMethod === "express" ? 149 : shippingMethod === "overnight" ? 299 : SHIPPING_CHARGE;
  const couponDiscount = appliedCoupon?.discount ?? 0;
  const gstInfo = calculateOrderGST(items.map((i) => ({ price: i.price, quantity: i.quantity, category: i.category })));
  const grandTotal = totalPrice + shippingCharge - couponDiscount;

  const steps: { id: Step; label: string }[] = [
    { id: "shipping", label: "Shipping" },
    { id: "payment", label: "Payment" },
    { id: "review", label: "Review" },
  ];
  const stepIdx = steps.findIndex((s) => s.id === step);

  const handleApplyCoupon = () => {
    const code = couponCode.trim().toUpperCase();
    if (!code) return;
    setCouponError("");
    const result = applyCoupon(code, totalPrice);
    if (result.valid) {
      setAppliedCoupon({ code, discount: result.discount });
      toast.success(`Coupon applied! You save ${formatINR(result.discount)}`);
      setCouponCode("");
    } else {
      setCouponError(result.error || "Invalid coupon.");
    }
  };

  const handlePlaceOrder = () => {
    if (!user) {
      toast.error("Please sign in to place order");
      navigate("/signin?redirect=/checkout");
      return;
    }
    const order = placeOrder({
      userId: user.id,
      customerName: `${shipping.firstName} ${shipping.lastName}`.trim() || user.name,
      customerEmail: user.email,
      items: items.map((i) => ({ id: i.id, name: i.name, price: i.price, image: i.image, quantity: i.quantity, category: i.category })),
      total: grandTotal,
      shipping: shippingCharge,
      status: "pending",
      shippingAddress: { ...shipping, pincode: shipping.pincode },
      paymentMethod: PAYMENT_METHODS.find((p) => p.id === paymentMethod)?.label || paymentMethod,
    });
    clearCart();
    navigate("/order-success", { state: { orderId: order.id } });
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-[#EAEDED] flex items-center justify-center">
        <div className="text-center bg-white p-10 rounded-xl border border-gray-200">
          <h2 className="text-gray-900 text-xl mb-4">Your cart is empty</h2>
          <Link to="/products" className="text-[#007185] hover:underline">Continue shopping</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#EAEDED]">
      {/* Checkout Header */}
      <div className="bg-[#131921] text-white py-3 px-4">
        <div className="max-w-[1000px] mx-auto flex items-center justify-between">
          <Link to="/" className="text-xl select-none">
            <span className="font-extrabold">shop</span>
            <span className="text-[#FF9900] font-extrabold">zone</span>
            <span className="text-gray-400 text-sm ml-2">electronics</span>
          </Link>
          <div className="flex items-center gap-1 text-xs text-gray-400">
            <Lock className="h-3 w-3" /> Secure Checkout
          </div>
        </div>
      </div>

      <div className="max-w-[1000px] mx-auto px-4 py-5">
        {/* Steps */}
        <div className="flex items-center justify-center gap-2 mb-6">
          {steps.map((s, i) => (
            <div key={s.id} className="flex items-center gap-2">
              <div className={`flex items-center gap-1.5 text-sm ${i < stepIdx ? "text-[#007185]" : i === stepIdx ? "text-[#FF9900] font-medium" : "text-gray-400"}`}>
                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${i < stepIdx ? "bg-[#007185] text-white" : i === stepIdx ? "bg-[#FF9900] text-black" : "bg-gray-200 text-gray-500"}`}>
                  {i < stepIdx ? <Check className="h-3.5 w-3.5" /> : i + 1}
                </div>
                <span className="hidden sm:inline">{s.label}</span>
              </div>
              {i < steps.length - 1 && <ChevronRight className="h-4 w-4 text-gray-400" />}
            </div>
          ))}
        </div>

        <div className="flex flex-col md:flex-row gap-5 items-start">
          {/* Main */}
          <div className="flex-1 min-w-0">
            {/* Shipping */}
            {step === "shipping" && (
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 space-y-4">
                <h2 className="text-gray-900 text-lg flex items-center gap-2">
                  <Truck className="h-5 w-5 text-[#FF9900]" /> Delivery Address
                </h2>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-gray-600 mb-1 block">First Name *</label>
                    <input value={shipping.firstName} onChange={(e) => setShipping({ ...shipping, firstName: e.target.value })} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#FF9900] transition-all" placeholder="Rahul" />
                  </div>
                  <div>
                    <label className="text-xs text-gray-600 mb-1 block">Last Name *</label>
                    <input value={shipping.lastName} onChange={(e) => setShipping({ ...shipping, lastName: e.target.value })} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#FF9900] transition-all" placeholder="Sharma" />
                  </div>
                </div>
                <div>
                  <label className="text-xs text-gray-600 mb-1 block">Mobile Number *</label>
                  <div className="flex">
                    <span className="border border-r-0 border-gray-200 rounded-l-lg px-3 py-2 text-sm bg-gray-50 text-gray-500">+91</span>
                    <input value={shipping.phone} onChange={(e) => setShipping({ ...shipping, phone: e.target.value })} maxLength={10} className="flex-1 border border-gray-200 rounded-r-lg px-3 py-2 text-sm outline-none focus:border-[#FF9900] transition-all" placeholder="9876543210" />
                  </div>
                </div>
                <div>
                  <label className="text-xs text-gray-600 mb-1 block">Address (House No., Street, Area) *</label>
                  <textarea value={shipping.address} onChange={(e) => setShipping({ ...shipping, address: e.target.value })} rows={2} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#FF9900] transition-all resize-none" placeholder="Flat 4B, 12 MG Road, Indiranagar" />
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="text-xs text-gray-600 mb-1 block">City *</label>
                    <input value={shipping.city} onChange={(e) => setShipping({ ...shipping, city: e.target.value })} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#FF9900] transition-all" placeholder="Bengaluru" />
                  </div>
                  <div>
                    <label className="text-xs text-gray-600 mb-1 block">State *</label>
                    <select value={shipping.state} onChange={(e) => setShipping({ ...shipping, state: e.target.value })} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#FF9900] bg-white transition-all">
                      {INDIAN_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs text-gray-600 mb-1 block">PIN Code *</label>
                    <input value={shipping.pincode} onChange={(e) => setShipping({ ...shipping, pincode: e.target.value })} maxLength={6} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#FF9900] transition-all" placeholder="560038" />
                  </div>
                </div>

                {/* Shipping Method */}
                <div className="border-t border-gray-100 pt-4">
                  <h3 className="text-sm font-medium text-gray-900 mb-3">Delivery Option</h3>
                  <div className="space-y-2">
                    {[
                      { id: "standard", label: "Standard Delivery (5-7 days)", price: totalPrice >= FREE_SHIPPING_THRESHOLD ? "FREE" : formatINR(SHIPPING_CHARGE) },
                      { id: "express", label: "Express Delivery (2-3 days)", price: formatINR(149) },
                      { id: "overnight", label: "Next Day Delivery", price: formatINR(299) },
                    ].map((method) => (
                      <label key={method.id} className={`flex items-center justify-between p-3 border rounded-lg cursor-pointer transition-colors ${shippingMethod === method.id ? "border-[#FF9900] bg-orange-50" : "border-gray-200 hover:border-gray-300"}`}>
                        <div className="flex items-center gap-2">
                          <input type="radio" name="shipping" value={method.id} checked={shippingMethod === method.id} onChange={() => setShippingMethod(method.id)} className="text-[#FF9900]" />
                          <span className="text-sm text-gray-700">{method.label}</span>
                        </div>
                        <span className="text-sm font-medium text-gray-900">{method.price}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <button
                  onClick={() => {
                    if (!shipping.firstName || !shipping.address || !shipping.city || !shipping.pincode || !shipping.phone) {
                      toast.error("Please fill in all required fields.");
                      return;
                    }
                    setStep("payment");
                  }}
                  className="w-full bg-[#FF9900] hover:bg-[#e88b00] text-[#131921] font-medium py-3 rounded-full transition-colors text-sm"
                >
                  Continue to Payment
                </button>
              </div>
            )}

            {/* Payment */}
            {step === "payment" && (
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 space-y-4">
                <h2 className="text-gray-900 text-lg flex items-center gap-2">
                  <CreditCard className="h-5 w-5 text-[#FF9900]" /> Payment Method
                </h2>
                <div className="flex items-center gap-2 text-xs text-gray-500 bg-gray-50 px-3 py-2 rounded">
                  <Lock className="h-3.5 w-3.5" /> 100% secure & encrypted payment
                </div>

                <div className="space-y-2">
                  {PAYMENT_METHODS.map((pm) => (
                    <label key={pm.id} className={`flex items-center gap-3 p-3 border rounded-lg cursor-pointer transition-colors ${paymentMethod === pm.id ? "border-[#FF9900] bg-orange-50" : "border-gray-200 hover:border-gray-300"}`}>
                      <input type="radio" name="payment" value={pm.id} checked={paymentMethod === pm.id} onChange={() => setPaymentMethod(pm.id)} className="text-[#FF9900]" />
                      <span className="text-lg">{pm.icon}</span>
                      <span className="text-sm text-gray-700">{pm.label}</span>
                    </label>
                  ))}
                </div>

                {paymentMethod === "upi" && (
                  <div>
                    <label className="text-xs text-gray-600 mb-1 block">UPI ID</label>
                    <input value={upiId} onChange={(e) => setUpiId(e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#FF9900] transition-all" placeholder="yourname@upi" />
                  </div>
                )}

                {/* Coupon in payment step */}
                <div className="border border-dashed border-gray-200 rounded-lg p-3">
                  <p className="text-sm font-medium text-gray-900 mb-2 flex items-center gap-1.5">
                    <Tag className="h-4 w-4 text-[#FF9900]" /> Have a coupon?
                  </p>
                  {appliedCoupon ? (
                    <div className="flex items-center justify-between bg-green-50 border border-green-200 rounded px-3 py-2">
                      <div className="flex items-center gap-2">
                        <Check className="h-4 w-4 text-green-600" />
                        <span className="text-green-700 text-sm">{appliedCoupon.code} – Save {formatINR(appliedCoupon.discount)}</span>
                      </div>
                      <button onClick={() => setAppliedCoupon(null)}><X className="h-4 w-4 text-gray-400" /></button>
                    </div>
                  ) : (
                    <div>
                      <div className="flex gap-2">
                        <input value={couponCode} onChange={(e) => { setCouponCode(e.target.value.toUpperCase()); setCouponError(""); }} placeholder="WELCOME10" className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#FF9900] font-mono uppercase transition-all" />
                        <button onClick={handleApplyCoupon} className="bg-gray-900 hover:bg-gray-800 text-white font-medium px-4 py-2 rounded-lg text-sm transition-colors">Apply</button>
                      </div>
                      {couponError && <p className="text-red-500 text-xs mt-1">{couponError}</p>}
                    </div>
                  )}
                </div>

                <div className="flex gap-3">
                  <button onClick={() => setStep("shipping")} className="flex-1 border border-gray-300 text-gray-700 py-2.5 rounded-full text-sm hover:bg-gray-50 transition-colors">← Back</button>
                  <button onClick={() => setStep("review")} className="flex-1 bg-[#FF9900] hover:bg-[#e88b00] text-[#131921] font-medium py-2.5 rounded-full text-sm transition-colors">Review Order →</button>
                </div>
              </div>
            )}

            {/* Review */}
            {step === "review" && (
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 space-y-4">
                <h2 className="text-gray-900 text-lg flex items-center gap-2">
                  <Check className="h-5 w-5 text-[#FF9900]" /> Review Your Order
                </h2>

                <div className="space-y-2">
                  {items.map((item) => (
                    <div key={item.id} className="flex gap-3 border-b border-gray-100 pb-3 last:border-0">
                      <img src={item.image} alt={item.name} className="w-16 h-16 object-cover rounded-lg shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-gray-900 line-clamp-1">{item.name}</p>
                        <p className="text-xs text-gray-500 mt-0.5">Qty: {item.quantity}</p>
                        <p className="text-xs text-gray-400">GST included</p>
                      </div>
                      <p className="text-sm font-medium text-gray-900 shrink-0">{formatINR(item.price * item.quantity)}</p>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-gray-50 rounded-lg p-3 text-xs">
                    <p className="font-medium text-gray-900 mb-1">Delivery Address</p>
                    <p className="text-gray-600">
                      {shipping.firstName} {shipping.lastName}<br />
                      {shipping.address}<br />
                      {shipping.city}, {shipping.state} – {shipping.pincode}<br />
                      📞 +91 {shipping.phone}
                    </p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-3 text-xs">
                    <p className="font-medium text-gray-900 mb-1">Payment</p>
                    <p className="text-gray-600">{PAYMENT_METHODS.find((p) => p.id === paymentMethod)?.label}</p>
                    {upiId && <p className="text-gray-500">{upiId}</p>}
                    <p className="font-medium text-gray-900 mt-2">Order Total</p>
                    <p className="text-lg font-bold text-gray-900">{formatINR(grandTotal)}</p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <button onClick={() => setStep("payment")} className="flex-1 border border-gray-300 text-gray-700 py-2.5 rounded-full text-sm hover:bg-gray-50 transition-colors">← Back</button>
                  <button onClick={handlePlaceOrder} className="flex-1 bg-[#FF6600] hover:bg-[#e55d00] text-white font-bold py-2.5 rounded-full text-sm transition-colors">
                    Place Order {formatINR(grandTotal)}
                  </button>
                </div>
                <p className="text-xs text-gray-400 text-center">By placing your order you agree to ShopZone's <span className="text-[#007185] cursor-pointer hover:underline">Terms of Use</span>.</p>
              </div>
            )}
          </div>

          {/* Sidebar Summary */}
          <div className="w-full md:w-72 shrink-0">
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 sticky top-20 space-y-3">
              <h3 className="text-gray-900 font-medium">Price Details</h3>
              <div className="space-y-2 text-sm text-gray-700">
                <div className="flex justify-between"><span>MRP ({totalItems} items)</span><span>{formatINR(totalPrice)}</span></div>
                {appliedCoupon && (
                  <div className="flex justify-between text-green-600"><span>Coupon ({appliedCoupon.code})</span><span>-{formatINR(couponDiscount)}</span></div>
                )}
                <div className="flex justify-between"><span>Delivery</span><span className={shippingCharge === 0 ? "text-green-600" : ""}>{shippingCharge === 0 ? "FREE" : formatINR(shippingCharge)}</span></div>
                <div className="border-t border-gray-100 pt-2 text-xs text-gray-500 space-y-0.5">
                  <div className="flex justify-between"><span>CGST</span><span>{formatINR(gstInfo.cgst)}</span></div>
                  <div className="flex justify-between"><span>SGST</span><span>{formatINR(gstInfo.sgst)}</span></div>
                </div>
                <div className="border-t border-gray-200 pt-2 flex justify-between font-bold text-gray-900 text-base">
                  <span>Total Amount</span>
                  <span>{formatINR(grandTotal)}</span>
                </div>
              </div>

              <div className="space-y-2 border-t border-gray-100 pt-2 max-h-48 overflow-y-auto">
                {items.map((item) => (
                  <div key={item.id} className="flex gap-2 items-center">
                    <img src={item.image} alt={item.name} className="w-10 h-10 object-cover rounded shrink-0" />
                    <div className="min-w-0">
                      <p className="text-xs text-gray-700 line-clamp-1">{item.name}</p>
                      <p className="text-xs text-gray-500">x{item.quantity} · {formatINR(item.price)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
