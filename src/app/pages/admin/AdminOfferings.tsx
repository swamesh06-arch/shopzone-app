import { useState } from "react";
import { Plus, Tag, Bell, Trash2, Check, X, Edit2, ToggleLeft, ToggleRight } from "lucide-react";
import { useOfferings, Coupon, Announcement } from "../../context/OfferingsContext";
import { toast } from "sonner";

type TabType = "coupons" | "announcements";

function CouponModal({ coupon, onClose, onSave }: { coupon?: Coupon; onClose: () => void; onSave: (data: Omit<Coupon, "id" | "usageCount">) => void }) {
  const [form, setForm] = useState({
    code: coupon?.code || "",
    discount: coupon?.discount?.toString() || "",
    minOrder: coupon?.minOrder?.toString() || "499",
    expiryDate: coupon?.expiryDate || "",
    active: coupon?.active ?? true,
    description: coupon?.description || "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.code || !form.discount || !form.expiryDate) { toast.error("Fill all required fields."); return; }
    onSave({ code: form.code.toUpperCase(), discount: Number(form.discount), minOrder: Number(form.minOrder), expiryDate: form.expiryDate, active: form.active, description: form.description });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-gray-900 font-semibold">{coupon ? "Edit Coupon" : "Add Coupon"}</h2>
          <button onClick={onClose}><X className="h-5 w-5 text-gray-400" /></button>
        </div>
        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-gray-600 mb-1 block">Coupon Code *</label>
              <input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} placeholder="SAVE20" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#FF9900] font-mono uppercase transition-all" />
            </div>
            <div>
              <label className="text-xs text-gray-600 mb-1 block">Discount (%) *</label>
              <input type="number" value={form.discount} onChange={(e) => setForm({ ...form, discount: e.target.value })} placeholder="10" min="1" max="80" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#FF9900] transition-all" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-gray-600 mb-1 block">Min Order (₹)</label>
              <input type="number" value={form.minOrder} onChange={(e) => setForm({ ...form, minOrder: e.target.value })} placeholder="499" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#FF9900] transition-all" />
            </div>
            <div>
              <label className="text-xs text-gray-600 mb-1 block">Expiry Date *</label>
              <input type="date" value={form.expiryDate} onChange={(e) => setForm({ ...form, expiryDate: e.target.value })} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#FF9900] transition-all" />
            </div>
          </div>
          <div>
            <label className="text-xs text-gray-600 mb-1 block">Description</label>
            <input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Brief description of this offer" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#FF9900] transition-all" />
          </div>
          <div className="flex items-center gap-2">
            <input type="checkbox" id="active" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} className="accent-[#FF9900] w-4 h-4" />
            <label htmlFor="active" className="text-sm text-gray-700 cursor-pointer">Active</label>
          </div>
          <div className="flex gap-3">
            <button type="button" onClick={onClose} className="flex-1 border border-gray-200 text-gray-600 py-2 rounded-lg text-sm hover:bg-gray-50">Cancel</button>
            <button type="submit" className="flex-1 bg-[#FF9900] hover:bg-[#e88b00] text-[#131921] font-medium py-2 rounded-lg text-sm">Save Coupon</button>
          </div>
        </form>
      </div>
    </div>
  );
}

