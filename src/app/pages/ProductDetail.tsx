import { useParams, Link, useNavigate } from "react-router";
import { useState } from "react";
import { Star, ShoppingCart, Heart, Shield, Truck, RotateCcw, ChevronRight, Minus, Plus, Check, Tag, Info } from "lucide-react";
import { useProducts } from "../context/ProductsContext";
import { useCart } from "../context/CartContext";
import { ProductCard } from "../components/ProductCard";
import { formatINR, priceBreakdown, getHSNCode, getGSTRate } from "../utils/currency";
import { useOfferings } from "../context/OfferingsContext";
import { toast } from "sonner";

function StarRating({ rating, count }: { rating: number; count: number }) {
  return (
    <div className="flex items-center gap-2">
      <div className="flex items-center gap-0.5">
        {[1,2,3,4,5].map((s) => (
          <Star key={s} className={`h-4 w-4 ${s <= Math.floor(rating) ? "fill-[#FF9900] text-[#FF9900]" : s <= rating ? "fill-[#FF9900]/50 text-[#FF9900]" : "fill-gray-200 text-gray-200"}`} />
        ))}
      </div>
      <span className="text-[#007185] text-sm">{rating} ({count.toLocaleString("en-IN")} ratings)</span>
    </div>
  );
}

export function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getProductById, activeProducts } = useProducts();
  const { addItem, items } = useCart();
  const { coupons } = useOfferings();
  const [quantity, setQuantity] = useState(1);
  const [wishlisted, setWishlisted] = useState(false);
  const [addedToCart, setAddedToCart] = useState(false);
  const [showGST, setShowGST] = useState(false);

  const product = getProductById(Number(id));

  if (!product) {
    return (
      <div className="min-h-screen bg-[#EAEDED] flex items-center justify-center">
        <div className="text-center bg-white p-10 rounded-xl border border-gray-200">
          <h2 className="text-xl text-gray-700 mb-4">Product not found</h2>
          <Link to="/products" className="text-[#007185] hover:underline">Browse all products</Link>
        </div>
      </div>
    );
  }

  const { taxableAmount, cgst, sgst, gstAmount, rate } = priceBreakdown(product.price, product.category);
  const gstPct = Math.round(rate * 100);
  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  const related = activeProducts.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 4);
  const activeCoupons = coupons.filter((c) => c.active && c.minOrder <= product.price * quantity);

  const handleAddToCart = () => {
    for (let i = 0; i < quantity; i++) {
      addItem({ id: product.id, name: product.name, price: product.price, image: product.image, category: product.category });
    }
    setAddedToCart(true);
    toast.success("Added to cart!", { description: product.name });
    setTimeout(() => setAddedToCart(false), 2000);
  };

  const handleBuyNow = () => {
    handleAddToCart();
    navigate("/checkout");
  };

  const reviews = [
    { name: "Rajesh K.", rating: 5, date: "15 March 2026", text: "Excellent product! Exceeded expectations. Fast delivery and great packaging. Would highly recommend." },
    { name: "Priya S.", rating: 4, date: "2 March 2026", text: "Great value for money. Works exactly as described. The quality is really good for this price." },
    { name: "Amit P.", rating: 5, date: "18 Feb 2026", text: "Best purchase this year. Build quality is excellent and it looks even better in person!" },
  ];

  return (
    <div className="min-h-screen bg-[#EAEDED]">
      {/* Breadcrumb */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-[1400px] mx-auto px-4 py-2.5 flex items-center gap-1 text-xs text-[#007185] flex-wrap">
          <Link to="/" className="hover:underline">Home</Link>
          <ChevronRight className="h-3 w-3 text-gray-400" />
          <Link to="/products" className="hover:underline">Products</Link>
          <ChevronRight className="h-3 w-3 text-gray-400" />
          <Link to={`/products?category=${product.category}`} className="hover:underline capitalize">{product.category.replace(/_/g, " ")}</Link>
          <ChevronRight className="h-3 w-3 text-gray-400" />
          <span className="text-gray-500 line-clamp-1">{product.name}</span>
        </div>
      </div>

      <div className="max-w-[1400px] mx-auto px-4 py-5">
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 md:p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Image */}
            <div className="relative">
              <div className="aspect-square rounded-xl overflow-hidden bg-gray-50 border border-gray-100">
                <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
              </div>
              {product.badge && (
                <span className={`absolute top-3 left-3 text-white text-xs font-bold px-2 py-1 rounded ${
                  product.badge === "Best Seller" ? "bg-[#FF9900] text-black" :
                  product.badge === "Hot Deal" ? "bg-red-500" :
                  product.badge === "New" ? "bg-green-500" :
                  product.badge === "Premium" ? "bg-purple-600" : "bg-blue-600"
                }`}>{product.badge}</span>
              )}
              <button onClick={() => setWishlisted(!wishlisted)} className="absolute top-3 right-3 p-2 bg-white rounded-full shadow border border-gray-100">
                <Heart className={`h-5 w-5 ${wishlisted ? "fill-red-500 text-red-500" : "text-gray-400"}`} />
              </button>
            </div>

            {/* Product Info */}
            <div className="space-y-4">
              <div>
                <p className="text-[#007185] text-sm mb-1">ShopZone Electronics</p>
                <h1 className="text-gray-900 text-xl leading-snug">{product.name}</h1>
              </div>

              <StarRating rating={product.rating} count={product.reviews} />

              <div className="border-t border-gray-200 pt-4">
                <div className="flex items-baseline gap-2 flex-wrap">
                  <span className="text-gray-900 text-3xl font-medium">{formatINR(product.price)}</span>
                  {product.originalPrice && (
                    <>
                      <span className="text-gray-400 text-sm line-through">{formatINR(product.originalPrice)}</span>
                      <span className="text-green-600 text-sm font-medium">{discount}% off</span>
                    </>
                  )}
                </div>
                <button
                  onClick={() => setShowGST(!showGST)}
                  className="flex items-center gap-1 text-[#007185] text-xs mt-1 hover:underline"
                >
                  <Info className="h-3 w-3" />
                  {showGST ? "Hide" : "View"} GST breakdown
                </button>
                {showGST && (
                  <div className="mt-2 bg-gray-50 border border-gray-200 rounded-lg p-3 text-xs space-y-1">
                    <div className="flex justify-between text-gray-600">
                      <span>Taxable Value (excl. GST {gstPct}%)</span>
                      <span>{formatINR(taxableAmount)}</span>
                    </div>
                    <div className="flex justify-between text-gray-600">
                      <span>CGST ({gstPct / 2}%)</span>
                      <span>{formatINR(cgst)}</span>
                    </div>
                    <div className="flex justify-between text-gray-600">
                      <span>SGST ({gstPct / 2}%)</span>
                      <span>{formatINR(sgst)}</span>
                    </div>
                    <div className="flex justify-between text-gray-900 font-medium border-t border-gray-200 pt-1 mt-1">
                      <span>Total (incl. GST)</span>
                      <span>{formatINR(product.price)}</span>
                    </div>
                    <p className="text-gray-400">HSN Code: {getHSNCode(product.category)}</p>
                  </div>
                )}
                <p className="text-green-600 text-xs mt-1">MRP inclusive of all taxes</p>
              </div>

              <p className="text-gray-600 text-sm leading-relaxed">{product.description}</p>

              {product.specs && (
                <div>
                  <h3 className="text-gray-900 text-sm font-medium mb-2">Key Features</h3>
                  <ul className="space-y-1">
                    {product.specs.map((spec) => (
                      <li key={spec} className="flex items-center gap-2 text-sm text-gray-600">
                        <Check className="h-4 w-4 text-green-500 shrink-0" />
                        {spec}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Applicable Coupons */}
              {activeCoupons.length > 0 && (
                <div className="border border-dashed border-green-400 rounded-lg p-3 bg-green-50">
                  <p className="text-green-700 text-xs font-medium mb-1.5 flex items-center gap-1">
                    <Tag className="h-3.5 w-3.5" /> Available Offers
                  </p>
                  {activeCoupons.map((c) => (
                    <p key={c.id} className="text-green-700 text-xs">
                      • Use <span className="font-mono font-bold">{c.code}</span> – {c.discount}% off. {c.description}
                    </p>
                  ))}
                </div>
              )}

              <div className="space-y-1.5 text-sm text-gray-600">
                <div className="flex items-center gap-2"><Truck className="h-4 w-4 text-gray-500 shrink-0" /><span>Free delivery | Estimated 3-5 business days</span></div>
                <div className="flex items-center gap-2"><RotateCcw className="h-4 w-4 text-gray-500 shrink-0" /><span>7-day easy returns & exchange</span></div>
                <div className="flex items-center gap-2"><Shield className="h-4 w-4 text-gray-500 shrink-0" /><span>Secure transaction | GST Invoice included</span></div>
              </div>
            </div>

            {/* Purchase Box */}
            <div className="bg-white rounded-xl border border-gray-300 p-5 h-fit space-y-4 shadow-sm">
              <div>
                <span className="text-gray-900 text-2xl font-medium">{formatINR(product.price)}</span>
                {product.originalPrice && (
                  <p className="text-gray-400 text-xs line-through mt-0.5">{formatINR(product.originalPrice)}</p>
                )}
                <p className="text-green-600 text-xs mt-0.5">Incl. of all taxes (GST {gstPct}%)</p>
              </div>

              <p className={`text-sm font-medium ${product.inStock ? "text-green-600" : "text-red-600"}`}>
                {product.inStock ? "✓ In Stock" : "✗ Out of Stock"}
              </p>

              <div>
                <label className="text-sm text-gray-700 mb-1.5 block">Quantity:</label>
                <div className="flex items-center border border-gray-300 rounded w-fit">
                  <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="px-3 py-1.5 hover:bg-gray-100 transition-colors">
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="px-4 py-1.5 border-x border-gray-300 text-sm min-w-[3rem] text-center">{quantity}</span>
                  <button onClick={() => setQuantity(Math.min(10, quantity + 1))} className="px-3 py-1.5 hover:bg-gray-100 transition-colors">
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <button
                  onClick={handleAddToCart}
                  disabled={!product.inStock}
                  className={`w-full py-2.5 rounded-full text-sm font-medium transition-colors flex items-center justify-center gap-2 ${
                    addedToCart ? "bg-green-500 text-white" : "bg-[#FF9900] hover:bg-[#e88b00] disabled:bg-gray-200 text-[#131921]"
                  }`}
                >
                  <ShoppingCart className="h-4 w-4" />
                  {addedToCart ? "Added to Cart!" : "Add to Cart"}
                </button>
                <button
                  onClick={handleBuyNow}
                  disabled={!product.inStock}
                  className="w-full py-2.5 rounded-full text-sm font-medium bg-[#FF6600] hover:bg-[#e55d00] disabled:bg-gray-200 text-white transition-colors"
                >
                  Buy Now
                </button>
              </div>

              <div className="text-xs text-gray-500 space-y-0.5 border-t border-gray-100 pt-3">
                <p>Sold by: <span className="text-[#007185]">ShopZone Electronics</span></p>
                <p>GST Invoice: <span className="text-green-600">Included</span></p>
                <p>No-Cost EMI from <span className="text-[#007185]">₹{formatINR(Math.ceil(product.price / 12))}/mo</span></p>
              </div>
            </div>
          </div>
        </div>

        {/* Reviews */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm mt-4 p-5">
          <h2 className="text-gray-900 text-lg mb-3">Customer Reviews</h2>
          <div className="flex items-center gap-3 mb-4">
            <StarRating rating={product.rating} count={product.reviews} />
            <span className="text-gray-600 text-sm">{product.rating} out of 5</span>
          </div>
          <div className="space-y-1.5 mb-5 max-w-xs">
            {[5,4,3,2,1].map((s) => {
              const pct = s === 5 ? 65 : s === 4 ? 20 : s === 3 ? 8 : s === 2 ? 4 : 3;
              return (
                <div key={s} className="flex items-center gap-2 text-xs">
                  <span className="text-[#007185] w-10 text-right">{s} star</span>
                  <div className="flex-1 bg-gray-100 rounded-full h-2 overflow-hidden">
                    <div className="bg-[#FF9900] h-full rounded-full" style={{ width: `${pct}%` }} />
                  </div>
                  <span className="text-gray-500 w-8">{pct}%</span>
                </div>
              );
            })}
          </div>
          <div className="space-y-4 border-t border-gray-100 pt-4">
            {reviews.map((r) => (
              <div key={r.name} className="border-b border-gray-100 pb-4 last:border-0">
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-8 h-8 rounded-full bg-[#232F3E] text-white flex items-center justify-center text-sm font-bold">{r.name[0]}</div>
                  <span className="text-sm font-medium text-gray-900">{r.name}</span>
                </div>
                <div className="flex items-center gap-1 mb-1">
                  {[1,2,3,4,5].map((s) => <Star key={s} className={`h-3.5 w-3.5 ${s <= r.rating ? "fill-[#FF9900] text-[#FF9900]" : "fill-gray-200 text-gray-200"}`} />)}
                </div>
                <p className="text-gray-400 text-xs mb-1">{r.date}</p>
                <p className="text-gray-700 text-sm">{r.text}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Related */}
        {related.length > 0 && (
          <div className="mt-5">
            <h2 className="text-gray-900 text-xl mb-4">Customers also viewed</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {related.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
