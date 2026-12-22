export const formatMoney = (value, marketplace = "AMAZON_IN") => {
  if (value === null || value === undefined || Number.isNaN(Number(value))) {
    return "—";
  }
  const currency = marketplace === "AMAZON_US" ? "USD" : "INR";
  const locale = marketplace === "AMAZON_US" ? "en-US" : "en-IN";
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(Number(value));
};

export const formatDate = (iso) => {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export const formatDateTime = (iso) => {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  return d.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

export const downloadCsvTemplate = (filename, headers, sampleRow) => {
  const content = `${headers.join(",")}\n${sampleRow.join(",")}\n`;
  const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
};

export const PRODUCT_CATEGORIES = [
  "Home & Kitchen",
  "Electronics",
  "Fashion",
  "Beauty",
  "Health & Personal Care",
  "Toys & Baby",
  "Books",
  "Grocery & Gourmet",
];

export const PRODUCT_STATUSES = [
  "IDEA",
  "RESEARCHING",
  "ACID_TEST",
  "SHORTLISTED",
  "APPROVED",
  "REJECTED",
  "ARCHIVED",
];

/**
 * Extracts ASIN, normalized marketplace, and readable product name slug from an Amazon URL or ASIN string.
 */
export const extractAmazonUrlInfo = (input) => {
  if (!input) return null;
  const raw = String(input).trim();
  const asinMatch = raw.match(/(?:\/(?:dp|gp\/product)\/|^)([A-Z0-9]{10})(?:[/?#]|$)/i);
  const asin = asinMatch ? asinMatch[1].toUpperCase() : null;

  let marketplace = null;
  if (/amazon\.in/i.test(raw)) marketplace = "AMAZON_IN";
  else if (/amazon\.com/i.test(raw)) marketplace = "AMAZON_US";
  else if (/amazon\.co\.uk/i.test(raw)) marketplace = "AMAZON_UK";

  let suggestedName = null;
  const slugMatch = raw.match(/amazon\.[^/]+\/([^/]+)\/dp\/[A-Z0-9]{10}/i);
  if (slugMatch && slugMatch[1] && !["dp", "gp", "product"].includes(slugMatch[1].toLowerCase())) {
    suggestedName = decodeURIComponent(slugMatch[1]).replace(/[-_+]+/g, " ").trim();
  }

  return {
    asin,
    marketplace,
    suggestedName,
    cleanUrl: asin && marketplace
      ? `https://www.${marketplace === "AMAZON_US" ? "amazon.com" : marketplace === "AMAZON_UK" ? "amazon.co.uk" : "amazon.in"}/dp/${asin}`
      : raw.startsWith("http")
        ? raw
        : asin
          ? `https://www.amazon.in/dp/${asin}`
          : null,
  };
};