function AnnouncementModal({ ann, onClose, onSave }: { ann?: Announcement; onClose: () => void; onSave: (data: Omit<Announcement, "id">) => void }) {
  const [form, setForm] = useState({
    message: ann?.message || "",
    type: ann?.type || "info" as "info" | "success" | "warning",
    active: ann?.active ?? true,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.message) { toast.error("Message is required."); return; }
    onSave(form);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-gray-900 font-semibold">{ann ? "Edit Announcement" : "Add Announcement"}</h2>
          <button onClick={onClose}><X className="h-5 w-5 text-gray-400" /></button>
        </div>
        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          <div>
            <label className="text-xs text-gray-600 mb-1 block">Message *</label>
            <textarea value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="🎉 Sale! Free delivery on all orders..." rows={3} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#FF9900] resize-none transition-all" />
          </div>
          <div>
            <label className="text-xs text-gray-600 mb-1 block">Type</label>
            <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as "info" | "success" | "warning" })} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#FF9900] bg-white transition-all">
              <option value="success">Success (Green)</option>
              <option value="info">Info (Blue)</option>
              <option value="warning">Warning (Yellow)</option>
            </select>
          </div>
          <div className="flex items-center gap-2">
            <input type="checkbox" id="ann-active" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} className="accent-[#FF9900] w-4 h-4" />
            <label htmlFor="ann-active" className="text-sm text-gray-700 cursor-pointer">Show on site</label>
          </div>
          <div className="flex gap-3">
            <button type="button" onClick={onClose} className="flex-1 border border-gray-200 text-gray-600 py-2 rounded-lg text-sm hover:bg-gray-50">Cancel</button>
            <button type="submit" className="flex-1 bg-[#FF9900] hover:bg-[#e88b00] text-[#131921] font-medium py-2 rounded-lg text-sm">Save</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function AdminOfferings() {
  const { coupons, announcements, addCoupon, updateCoupon, deleteCoupon, addAnnouncement, updateAnnouncement, deleteAnnouncement } = useOfferings();
  const [tab, setTab] = useState<TabType>("coupons");
  const [showCouponModal, setShowCouponModal] = useState(false);
  const [editCoupon, setEditCoupon] = useState<Coupon | undefined>();
  const [showAnnModal, setShowAnnModal] = useState(false);
  const [editAnn, setEditAnn] = useState<Announcement | undefined>();

  const handleSaveCoupon = (data: Omit<Coupon, "id" | "usageCount">, id?: string) => {
    if (id) { updateCoupon(id, data); toast.success("Coupon updated!"); }
    else { addCoupon(data); toast.success("Coupon added!"); }
  };

  const handleSaveAnn = (data: Omit<Announcement, "id">, id?: string) => {
    if (id) { updateAnnouncement(id, data); toast.success("Announcement updated!"); }
    else { addAnnouncement(data); toast.success("Announcement added!"); }
  };

  const typeColors = { info: "bg-blue-600", success: "bg-green-600", warning: "bg-yellow-600" };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-gray-900 text-2xl">Offerings</h1>
          <p className="text-gray-500 text-sm">Manage coupons, deals, and announcements</p>
        </div>
        <button
          onClick={() => tab === "coupons" ? (setEditCoupon(undefined), setShowCouponModal(true)) : (setEditAnn(undefined), setShowAnnModal(true))}
          className="flex items-center gap-2 bg-[#FF9900] hover:bg-[#e88b00] text-[#131921] font-medium px-4 py-2 rounded-lg text-sm transition-colors"
        >
          <Plus className="h-4 w-4" />
          Add {tab === "coupons" ? "Coupon" : "Announcement"}
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-gray-200">
        {[
          { id: "coupons" as TabType, label: "Coupons", icon: Tag, count: coupons.length },
          { id: "announcements" as TabType, label: "Announcements", icon: Bell, count: announcements.length },
        ].map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)} className={`flex items-center gap-1.5 px-4 py-2.5 text-sm border-b-2 -mb-px transition-colors ${tab === t.id ? "border-[#FF9900] text-[#FF9900] font-medium" : "border-transparent text-gray-500 hover:text-gray-700"}`}>
            <t.icon className="h-4 w-4" />
            {t.label}
            <span className="bg-gray-100 text-gray-600 text-xs px-1.5 py-0.5 rounded-full">{t.count}</span>
          </button>
        ))}
      </div>

      {/* Coupons Tab */}
      {tab === "coupons" && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {coupons.map((coupon) => (
            <div key={coupon.id} className={`bg-white rounded-xl border shadow-sm overflow-hidden ${coupon.active ? "border-gray-200" : "border-gray-100 opacity-70"}`}>
              <div className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="bg-orange-50 border border-dashed border-orange-300 rounded-lg px-3 py-1.5">
                    <p className="text-[#FF9900] font-mono font-bold text-lg tracking-widest">{coupon.code}</p>
                  </div>
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${coupon.active ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                    {coupon.active ? "Active" : "Inactive"}
                  </span>
                </div>
                <div className="space-y-1 text-sm">
                  <p className="text-gray-900 font-medium">{coupon.discount}% off</p>
                  <p className="text-gray-500 text-xs">{coupon.description}</p>
                  <p className="text-gray-500 text-xs">Min order: ₹{coupon.minOrder.toLocaleString("en-IN")}</p>
                  <p className="text-gray-500 text-xs">Expires: {new Date(coupon.expiryDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</p>
                  <p className="text-gray-400 text-xs">Used {coupon.usageCount} times</p>
                </div>
              </div>
              <div className="px-4 py-3 border-t border-gray-100 flex items-center justify-between">
                <button
                  onClick={() => { updateCoupon(coupon.id, { active: !coupon.active }); toast.success(coupon.active ? "Coupon deactivated" : "Coupon activated"); }}
                  className={`flex items-center gap-1 text-xs ${coupon.active ? "text-gray-500 hover:text-red-500" : "text-green-600 hover:text-green-700"} transition-colors`}
                >
                  {coupon.active ? <ToggleRight className="h-4 w-4" /> : <ToggleLeft className="h-4 w-4" />}
                  {coupon.active ? "Deactivate" : "Activate"}
                </button>
                <div className="flex items-center gap-2">
                  <button onClick={() => { setEditCoupon(coupon); setShowCouponModal(true); }} className="text-[#007185] hover:text-blue-700 p-1 rounded transition-colors"><Edit2 className="h-3.5 w-3.5" /></button>
                  <button onClick={() => { deleteCoupon(coupon.id); toast.success("Coupon deleted"); }} className="text-red-400 hover:text-red-600 p-1 rounded transition-colors"><Trash2 className="h-3.5 w-3.5" /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Announcements Tab */}
      {tab === "announcements" && (
        <div className="space-y-3">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-xs text-blue-700">
            💡 Only one announcement will be shown on the site at a time (the first active one).
          </div>
          {announcements.map((ann) => (
            <div key={ann.id} className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
              <div className={`h-1.5 w-full ${typeColors[ann.type]}`} />
              <div className="p-4 flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full text-white ${typeColors[ann.type]}`}>{ann.type}</span>
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${ann.active ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>{ann.active ? "Showing" : "Hidden"}</span>
                  </div>
                  <p className="text-gray-800 text-sm">{ann.message}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button onClick={() => { updateAnnouncement(ann.id, { active: !ann.active }); toast.success(ann.active ? "Announcement hidden" : "Announcement shown"); }} className={`text-xs ${ann.active ? "text-gray-500 hover:text-red-500" : "text-green-600 hover:text-green-700"} transition-colors`}>
                    {ann.active ? <ToggleRight className="h-4 w-4" /> : <ToggleLeft className="h-4 w-4" />}
                  </button>
                  <button onClick={() => { setEditAnn(ann); setShowAnnModal(true); }} className="text-[#007185] hover:text-blue-700 p-1 rounded transition-colors"><Edit2 className="h-3.5 w-3.5" /></button>
                  <button onClick={() => { deleteAnnouncement(ann.id); toast.success("Announcement deleted"); }} className="text-red-400 hover:text-red-600 p-1 rounded transition-colors"><Trash2 className="h-3.5 w-3.5" /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showCouponModal && (
        <CouponModal
          coupon={editCoupon}
          onClose={() => { setShowCouponModal(false); setEditCoupon(undefined); }}
          onSave={(data) => handleSaveCoupon(data, editCoupon?.id)}
        />
      )}
      {showAnnModal && (
        <AnnouncementModal
          ann={editAnn}
          onClose={() => { setShowAnnModal(false); setEditAnn(undefined); }}
          onSave={(data) => handleSaveAnn(data, editAnn?.id)}
        />
      )}
    </div>
  );
}
