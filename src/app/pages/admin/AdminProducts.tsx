import { useState } from "react";
import { Plus, Edit2, Trash2, Search, Eye, EyeOff, X, Check } from "lucide-react";
import { useProducts } from "../../context/ProductsContext";
import { Product } from "../../data/products";
import { formatINR } from "../../utils/currency";
import { toast } from "sonner";

const CATEGORIES = [
  "smartphones", "laptops", "televisions", "refrigerators",
  "air_conditioners", "washing_machines", "audio", "cameras",
  "smartwatches", "accessories",
];

interface ProductFormData {
  name: string;
  description: string;
  price: string;
  originalPrice: string;
  image: string;
  category: string;
  rating: string;
  reviews: string;
  badge: string;
  inStock: boolean;
  specs: string;
}

const emptyForm: ProductFormData = {
  name: "", description: "", price: "", originalPrice: "", image: "", category: "electronics",
  rating: "4.5", reviews: "0", badge: "", inStock: true, specs: "",
};

function ProductModal({ product, onClose, onSave }: { product?: Product; onClose: () => void; onSave: (data: ProductFormData, id?: number) => void }) {
  const [form, setForm] = useState<ProductFormData>(product ? {
    name: product.name, description: product.description, price: product.price.toString(),
    originalPrice: product.originalPrice?.toString() || "", image: product.image,
    category: product.category, rating: product.rating.toString(), reviews: product.reviews.toString(),
    badge: product.badge || "", inStock: product.inStock, specs: (product.specs || []).join(", "),
  } : emptyForm);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.price || !form.image) {
      toast.error("Please fill in all required fields.");
      return;
    }
    onSave(form, product?.id);
    onClose();
  };

  const update = (field: keyof ProductFormData, value: string | boolean) => setForm((prev) => ({ ...prev, [field]: value }));

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 sticky top-0 bg-white">
          <h2 className="text-gray-900 font-semibold">{product ? "Edit Product" : "Add New Product"}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X className="h-5 w-5" /></button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          <div>
            <label className="text-xs text-gray-600 mb-1 block">Product Name *</label>
            <input value={form.name} onChange={(e) => update("name", e.target.value)} placeholder="Product name" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#FF9900] transition-all" />
          </div>

          <div>
            <label className="text-xs text-gray-600 mb-1 block">Description *</label>
            <textarea value={form.description} onChange={(e) => update("description", e.target.value)} placeholder="Product description..." rows={3} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#FF9900] transition-all resize-none" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-gray-600 mb-1 block">Selling Price (₹) *</label>
              <input type="number" value={form.price} onChange={(e) => update("price", e.target.value)} placeholder="e.g. 24990" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#FF9900] transition-all" />
            </div>
            <div>
              <label className="text-xs text-gray-600 mb-1 block">Original Price (₹)</label>
              <input type="number" value={form.originalPrice} onChange={(e) => update("originalPrice", e.target.value)} placeholder="e.g. 34990" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#FF9900] transition-all" />
            </div>
          </div>

          <div>
            <label className="text-xs text-gray-600 mb-1 block">Image URL *</label>
            <input value={form.image} onChange={(e) => update("image", e.target.value)} placeholder="https://..." className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#FF9900] transition-all" />
            {form.image && <img src={form.image} alt="preview" className="mt-2 w-20 h-20 object-cover rounded-lg border border-gray-200" onError={(e) => (e.currentTarget.style.display = "none")} />}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-gray-600 mb-1 block">Category</label>
              <select value={form.category} onChange={(e) => update("category", e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#FF9900] bg-white transition-all">
                {CATEGORIES.map((c) => <option key={c} value={c} className="capitalize">{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-gray-600 mb-1 block">Badge</label>
              <select value={form.badge} onChange={(e) => update("badge", e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#FF9900] bg-white transition-all">
                <option value="">No Badge</option>
                {["Best Seller", "Hot Deal", "New", "Sale", "Premium", "Top Pick"].map((b) => <option key={b} value={b}>{b}</option>)}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-gray-600 mb-1 block">Rating (1-5)</label>
              <input type="number" value={form.rating} onChange={(e) => update("rating", e.target.value)} min="1" max="5" step="0.1" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#FF9900] transition-all" />
            </div>
            <div>
              <label className="text-xs text-gray-600 mb-1 block">Review Count</label>
              <input type="number" value={form.reviews} onChange={(e) => update("reviews", e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#FF9900] transition-all" />
            </div>
          </div>

          <div>
            <label className="text-xs text-gray-600 mb-1 block">Key Features (comma-separated)</label>
            <input value={form.specs} onChange={(e) => update("specs", e.target.value)} placeholder="Feature 1, Feature 2, Feature 3" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#FF9900] transition-all" />
          </div>

          <div className="flex items-center gap-2">
            <input type="checkbox" id="inStock" checked={form.inStock} onChange={(e) => update("inStock", e.target.checked)} className="accent-[#FF9900] w-4 h-4" />
            <label htmlFor="inStock" className="text-sm text-gray-700 cursor-pointer">In Stock</label>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 border border-gray-200 text-gray-600 py-2 rounded-lg text-sm hover:bg-gray-50 transition-colors">Cancel</button>
            <button type="submit" className="flex-1 bg-[#FF9900] hover:bg-[#e88b00] text-[#131921] font-medium py-2 rounded-lg text-sm transition-colors">
              {product ? "Save Changes" : "Add Product"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function AdminProducts() {
  const { products, addProduct, updateProduct, deleteProduct, toggleActive } = useProducts();
  const [search, setSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState("all");
  const [showModal, setShowModal] = useState(false);
  const [editProduct, setEditProduct] = useState<Product | undefined>();
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);

  const filtered = products.filter((p) => {
    const matchSearch = !search || p.name.toLowerCase().includes(search.toLowerCase());
    const matchCat = filterCategory === "all" || p.category === filterCategory;
    return matchSearch && matchCat;
  });

  const handleSave = (data: ProductFormData, id?: number) => {
    const productData = {
      name: data.name, description: data.description,
      price: Number(data.price), originalPrice: data.originalPrice ? Number(data.originalPrice) : undefined,
      image: data.image, category: data.category, rating: Number(data.rating), reviews: Number(data.reviews),
      badge: data.badge || undefined, inStock: data.inStock, active: true,
      specs: data.specs ? data.specs.split(",").map((s) => s.trim()).filter(Boolean) : [],
    };
    if (id !== undefined) {
      updateProduct(id, productData);
      toast.success("Product updated!");
    } else {
      addProduct(productData);
      toast.success("Product added!");
    }
  };

  const handleDelete = (id: number) => {
    deleteProduct(id);
    setDeleteConfirm(null);
    toast.success("Product deleted!");
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-gray-900 text-2xl">Products</h1>
          <p className="text-gray-500 text-sm">{products.length} total products</p>
        </div>
        <button
          onClick={() => { setEditProduct(undefined); setShowModal(true); }}
          className="flex items-center gap-2 bg-[#FF9900] hover:bg-[#e88b00] text-[#131921] font-medium px-4 py-2 rounded-lg text-sm transition-colors"
        >
          <Plus className="h-4 w-4" />
          Add Product
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search products..." className="w-full border border-gray-200 rounded-lg pl-9 pr-3 py-2 text-sm outline-none focus:border-[#FF9900] transition-all" />
        </div>
        <select value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)} className="border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#FF9900] bg-white">
          <option value="all">All Categories</option>
          {CATEGORIES.map((c) => <option key={c} value={c} className="capitalize">{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                {["Product", "Category", "Price", "Stock", "Status", "Actions"].map((h) => (
                  <th key={h} className="text-left px-4 py-3 text-xs text-gray-500 font-medium whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-10 text-gray-400">No products found</td></tr>
              ) : filtered.map((product) => {
                const discount = product.originalPrice
                  ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
                  : 0;
                return (
                  <tr key={product.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img src={product.image} alt={product.name} className="w-12 h-12 object-cover rounded-lg shrink-0" />
                        <div className="min-w-0">
                          <p className="text-gray-900 text-sm line-clamp-1">{product.name}</p>
                          {product.badge && (
                            <span className="text-[10px] bg-orange-100 text-orange-700 px-1.5 py-0.5 rounded font-medium">{product.badge}</span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-500 capitalize text-xs whitespace-nowrap">{product.category}</td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <p className="text-gray-900 font-medium">{formatINR(product.price)}</p>
                      {product.originalPrice && (
                        <p className="text-gray-400 text-xs line-through">{formatINR(product.originalPrice)}</p>
                      )}
                      {discount > 0 && <p className="text-green-600 text-xs">-{discount}%</p>}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${product.inStock ? "text-green-700 bg-green-50 border-green-200" : "text-red-700 bg-red-50 border-red-200"}`}>
                        {product.inStock ? "In Stock" : "Out of Stock"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <button onClick={() => toggleActive(product.id)} className={`flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full border transition-colors ${product.active !== false ? "text-blue-700 bg-blue-50 border-blue-200" : "text-gray-500 bg-gray-50 border-gray-200"}`}>
                        {product.active !== false ? <><Eye className="h-3 w-3" />Active</> : <><EyeOff className="h-3 w-3" />Hidden</>}
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button onClick={() => { setEditProduct(product); setShowModal(true); }} className="text-[#007185] hover:text-blue-700 p-1 rounded hover:bg-blue-50 transition-colors">
                          <Edit2 className="h-4 w-4" />
                        </button>
                        {deleteConfirm === product.id ? (
                          <div className="flex items-center gap-1">
                            <button onClick={() => handleDelete(product.id)} className="text-red-600 p-1 rounded hover:bg-red-50 transition-colors"><Check className="h-4 w-4" /></button>
                            <button onClick={() => setDeleteConfirm(null)} className="text-gray-400 p-1 rounded hover:bg-gray-100 transition-colors"><X className="h-4 w-4" /></button>
                          </div>
                        ) : (
                          <button onClick={() => setDeleteConfirm(product.id)} className="text-red-400 hover:text-red-600 p-1 rounded hover:bg-red-50 transition-colors">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <ProductModal
          product={editProduct}
          onClose={() => { setShowModal(false); setEditProduct(undefined); }}
          onSave={handleSave}
        />
      )}
    </div>
  );
}