import { useState, useMemo } from "react";
import { useSearchParams } from "react-router";
import { SlidersHorizontal, X, Star } from "lucide-react";
import { useProducts } from "../context/ProductsContext";
import { categories } from "../data/products";
import { ProductCard } from "../components/ProductCard";
import { formatINR } from "../utils/currency";

const sortOptions = [
  { value: "featured", label: "Featured" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "rating", label: "Avg. Customer Review" },
];

const PRICE_RANGES = [
  { label: "Under ₹5,000", min: 0, max: 5000 },
  { label: "₹5,000 – ₹15,000", min: 5000, max: 15000 },
  { label: "₹15,000 – ₹30,000", min: 15000, max: 30000 },
  { label: "₹30,000 – ₹60,000", min: 30000, max: 60000 },
  { label: "₹60,000 – ₹1,00,000", min: 60000, max: 100000 },
  { label: "Above ₹1,00,000", min: 100000, max: 9999999 },
];

export function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { activeProducts } = useProducts();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [selectedPriceRange, setSelectedPriceRange] = useState<number | null>(null);
  const [minRating, setMinRating] = useState(0);
  const [sortBy, setSortBy] = useState("featured");

  const categoryParam = searchParams.get("category") || "all";
  const searchParam = searchParams.get("search") || "";
  const badgeParam = searchParams.get("badge") || "";

  const setCategory = (cat: string) => {
    const params = new URLSearchParams(searchParams);
    if (cat === "all") params.delete("category");
    else params.set("category", cat);
    setSearchParams(params);
  };

  const filteredProducts = useMemo(() => {
    let filtered = [...activeProducts];

    if (categoryParam !== "all") {
      filtered = filtered.filter((p) => p.category === categoryParam);
    }
    if (searchParam) {
      const q = searchParam.toLowerCase();
      filtered = filtered.filter(
        (p) => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)
      );
    }
    if (badgeParam) {
      filtered = filtered.filter((p) => p.badge === badgeParam);
    }
    if (selectedPriceRange !== null) {
      const range = PRICE_RANGES[selectedPriceRange];
      filtered = filtered.filter((p) => p.price >= range.min && p.price <= range.max);
    }
    if (minRating > 0) {
      filtered = filtered.filter((p) => p.rating >= minRating);
    }

    switch (sortBy) {
      case "price-asc": filtered.sort((a, b) => a.price - b.price); break;
      case "price-desc": filtered.sort((a, b) => b.price - a.price); break;
      case "rating": filtered.sort((a, b) => b.rating - a.rating); break;
    }

    return filtered;
  }, [activeProducts, categoryParam, searchParam, badgeParam, selectedPriceRange, minRating, sortBy]);

  const catObj = categories.find((c) => c.id === categoryParam);
  const title = searchParam
    ? `Results for "${searchParam}"`
    : catObj
    ? catObj.name
    : "All Products";

  const clearAllFilters = () => { setSelectedPriceRange(null); setMinRating(0); setCategory("all"); };

  return (
    <div className="min-h-screen bg-[#EAEDED]">
      <div className="max-w-[1400px] mx-auto px-4 py-5 flex gap-5">
        {/* Sidebar */}
        <aside className={`${filtersOpen ? "fixed inset-0 z-50 bg-white overflow-y-auto p-4" : "hidden md:block"} w-56 shrink-0`}>
          {filtersOpen && (
            <div className="flex items-center justify-between mb-4 md:hidden">
              <h2 className="font-bold text-gray-900">Filters</h2>
              <button onClick={() => setFiltersOpen(false)}><X className="h-5 w-5" /></button>
            </div>
          )}

          <div className="space-y-3">
            {/* Category */}
            <div className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm">
              <h3 className="text-gray-900 text-sm font-bold mb-3">Category</h3>
              <ul className="space-y-1">
                <li>
                  <button
                    onClick={() => { setCategory("all"); setFiltersOpen(false); }}
                    className={`w-full text-left text-sm px-2 py-1.5 rounded transition-colors ${categoryParam === "all" ? "text-[#C7511F] font-medium bg-orange-50" : "text-[#007185] hover:text-[#C7511F] hover:bg-gray-50"}`}
                  >
                    All Categories
                  </button>
                </li>
                {categories.map((cat) => (
                  <li key={cat.id}>
                    <button
                      onClick={() => { setCategory(cat.id); setFiltersOpen(false); }}
                      className={`w-full text-left text-sm px-2 py-1.5 rounded transition-colors flex items-center gap-1.5 ${categoryParam === cat.id ? "text-[#C7511F] font-medium bg-orange-50" : "text-[#007185] hover:text-[#C7511F] hover:bg-gray-50"}`}
                    >
                      <span>{cat.icon}</span>
                      <span>{cat.name}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Price */}
            <div className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm">
              <h3 className="text-gray-900 text-sm font-bold mb-3">Price Range</h3>
              <ul className="space-y-1">
                {PRICE_RANGES.map((range, idx) => (
                  <li key={range.label}>
                    <button
                      onClick={() => setSelectedPriceRange(selectedPriceRange === idx ? null : idx)}
                      className={`w-full text-left text-xs px-2 py-1.5 rounded transition-colors ${selectedPriceRange === idx ? "text-[#C7511F] font-medium bg-orange-50" : "text-[#007185] hover:text-[#C7511F] hover:bg-gray-50"}`}
                    >
                      {range.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Rating */}
            <div className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm">
              <h3 className="text-gray-900 text-sm font-bold mb-3">Customer Rating</h3>
              <div className="space-y-1.5">
                {[4, 3, 2].map((r) => (
                  <button
                    key={r}
                    onClick={() => setMinRating(minRating === r ? 0 : r)}
                    className={`w-full flex items-center gap-1.5 text-xs px-2 py-1.5 rounded transition-colors ${minRating === r ? "text-[#C7511F] bg-orange-50" : "text-[#007185] hover:bg-gray-50"}`}
                  >
                    <div className="flex">
                      {[1,2,3,4,5].map((s) => <Star key={s} className={`h-3 w-3 ${s <= r ? "fill-[#FF9900] text-[#FF9900]" : "fill-gray-200 text-gray-200"}`} />)}
                    </div>
                    <span>& Up</span>
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={clearAllFilters}
              className="w-full bg-[#FF9900] hover:bg-[#e88b00] text-[#131921] text-sm font-medium py-2 rounded-lg transition-colors"
            >
              Reset Filters
            </button>
          </div>
        </aside>

        {/* Main */}
        <div className="flex-1 min-w-0">
          {/* Top */}
          <div className="flex items-center justify-between mb-4 gap-3 flex-wrap">
            <div>
              <h1 className="text-gray-900 text-xl">{title}</h1>
              <p className="text-gray-500 text-sm">{filteredProducts.length} results</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setFiltersOpen(true)}
                className="md:hidden flex items-center gap-1.5 bg-white border border-gray-300 text-sm px-3 py-2 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <SlidersHorizontal className="h-4 w-4" />
                Filters
              </button>
              <div className="flex items-center gap-1.5 bg-white border border-gray-300 rounded-lg px-3 py-2">
                <span className="text-gray-600 text-sm">Sort:</span>
                <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="text-sm bg-transparent outline-none cursor-pointer">
                  {sortOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              </div>
            </div>
          </div>

          {/* Active filters */}
          {(selectedPriceRange !== null || minRating > 0 || categoryParam !== "all") && (
            <div className="flex flex-wrap gap-2 mb-4">
              {categoryParam !== "all" && (
                <span className="bg-white border border-gray-300 text-xs px-2 py-1 rounded-full flex items-center gap-1">
                  {catObj?.name || categoryParam}
                  <button onClick={() => setCategory("all")}><X className="h-3 w-3" /></button>
                </span>
              )}
              {selectedPriceRange !== null && (
                <span className="bg-white border border-gray-300 text-xs px-2 py-1 rounded-full flex items-center gap-1">
                  {PRICE_RANGES[selectedPriceRange].label}
                  <button onClick={() => setSelectedPriceRange(null)}><X className="h-3 w-3" /></button>
                </span>
              )}
              {minRating > 0 && (
                <span className="bg-white border border-gray-300 text-xs px-2 py-1 rounded-full flex items-center gap-1">
                  {minRating}★ & Up
                  <button onClick={() => setMinRating(0)}><X className="h-3 w-3" /></button>
                </span>
              )}
            </div>
          )}

          {filteredProducts.length === 0 ? (
            <div className="bg-white rounded-xl p-12 text-center border border-gray-200 shadow-sm">
              <p className="text-gray-500 text-lg mb-2">No products found</p>
              <p className="text-gray-400 text-sm mb-4">Try adjusting your filters or search terms</p>
              <button onClick={clearAllFilters} className="bg-[#FF9900] hover:bg-[#e88b00] text-[#131921] text-sm font-medium px-5 py-2 rounded-full transition-colors">
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
              {filteredProducts.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
