import api from "./axios";

export const PRODUCT_CATEGORIES = [
  "Fashion",
  "Electronics",
  "Home & Kitchen",
  "Beauty",
  "Books",
  "Health & Personal Care",
  "Grocery & Gourmet",
  "Toys & Baby",
];

export const FULFILLMENT_MODES = [
  { id: "EASY_SHIP", label: "Easy Ship", desc: "Amazon courier pickup" },
  { id: "FBA", label: "FBA", desc: "Fulfilled by Amazon" },
  { id: "SELF_SHIP", label: "Self Ship", desc: "Merchant courier" },
];

export const SHIPPING_ZONES = [
  { id: "LOCAL", label: "Local", sub: "Intra-city" },
  { id: "REGIONAL", label: "Regional", sub: "Same zone" },
  { id: "NATIONAL", label: "National", sub: "Pan-India" },
];

export async function getDefaultFees(
  category,
  shippingWeight = 500,
  sellingPrice = 500,
  shippingZone = "NATIONAL",
  fulfillmentMode = "EASY_SHIP"
) {
  const response = await api.get("/api/v1/profit-calculator/default-fees", {
    params: {
      category,
      shippingWeight,
      sellingPrice,
      shippingZone,
      fulfillmentMode,
    },
  });

  return response.data;
}

export async function calculateProfit(payload) {
  const response = await api.post("/api/v1/profit-calculator/calculate", payload);
  return response.data;
}
