export const formatINR = (amount: number): string => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
};

export const FREE_SHIPPING_THRESHOLD = 499;
export const SHIPPING_CHARGE = 79;

// GST rates by category (as decimal)
const GST_RATES: Record<string, number> = {
  smartphones: 0.12,
  laptops: 0.18,
  refrigerators: 0.18,
  air_conditioners: 0.18,
  washing_machines: 0.18,
  televisions: 0.18,
  audio: 0.18,
  cameras: 0.18,
  smartwatches: 0.18,
  accessories: 0.18,
  electronics: 0.18,
  fashion: 0.05,
  home: 0.18,
  sports: 0.18,
  books: 0.0,
};

// HSN codes by category
const HSN_CODES: Record<string, string> = {
  smartphones: "8517",
  laptops: "8471",
  refrigerators: "8418",
  air_conditioners: "8415",
  washing_machines: "8450",
  televisions: "8528",
  audio: "8518",
  cameras: "9006",
  smartwatches: "9102",
  accessories: "8544",
  electronics: "8543",
  fashion: "6211",
  home: "9401",
  sports: "9506",
  books: "4901",
};

export const getHSNCode = (category: string): string =>
  HSN_CODES[category] ?? "8543";

export const getGSTRate = (category: string): number =>
  GST_RATES[category] ?? 0.18;

/**
 * Break down a selling price (MRP inclusive of GST) into components.
 * Returns taxable amount, cgst, sgst, gstAmount, rate
 */
export function priceBreakdown(
  mrp: number,
  category: string
): {
  taxableAmount: number;
  gstAmount: number;
  cgst: number;
  sgst: number;
  rate: number;
} {
  const rate = getGSTRate(category);
  const taxableAmount = Math.round(mrp / (1 + rate));
  const gstAmount = mrp - taxableAmount;
  const cgst = Math.round(gstAmount / 2);
  const sgst = gstAmount - cgst;
  return { taxableAmount, gstAmount, cgst, sgst, rate };
}

/**
 * Calculate aggregate GST for multiple order items.
 */
export function calculateOrderGST(
  items: { price: number; quantity: number; category: string }[]
): {
  taxable: number;
  gst: number;
  cgst: number;
  sgst: number;
} {
  let taxable = 0;
  let gst = 0;
  let cgstTotal = 0;
  let sgstTotal = 0;

  for (const item of items) {
    const { taxableAmount, gstAmount, cgst, sgst } = priceBreakdown(
      item.price,
      item.category
    );
    taxable += taxableAmount * item.quantity;
    gst += gstAmount * item.quantity;
    cgstTotal += cgst * item.quantity;
    sgstTotal += sgst * item.quantity;
  }

  return { taxable, gst, cgst: cgstTotal, sgst: sgstTotal };
}

export const GST_RATE = 0.18; // legacy compat
