import { Link } from "react-router";
import { ChevronLeft, ChevronRight, Truck, Shield, RotateCcw, HeadphonesIcon, Star, Tag } from "lucide-react";
import { useState, useEffect } from "react";
import { categories } from "../data/products";
import { useProducts } from "../context/ProductsContext";
import { useOfferings } from "../context/OfferingsContext";
import { ProductCard } from "../components/ProductCard";
import { formatINR } from "../utils/currency";

const heroSlides = [
  {
    image: "https://images.unsplash.com/photo-1607083207685-aaf05f2c908c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1200",
    tag: "Great Indian Electronics Sale",
    title: "Up to 40% Off on Mobiles & Laptops",
    subtitle: "Shop the best deals on iPhones, Samsung, OnePlus & more",
    cta: "Shop Mobiles",
    link: "/products?category=smartphones",
  },
  {
    image: "https://images.unsplash.com/photo-1649194271438-dcd53ee4cce3?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1200",
    tag: "Television Offers",
    title: "Smart TVs Starting at ₹29,990",
    subtitle: "4K QLED & OLED TVs from Samsung, LG, Xiaomi & more",
    cta: "Shop TVs",
    link: "/products?category=televisions",
  },
  {
    image: "https://images.unsplash.com/photo-1630459065645-549fe5a56db4?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1200",
    tag: "Appliances Season",
    title: "Refrigerators & ACs at Best Prices",
    subtitle: "Energy-efficient appliances with EMI options available",
    cta: "Shop Appliances",
    link: "/products",
  },
];

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((s) => (
        <Star key={s} className={`h-3 w-3 ${s <= Math.floor(rating) ? "fill-[#FF9900] text-[#FF9900]" : "fill-gray-200 text-gray-200"}`} />
      ))}
    </div>
  );
}

