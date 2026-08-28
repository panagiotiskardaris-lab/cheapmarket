import type { Product, RetailerPrice, SearchResponse } from "./types";

const API_BASE = import.meta.env.VITE_POSOKANEI_API_BASE ?? "https://api.posokanei.gov.gr";

export async function searchProducts(query: string, signal?: AbortSignal): Promise<Product[]> {
  const response = await fetch(`${API_BASE}/products/search`, {
    method: "POST",
    headers: { accept: "application/json", "content-type": "application/json" },
    body: JSON.stringify({
      title: query.trim(),
      page: 1,
      page_size: 12,
      sort_by: "unit_price",
      sort_order: "asc",
    }),
    signal,
  });

  if (!response.ok) {
    throw new Error(response.status === 429 ? "Πάρα πολλές αναζητήσεις. Δοκίμασε ξανά σε λίγο." : "Η πηγή τιμών δεν είναι διαθέσιμη αυτή τη στιγμή.");
  }

  const data = (await response.json()) as SearchResponse;
  return [...(data.products ?? [])].sort((a, b) => lowestPrice(a) - lowestPrice(b));
}

export function availablePrices(product: Product): RetailerPrice[] {
  return (product.retailer_prices ?? [])
    .filter((entry) => typeof entry.price === "number" && entry.price > 0)
    .sort((a, b) => (a.price ?? Infinity) - (b.price ?? Infinity));
}

export function lowestPrice(product: Product): number {
  return availablePrices(product)[0]?.price ?? Infinity;
}

export function retailerName(price: RetailerPrice): string {
  return price.retailer_display_name || price.retailer_name || price.retailer || "Κατάστημα";
}
