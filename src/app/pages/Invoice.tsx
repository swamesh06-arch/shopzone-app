import { useParams, Link } from "react-router";
import { useOrders } from "../context/OrdersContext";
import { formatINR, priceBreakdown, getHSNCode, calculateOrderGST } from "../utils/currency";
import { Printer, Download, ArrowLeft, FileText } from "lucide-react";

const SHOP_INFO = {
  name: "ShopZone Electronics",
  address: "123, Electronics Hub, MG Road, Indiranagar",
  city: "Bengaluru, Karnataka – 560038",
  phone: "+91 80 1234 5678",
  email: "support@shopzone.in",
  gstin: "29ABCDE1234F1Z5",
  pan: "ABCDE1234F",
  cin: "U74999KA2020PTC123456",
};

function InvoiceDoc({ order }: { order: ReturnType<typeof useOrders>["allOrders"][0] }) {
  const { gst, cgst, sgst, taxable } = calculateOrderGST(
    order.items.map((i) => ({ price: i.price, quantity: i.quantity, category: i.category }))
  );
  const grandTotal = order.total + order.shipping;
  const invoiceNo = `INV-${order.id}`;

  const isInterState = order.shippingAddress.state !== "Karnataka";

  return (
    <div className="bg-white max-w-3xl mx-auto shadow-lg print:shadow-none print:max-w-none" id="invoice-doc">
      {/* Header */}
      <div className="border-b-4 border-[#FF9900] p-6">
        <div className="flex justify-between items-start flex-wrap gap-4">
          <div>
            <div className="text-2xl mb-1">
              <span className="font-extrabold text-gray-900">shop</span>
              <span className="font-extrabold text-[#FF9900]">zone</span>
              <span className="text-gray-500 text-sm ml-2">electronics</span>
            </div>
            <p className="text-gray-600 text-xs leading-relaxed">
              {SHOP_INFO.address}<br />
              {SHOP_INFO.city}<br />
              📞 {SHOP_INFO.phone} | ✉ {SHOP_INFO.email}
            </p>
            <div className="mt-2 space-y-0.5 text-xs">
              <p className="text-gray-700"><span className="font-medium">GSTIN:</span> {SHOP_INFO.gstin}</p>
              <p className="text-gray-700"><span className="font-medium">PAN:</span> {SHOP_INFO.pan}</p>
            </div>
          </div>
          <div className="text-right">
            <div className="bg-[#FF9900]/10 border border-[#FF9900]/30 rounded-lg px-4 py-3">
              <p className="text-[#C7511F] text-xs font-medium uppercase tracking-widest mb-0.5">TAX INVOICE</p>
              <p className="text-gray-900 font-bold text-lg font-mono">{invoiceNo}</p>
            </div>
            <div className="mt-2 text-xs text-gray-500 space-y-0.5">
              <p><span className="font-medium">Invoice Date:</span> {new Date(order.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "long", year: "numeric" })}</p>
              <p><span className="font-medium">Order ID:</span> {order.id}</p>
              <p><span className="font-medium">Payment:</span> {order.paymentMethod}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Bill To / Ship To */}
      <div className="grid grid-cols-2 gap-4 p-6 border-b border-gray-200">
        <div>
          <p className="text-xs font-bold uppercase text-gray-400 mb-2 tracking-widest">Bill To</p>
          <p className="text-gray-900 font-medium">{order.customerName}</p>
          <p className="text-gray-600 text-xs mt-0.5">{order.customerEmail}</p>
          <p className="text-gray-600 text-xs">+91 {order.shippingAddress.phone}</p>
        </div>
        <div>
          <p className="text-xs font-bold uppercase text-gray-400 mb-2 tracking-widest">Ship To</p>
          <p className="text-gray-900 font-medium text-sm">{order.shippingAddress.firstName} {order.shippingAddress.lastName}</p>
          <p className="text-gray-600 text-xs leading-relaxed mt-0.5">
            {order.shippingAddress.address}<br />
            {order.shippingAddress.city}, {order.shippingAddress.state}<br />
            Pincode: {order.shippingAddress.pincode}
          </p>
        </div>
      </div>

      {/* Items Table */}
      <div className="p-6">
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-[#131921] text-white">
                <th className="text-left px-3 py-2.5 text-xs font-medium rounded-tl-lg">#</th>
                <th className="text-left px-3 py-2.5 text-xs font-medium">Item Description</th>
                <th className="text-center px-3 py-2.5 text-xs font-medium">HSN</th>
                <th className="text-center px-3 py-2.5 text-xs font-medium">Qty</th>
                <th className="text-right px-3 py-2.5 text-xs font-medium">Unit Rate</th>
                <th className="text-right px-3 py-2.5 text-xs font-medium">Taxable Amt</th>
                <th className="text-center px-3 py-2.5 text-xs font-medium">GST%</th>
                {isInterState ? (
                  <th className="text-right px-3 py-2.5 text-xs font-medium rounded-tr-lg">IGST</th>
                ) : (
                  <>
                    <th className="text-right px-3 py-2.5 text-xs font-medium">CGST</th>
                    <th className="text-right px-3 py-2.5 text-xs font-medium rounded-tr-lg">SGST</th>
                  </>
                )}
                <th className="text-right px-3 py-2.5 text-xs font-medium rounded-tr-lg">Total</th>
              </tr>
            </thead>
            <tbody>
              {order.items.map((item, idx) => {
                const { taxableAmount, cgst: itemCgst, sgst: itemSgst, gstAmount, rate } = priceBreakdown(item.price, item.category);
                const gstPct = Math.round(rate * 100);
                const rowTaxable = taxableAmount * item.quantity;
                const rowGST = gstAmount * item.quantity;
                const rowCgst = itemCgst * item.quantity;
                const rowSgst = itemSgst * item.quantity;
                const rowTotal = item.price * item.quantity;

                return (
                  <tr key={item.id} className={`border-b border-gray-100 ${idx % 2 === 0 ? "bg-white" : "bg-gray-50/50"}`}>
                    <td className="px-3 py-3 text-gray-500 text-xs">{idx + 1}</td>
                    <td className="px-3 py-3">
                      <p className="text-gray-900 text-xs font-medium line-clamp-2">{item.name}</p>
                      <p className="text-gray-400 text-[10px] mt-0.5 capitalize">{item.category.replace(/_/g, " ")}</p>
                    </td>
                    <td className="px-3 py-3 text-center text-xs text-gray-600 font-mono">{getHSNCode(item.category)}</td>
                    <td className="px-3 py-3 text-center text-xs text-gray-700">{item.quantity}</td>
                    <td className="px-3 py-3 text-right text-xs text-gray-700">{formatINR(taxableAmount)}</td>
                    <td className="px-3 py-3 text-right text-xs text-gray-700">{formatINR(rowTaxable)}</td>
                    <td className="px-3 py-3 text-center text-xs text-gray-600">{gstPct}%</td>
                    {isInterState ? (
                      <td className="px-3 py-3 text-right text-xs text-gray-700">{formatINR(rowGST)}</td>
                    ) : (
                      <>
                        <td className="px-3 py-3 text-right text-xs text-gray-700">{formatINR(rowCgst)}</td>
                        <td className="px-3 py-3 text-right text-xs text-gray-700">{formatINR(rowSgst)}</td>
                      </>
                    )}
                    <td className="px-3 py-3 text-right text-xs font-medium text-gray-900">{formatINR(rowTotal)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Totals */}
        <div className="flex justify-end mt-4">
          <div className="w-72 space-y-1.5">
            <div className="flex justify-between text-sm text-gray-600 py-1 border-b border-gray-100">
              <span>Taxable Amount (excl. GST)</span>
              <span>{formatINR(taxable)}</span>
            </div>
            {isInterState ? (
              <div className="flex justify-between text-sm text-gray-600 py-1 border-b border-gray-100">
                <span>IGST ({Math.round((gst / taxable) * 100)}%)</span>
                <span>{formatINR(gst)}</span>
              </div>
            ) : (
              <>
                <div className="flex justify-between text-sm text-gray-600 py-1 border-b border-gray-100">
                  <span>CGST</span>
                  <span>{formatINR(cgst)}</span>
                </div>
                <div className="flex justify-between text-sm text-gray-600 py-1 border-b border-gray-100">
                  <span>SGST</span>
                  <span>{formatINR(sgst)}</span>
                </div>
              </>
            )}
            {order.shipping > 0 && (
              <div className="flex justify-between text-sm text-gray-600 py-1 border-b border-gray-100">
                <span>Shipping Charges</span>
                <span>{formatINR(order.shipping)}</span>
              </div>
            )}
            <div className="flex justify-between font-bold text-gray-900 bg-[#FF9900]/10 rounded-lg px-3 py-2.5 text-base mt-2">
              <span>Grand Total</span>
              <span>{formatINR(grandTotal)}</span>
            </div>
            <p className="text-gray-400 text-[10px] text-right">Amount in Words: {amountToWords(grandTotal)} Rupees Only</p>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="border-t border-gray-200 p-6">
        <div className="grid grid-cols-2 gap-6">
          <div>
            <p className="text-xs font-medium text-gray-700 mb-2">Terms & Conditions:</p>
            <ul className="text-xs text-gray-500 space-y-1 list-disc list-inside">
              <li>This is a computer-generated invoice and does not require a signature.</li>
              <li>All prices are inclusive of applicable GST as per Indian tax laws.</li>
              <li>Returns accepted within 7 days of delivery for eligible products.</li>
              <li>For support: {SHOP_INFO.email} | {SHOP_INFO.phone}</li>
            </ul>
          </div>
          <div className="text-right">
            <p className="text-xs text-gray-500 mb-4">For {SHOP_INFO.name}</p>
            <div className="h-12 border-b border-gray-300 mx-auto w-40 ml-auto" />
            <p className="text-xs text-gray-500 mt-1">Authorised Signatory</p>
            <p className="text-xs text-gray-400 mt-3">GSTIN: {SHOP_INFO.gstin}</p>
          </div>
        </div>
        <div className="mt-4 text-center text-xs text-gray-400 border-t border-gray-100 pt-3">
          Thank you for shopping with ShopZone Electronics! 🙏
        </div>
      </div>
    </div>
  );
}

// Simple number to words (for amounts up to 10 lakhs)
function amountToWords(amount: number): string {
  const ones = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine",
    "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
  const tens = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];

  const convert = (n: number): string => {
    if (n === 0) return "";
    if (n < 20) return ones[n] + " ";
    if (n < 100) return tens[Math.floor(n / 10)] + " " + ones[n % 10] + " ";
    if (n < 1000) return ones[Math.floor(n / 100)] + " Hundred " + convert(n % 100);
    if (n < 100000) return convert(Math.floor(n / 1000)) + "Thousand " + convert(n % 1000);
    return convert(Math.floor(n / 100000)) + "Lakh " + convert(n % 100000);
  };

  const rupees = Math.floor(amount);
  return convert(rupees).trim() || "Zero";
}

export function Invoice() {
  const { orderId } = useParams();
  const { getOrderById } = useOrders();

  const order = getOrderById(orderId || "");

  const handlePrint = () => {
    window.print();
  };

  if (!order) {
    return (
      <div className="min-h-screen bg-[#EAEDED] flex items-center justify-center">
        <div className="bg-white rounded-xl p-10 text-center shadow-sm border border-gray-200">
          <FileText className="h-16 w-16 text-gray-300 mx-auto mb-3" />
          <h2 className="text-gray-900 text-xl mb-2">Invoice Not Found</h2>
          <p className="text-gray-500 text-sm mb-5">Order ID: {orderId}</p>
          <Link to="/my-orders" className="text-[#007185] hover:underline text-sm">← Back to My Orders</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#EAEDED] py-6">
      {/* Action Bar - hidden on print */}
      <div className="max-w-3xl mx-auto px-4 mb-4 flex items-center justify-between print:hidden">
        <Link to="/my-orders" className="flex items-center gap-1.5 text-[#007185] hover:underline text-sm">
          <ArrowLeft className="h-4 w-4" /> Back to My Orders
        </Link>
        <div className="flex gap-2">
          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 bg-white border border-gray-300 text-gray-700 text-sm px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <Printer className="h-4 w-4" /> Print Invoice
          </button>
          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 bg-[#FF9900] hover:bg-[#e88b00] text-[#131921] text-sm font-medium px-4 py-2 rounded-lg transition-colors"
          >
            <Download className="h-4 w-4" /> Download PDF
          </button>
        </div>
      </div>

      <div className="px-4">
        <InvoiceDoc order={order} />
      </div>

      {/* Print Styles */}
      <style>{`
        @media print {
          body { background: white !important; }
          .print\\:hidden { display: none !important; }
          #invoice-doc { box-shadow: none !important; }
        }
      `}</style>
    </div>
  );
}