export function Home() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const { activeProducts } = useProducts();
  const { coupons } = useOfferings();

  useEffect(() => {
    const interval = setInterval(() => setCurrentSlide((p) => (p + 1) % heroSlides.length), 5000);
    return () => clearInterval(interval);
  }, []);

  const featuredProducts = activeProducts.slice(0, 8);
  const dealProducts = activeProducts.filter(
    (p) => p.originalPrice && ((p.originalPrice - p.price) / p.originalPrice) >= 0.2
  ).slice(0, 6);

  const activeCoupons = coupons.filter((c) => c.active);

  return (
    <div className="min-h-screen bg-[#EAEDED]">
      {/* Hero Carousel */}
      <div className="relative overflow-hidden bg-gray-900" style={{ height: "min(420px, 55vw)" }}>
        {heroSlides.map((slide, i) => (
          <div
            key={i}
            className={`absolute inset-0 transition-opacity duration-700 ${i === currentSlide ? "opacity-100" : "opacity-0"}`}
          >
            <img src={slide.image} alt={slide.title} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-transparent" />
            <div className="absolute inset-0 flex items-center px-8 md:px-16">
              <div className="text-white max-w-lg">
                <span className="inline-block bg-[#FF9900] text-[#131921] text-xs font-bold px-3 py-1 rounded mb-3 uppercase tracking-wide">
                  {slide.tag}
                </span>
                <h1 className="text-2xl md:text-4xl mb-2 drop-shadow-lg">{slide.title}</h1>
                <p className="text-sm md:text-base mb-5 text-gray-200">{slide.subtitle}</p>
                <Link
                  to={slide.link}
                  className="inline-block bg-[#FF9900] hover:bg-[#e88b00] text-[#131921] px-6 py-2.5 rounded text-sm font-bold transition-colors shadow-lg"
                >
                  {slide.cta}
                </Link>
              </div>
            </div>
          </div>
        ))}
        <button onClick={() => setCurrentSlide((p) => (p - 1 + heroSlides.length) % heroSlides.length)} className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white rounded-full p-2 shadow transition-colors">
          <ChevronLeft className="h-5 w-5 text-gray-800" />
        </button>
        <button onClick={() => setCurrentSlide((p) => (p + 1) % heroSlides.length)} className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white rounded-full p-2 shadow transition-colors">
          <ChevronRight className="h-5 w-5 text-gray-800" />
        </button>
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-2">
          {heroSlides.map((_, i) => (
            <button key={i} onClick={() => setCurrentSlide(i)} className={`rounded-full transition-all ${i === currentSlide ? "bg-[#FF9900] w-5 h-2" : "bg-white/60 w-2 h-2"}`} />
          ))}
        </div>
      </div>

      <div className="max-w-[1400px] mx-auto px-4 py-5 space-y-6">
        {/* Trust Badges */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { icon: Truck, title: "Free Delivery", subtitle: "On orders above ₹499" },
            { icon: Shield, title: "Secure Payments", subtitle: "UPI, Cards, EMI & more" },
            { icon: RotateCcw, title: "Easy Returns", subtitle: "7-day return policy" },
            { icon: HeadphonesIcon, title: "24/7 Support", subtitle: "1800-123-4567 (Free)" },
          ].map((item) => (
            <div key={item.title} className="bg-white rounded-lg p-3 flex items-center gap-3 shadow-sm border border-gray-200">
              <div className="bg-[#FF9900]/10 rounded-full p-2 shrink-0">
                <item.icon className="h-4 w-4 text-[#FF9900]" />
              </div>
              <div>
                <p className="text-gray-900 text-sm font-medium">{item.title}</p>
                <p className="text-gray-500 text-xs">{item.subtitle}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Active Coupons Banner */}
        {activeCoupons.length > 0 && (
          <div className="bg-gradient-to-r from-[#FF9900]/10 to-orange-50 rounded-xl border border-[#FF9900]/30 p-4">
            <div className="flex items-center gap-2 mb-3">
              <Tag className="h-5 w-5 text-[#FF9900]" />
              <h3 className="text-gray-900 font-medium">Available Coupons</h3>
            </div>
            <div className="flex flex-wrap gap-3">
              {activeCoupons.slice(0, 3).map((c) => (
                <div key={c.id} className="bg-white border border-dashed border-[#FF9900] rounded-lg px-4 py-2.5 flex items-center gap-3">
                  <div>
                    <p className="text-[#FF9900] font-mono font-bold tracking-widest text-sm">{c.code}</p>
                    <p className="text-gray-500 text-xs">{c.description}</p>
                    <p className="text-gray-400 text-[10px]">Min. order: {formatINR(c.minOrder)}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-green-600 font-bold text-lg">{c.discount}%</p>
                    <p className="text-gray-400 text-[10px]">OFF</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Shop by Category – Electronics grid */}
        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-gray-900 text-xl">Shop by Category</h2>
            <Link to="/products" className="text-[#007185] text-sm hover:underline">View all</Link>
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-5 lg:grid-cols-10 gap-2">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                to={`/products?category=${cat.id}`}
                className="group flex flex-col items-center gap-1.5 p-2 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className="w-full aspect-square rounded-xl overflow-hidden bg-gray-100">
                  <img src={cat.image} alt={cat.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                </div>
                <span className="text-gray-700 text-[11px] text-center font-medium group-hover:text-[#C7511F] leading-tight">{cat.name}</span>
              </Link>
            ))}
          </div>
        </div>

        {/* Today's Deals */}
        {dealProducts.length > 0 && (
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-gray-900 text-xl">Today's Deals</h2>
                <p className="text-red-600 text-xs font-medium">Limited time offers</p>
              </div>
              <Link to="/products" className="text-[#007185] hover:text-[#C7511F] hover:underline text-sm">See all deals</Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
              {dealProducts.map((product) => {
                const discount = product.originalPrice
                  ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
                  : 0;
                return (
                  <Link
                    key={product.id}
                    to={`/products/${product.id}`}
                    className="group flex flex-col items-center gap-2 p-2 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <div className="relative w-full aspect-square rounded-lg overflow-hidden bg-gray-100">
                      <img src={product.image} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                      <span className="absolute top-1 left-1 bg-red-600 text-white text-[9px] font-bold px-1.5 py-0.5 rounded">
                        -{discount}%
                      </span>
                    </div>
                    <div className="w-full">
                      <p className="text-gray-800 text-xs line-clamp-1 mb-0.5">{product.name}</p>
                      <StarRating rating={product.rating} />
                      <p className="text-red-600 text-sm font-medium mt-0.5">{formatINR(product.price)}</p>
                      <p className="text-gray-400 text-xs line-through">{formatINR(product.originalPrice!)}</p>
                      <div className="mt-1 bg-red-100 rounded-full h-1 w-full overflow-hidden">
                        <div className="bg-red-500 h-full rounded-full" style={{ width: `${Math.floor(Math.random() * 30 + 40)}%` }} />
                      </div>
                      <p className="text-red-600 text-[10px] mt-0.5">Selling fast</p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        )}

        {/* Appliances Banner Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {[
            { category: "refrigerators", label: "Refrigerators", sub: "Up to 20% off", image: "https://images.unsplash.com/photo-1630459065645-549fe5a56db4?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400", bg: "from-blue-900/80" },
            { category: "air_conditioners", label: "Air Conditioners", sub: "Best Inverter ACs", image: "https://images.unsplash.com/photo-1762341123870-d706f257a12e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400", bg: "from-cyan-900/80" },
            { category: "washing_machines", label: "Washing Machines", sub: "Energy Star Rated", image: "https://images.unsplash.com/photo-1754732693535-7ffb5e1a51d6?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=400", bg: "from-gray-900/80" },
          ].map((item) => (
            <Link
              key={item.category}
              to={`/products?category=${item.category}`}
              className="group relative overflow-hidden rounded-xl h-36"
            >
              <img src={item.image} alt={item.label} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
              <div className={`absolute inset-0 bg-gradient-to-r ${item.bg} to-transparent flex flex-col justify-end p-4`}>
                <p className="text-white font-bold text-base">{item.label}</p>
                <p className="text-[#FF9900] text-xs">{item.sub} →</p>
              </div>
            </Link>
          ))}
        </div>

        {/* Featured Products */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-gray-900 text-xl">Featured Products</h2>
            <Link to="/products" className="text-[#007185] hover:text-[#C7511F] hover:underline text-sm">View all</Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {featuredProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>

        {/* EMI Banner */}
        <div className="bg-gradient-to-r from-[#131921] to-[#232F3E] rounded-xl p-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="text-white">
            <p className="text-[#FF9900] text-sm font-bold uppercase tracking-wider mb-1">Zero Cost EMI Available</p>
            <h3 className="text-xl md:text-2xl mb-1">Buy Now, Pay Later</h3>
            <p className="text-gray-300 text-sm">No-Cost EMI on credit cards & Bajaj Finserv. No hidden charges.</p>
          </div>
          <div className="flex gap-3 flex-wrap justify-center">
            {["HDFC", "ICICI", "SBI", "Bajaj Finserv", "AXIS"].map((bank) => (
              <span key={bank} className="bg-white/10 text-white text-xs px-3 py-1.5 rounded border border-white/20">{bank}</span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
